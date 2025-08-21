'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CardType, CreateCardRequest } from '@/types'
import { Plus, CreditCard } from 'lucide-react'
import { useTranslation } from '@/locales'
import { useLanguage } from '@/hooks/useLanguage'

interface CreateCardDialogProps {
  onCreateCard: (cardData: CreateCardRequest) => Promise<void>
  isLoading?: boolean
}

export function CreateCardDialog({ onCreateCard, isLoading = false }: CreateCardDialogProps) {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState<CreateCardRequest>({
    cardType: CardType.VIRTUAL,
    name: '',
    spendingLimit: undefined,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      await onCreateCard({
        ...formData,
        spendingLimit: formData.spendingLimit ? Number(formData.spendingLimit) : undefined,
      })
      
      // Reset form and close dialog
      setFormData({
        cardType: CardType.VIRTUAL,
        name: '',
        spendingLimit: undefined,
      })
      setIsOpen(false)
    } catch (error) {
      console.error('Error creating card:', error)
    }
  }

  const handleInputChange = (field: keyof CreateCardRequest, value: string | CardType) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }))
  }

  if (!isOpen) {
    return (
      <Button onClick={() => setIsOpen(true)} className="w-full">
        <Plus className="h-4 w-4 mr-2" />
        {t('cards.createNew')}
      </Button>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <CreditCard className="h-5 w-5" />
          <span>{t('cards.createNew')}</span>
        </CardTitle>
        <CardDescription>
          {t('cards.createDescription')}
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Card Type */}
          <div className="space-y-2">
            <Label htmlFor="cardType">{t('cards.cardType')}</Label>
            <Select
              value={formData.cardType}
              onValueChange={(value: CardType) => handleInputChange('cardType', value)}
            >
              <SelectTrigger id="cardType">
                <SelectValue placeholder={t('cards.selectCardType')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={CardType.VIRTUAL}>{t('cards.types.virtual')}</SelectItem>
                <SelectItem value={CardType.DEBIT}>{t('cards.types.debit')}</SelectItem>
                <SelectItem value={CardType.CREDIT}>{t('cards.types.credit')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Card Name */}
          <div className="space-y-2">
            <Label htmlFor="name">{t('cards.cardName')}</Label>
            <Input
              id="name"
              type="text"
              placeholder={t('cards.cardNamePlaceholder')}
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
            />
          </div>

          {/* Spending Limit (for Virtual Cards) */}
          {formData.cardType === CardType.VIRTUAL && (
            <div className="space-y-2">
              <Label htmlFor="spendingLimit">{t('cards.spendingLimit')}</Label>
              <Input
                id="spendingLimit"
                type="number"
                placeholder="1000"
                min="0"
                step="0.01"
                value={formData.spendingLimit || ''}
                onChange={(e) => handleInputChange('spendingLimit', e.target.value)}
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {t('cards.spendingLimitDescription')}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="flex-1"
            >
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {t('cards.creating')}
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  {t('cards.create')}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

