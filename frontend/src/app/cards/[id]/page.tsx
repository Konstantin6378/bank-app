'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { UniversalNavigation } from '@/components/layout/universal-navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { VirtualCardDisplay } from '@/components/cards/virtual-card-display'
import { DeleteCardDialog } from '@/components/cards/delete-card-dialog'
import { 
  ArrowLeft, 
  Settings, 
  Eye, 
  EyeOff, 
  Lock,
  Unlock,
  TrendingUp,
  Calendar,
  Shield,
  CreditCard,
  Send
} from 'lucide-react'
import { Card as CardType } from '@/types'
import { cardsAPI } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'

interface CardDetailsPageProps {
  params: { id: string }
}

export default function CardDetailsPage({ params }: CardDetailsPageProps) {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [card, setCard] = useState<CardType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showSensitiveData, setShowSensitiveData] = useState(false)

  const copyToClipboard = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text)
      alert(message) // Можно заменить на toast уведомление
    } catch (error) {
      console.error('Failed to copy:', error)
      alert('Не удалось скопировать')
    }
  }

  useEffect(() => {
    // Ждем завершения проверки авторизации
    if (authLoading) {
      return
    }
    
    // Если пользователь не авторизован, перенаправляем на главную
    if (user === null) {
      router.push('/')
      return
    }
    
    // Пользователь авторизован, загружаем карту
    loadCard()
  }, [params.id, user, authLoading])

  const loadCard = async () => {
    try {
      setIsLoading(true)
      const cardData = await cardsAPI.getById(params.id)
      setCard(cardData)
    } catch (error) {
      console.error('Error loading card:', error)
      router.push('/cards')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteCard = async (cardId: string) => {
    try {
      await cardsAPI.deactivate(cardId)
      router.push('/cards')
    } catch (error) {
      console.error('Error deleting card:', error)
      alert('Ошибка при удалении карты')
    }
  }

  const toggleCardStatus = async () => {
    if (!card) return
    
    try {
      // Здесь должна быть логика для активации/деактивации карты
      // Пока просто обновляем локально
      setCard({ ...card, isActive: !card.isActive })
    } catch (error) {
      console.error('Error toggling card status:', error)
    }
  }

  const getCardTypeLabel = (type: string) => {
    switch (type) {
      case 'VIRTUAL':
        return 'Виртуальная карта'
      case 'DEBIT':
        return 'Дебетовая карта'
      case 'CREDIT':
        return 'Кредитная карта'
      default:
        return type
    }
  }

  // Если проверка авторизации еще не завершена, показываем загрузку
  if (authLoading) {
    return (
      <UniversalNavigation 
        currentPage="cards"
        pageTitle="Загрузка..."
        pageDescription="Проверка авторизации"
      >
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Проверка авторизации...</p>
        </div>
      </UniversalNavigation>
    )
  }

  // Если пользователь не авторизован, перенаправляем на главную
  if (user === null) {
    router.push('/')
    return null
  }

  if (isLoading) {
    return (
      <UniversalNavigation 
        currentPage="cards"
        pageTitle="Загрузка карты..."
        pageDescription="Получение информации о карте"
      >
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Загрузка данных карты...</p>
        </div>
      </UniversalNavigation>
    )
  }

  if (!card) {
    return (
      <UniversalNavigation 
        currentPage="cards"
        pageTitle="Карта не найдена"
        pageDescription="Запрашиваемая карта не существует"
      >
        <div className="text-center py-12">
          <CreditCard className="h-24 w-24 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Карта не найдена
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Запрашиваемая карта не существует или была удалена
          </p>
          <Button onClick={() => router.push('/cards')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Вернуться к картам
          </Button>
        </div>
      </UniversalNavigation>
    )
  }

  return (
    <UniversalNavigation 
      currentPage="cards"
      pageTitle={card.name || `${getCardTypeLabel(card.cardType)}`}
      pageDescription="Подробная информация о карте и управление настройками"
    >
      <div className="space-y-8">
        {/* Back Button */}
        <Button 
          variant="outline" 
          onClick={() => router.push('/cards')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Назад к картам
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Card Display */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <CreditCard className="h-5 w-5" />
                      <span>{card.name || getCardTypeLabel(card.cardType)}</span>
                    </CardTitle>
                    <CardDescription>
                      Создана {new Date(card.createdAt).toLocaleDateString('ru-RU')}
                    </CardDescription>
                  </div>
                  <Badge variant={card.isActive ? "default" : "secondary"}>
                    {card.isActive ? 'Активна' : 'Неактивна'}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent>
                <VirtualCardDisplay
                  card={{
                    cardNumber: card.cardNumber,
                    cvv: showSensitiveData ? card.cvv : '•••',
                    expiryDate: card.expiryDate,
                    cardType: card.cardType,
                    name: card.name,
                    cardStyle: card.cardStyle,
                    balance: card.balance || 0
                  }}
                  showBalance={true}
                  showDetails={true}
                  isProfile={true}
                  onCopyNumber={() => copyToClipboard(card.cardNumber, 'Номер карты скопирован')}
                  onCopyCVV={() => copyToClipboard(card.cvv, 'CVV скопирован')}
                />
              </CardContent>
            </Card>
          </div>

          {/* Card Controls */}
          <div className="space-y-6">
            {/* Security Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Безопасность</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {showSensitiveData ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    <span className="text-sm">Показать данные</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSensitiveData(!showSensitiveData)}
                  >
                    {showSensitiveData ? 'Скрыть' : 'Показать'}
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {card.isActive ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                    <span className="text-sm">Статус карты</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={toggleCardStatus}
                  >
                    {card.isActive ? 'Заблокировать' : 'Разблокировать'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Card Statistics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>Статистика</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Текущий баланс:</span>
                    <span className="font-medium">₽{(card.balance || 0).toLocaleString()}</span>
                  </div>
                  
                  {card.spendingLimit && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Лимит трат:</span>
                      <span className="font-medium">₽{card.spendingLimit.toLocaleString()}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Дата создания:</span>
                    <span className="font-medium">
                      {new Date(card.createdAt).toLocaleDateString('ru-RU')}
                    </span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Действует до:</span>
                    <span className="font-medium">
                      {new Date(card.expiryDate).toLocaleDateString('ru-RU')}
                    </span>
                  </div>
                </div>
                
                {/* Transfer Button */}
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <Button 
                    onClick={() => router.push('/transfers')}
                    className="w-full"
                    variant="default"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Перевести средства
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="border-red-200 dark:border-red-800">
              <CardHeader>
                <CardTitle className="text-red-600 dark:text-red-400">
                  Опасная зона
                </CardTitle>
                <CardDescription>
                  Необратимые действия с картой
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DeleteCardDialog
                  card={{
                    id: card.id,
                    name: card.name,
                    cardNumber: card.cardNumber,
                    cardType: card.cardType
                  }}
                  onDelete={handleDeleteCard}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </UniversalNavigation>
  )
}
