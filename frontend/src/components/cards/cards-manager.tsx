'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { 
  Plus
} from 'lucide-react'
import { Card as CardType } from '@/types'
import { cardsAPI } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'

import { CardCarousel } from './card-carousel'

import { useRouter } from 'next/navigation'

export function CardsManager() {
  const { user } = useAuth()
  const router = useRouter()
  const [cards, setCards] = useState<CardType[]>([])
  const [isLoading, setIsLoading] = useState(true)


  
  // Языковые настройки больше не нужны

  useEffect(() => {
    loadCards()
  }, [])

  const loadCards = async () => {
    try {
      setIsLoading(true)
      const data = await cardsAPI.getAll()
      // Фильтруем только активные карты
      const activeCards = data.filter(card => card.isActive)
      setCards(activeCards)
    } catch (error) {
      console.error('Error loading cards:', error)
    } finally {
      setIsLoading(false)
    }
  }



  // Группируем карты по типам
  const groupCardsByType = (cards: CardType[]) => {
    return {
      VIRTUAL: cards.filter(card => card.cardType === 'VIRTUAL'),
      DEBIT: cards.filter(card => card.cardType === 'DEBIT'),
      CREDIT: cards.filter(card => card.cardType === 'CREDIT')
    }
  }

  const cardsByType = groupCardsByType(cards)

  if (!user) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Мои карты
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Управляйте вашими виртуальными картами
          </p>
        </div>
        <Button onClick={() => router.push('/cards/create')} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Создать карту
        </Button>
      </div>

      {/* Cards Grid */}
      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Загрузка карт...</p>
        </div>
      ) : cards.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Plus className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            У вас пока нет карт
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Создайте свою первую виртуальную карту для начала работы
          </p>
          <Button onClick={() => router.push('/cards/create')}>
            <Plus className="h-4 w-4 mr-2" />
            Создать первую карту
          </Button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Virtual Cards */}
          <CardCarousel
            cards={cardsByType.VIRTUAL}
            title="Виртуальные карты"
            emptyMessage="У вас пока нет виртуальных карт"
          />

          {/* Debit Cards */}
          <CardCarousel
            cards={cardsByType.DEBIT}
            title="Дебетовые карты"
            emptyMessage="У вас пока нет дебетовых карт"
          />

          {/* Credit Cards */}
          <CardCarousel
            cards={cardsByType.CREDIT}
            title="Кредитные карты"
            emptyMessage="У вас пока нет кредитных карт"
          />
        </div>
      )}


    </div>
  )
}
