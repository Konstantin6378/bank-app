'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  CreditCard, 
  Plus, 
  Copy, 
  Check,
  Trash2
} from 'lucide-react'
import { Card as CardType, CreateCardRequest } from '@/types'
import { cardsAPI } from '@/lib/api'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/locales'
import { useAuth } from '@/hooks/useAuth'
import { CreateCardDialog } from './create-card-dialog'

export function CardsManager() {
  const { user } = useAuth()
  const [cards, setCards] = useState<CardType[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [copiedCardNumber, setCopiedCardNumber] = useState<string | null>(null)
  
  const { language } = useLanguage()
  const { t } = useTranslation(language)

  useEffect(() => {
    loadCards()
  }, [])

  const loadCards = async () => {
    try {
      const data = await cardsAPI.getAll()
      setCards(data)
    } catch (error) {
      console.error('Error loading cards:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateCard = async (formData: CreateCardRequest) => {
    try {
      await cardsAPI.create(formData)
      setShowCreateDialog(false)
      loadCards()
      alert(t('cards.create') + ' ' + t('common.success'))
    } catch (error) {
      console.error('Error creating card:', error)
      alert(t('common.error'))
    }
  }

  const copyCardNumber = async (cardNumber: string) => {
    try {
      await navigator.clipboard.writeText(cardNumber)
      setCopiedCardNumber(cardNumber)
      setTimeout(() => setCopiedCardNumber(null), 2000)
    } catch (error) {
      console.error('Failed to copy card number:', error)
    }
  }

  const getCardTypeLabel = (type: string) => {
    switch (type) {
      case 'VIRTUAL':
        return t('cards.types.virtual')
      case 'DEBIT':
        return t('cards.types.debit')
      case 'CREDIT':
        return t('cards.types.credit')
      default:
        return type
    }
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('cards.myCards')}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Управляйте вашими виртуальными картами
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {t('cards.createNew')}
        </Button>
      </div>

      {/* Cards Grid */}
      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Загрузка карт...</p>
        </div>
      ) : cards.length === 0 ? (
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="p-8">
            <div className="text-center">
              <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {t('cards.noCards')}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                {t('cards.noCardsDescription')}
              </p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                {t('cards.createFirst')}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card) => (
            <Card key={card.id} className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <CreditCard className="h-5 w-5" />
                    <div>
                      <CardTitle className="text-lg dark:text-white">
                        {getCardTypeLabel(card.cardType)}
                      </CardTitle>
                      <CardDescription className="dark:text-gray-300">
                        {card.cardNumber}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant={card.isActive ? "default" : "secondary"}>
                    {card.isActive ? t('cards.active') : t('cards.inactive')}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        CVV
                      </p>
                      <p className="text-lg font-mono text-gray-900 dark:text-white">
                        {card.cvv}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {t('cards.expiryDate')}
                      </p>
                      <p className="text-lg font-mono text-gray-900 dark:text-white">
                        {new Date(card.expiryDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyCardNumber(card.cardNumber)}
                      className="flex-1"
                    >
                      {copiedCardNumber === card.cardNumber ? (
                        <Check className="h-4 w-4 mr-2" />
                      ) : (
                        <Copy className="h-4 w-4 mr-2" />
                      )}
                      {copiedCardNumber === card.cardNumber 
                        ? t('cards.copied') 
                        : t('cards.copyNumber')
                      }
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Card Dialog */}
      <CreateCardDialog
        onCreateCard={handleCreateCard}
        isLoading={false}
      />
    </div>
  )
}
