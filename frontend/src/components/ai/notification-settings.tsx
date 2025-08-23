'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { 
  Bell, 
  BellOff, 
  CheckCircle, 
  AlertTriangle, 
  Info,
  Settings,
  Zap,
  Target,
  TrendingUp,
  DollarSign,
  Clock
} from 'lucide-react'
import { notificationService } from '@/services/notification-service'
import { useToast } from '@/components/ui/toast'

interface NotificationPreferences {
  aiRecommendations: boolean
  goalAchievements: boolean
  budgetAlerts: boolean
  transactions: boolean
  importantEvents: boolean
  reminders: boolean
  pushNotifications: boolean
  soundEnabled: boolean
  vibrationEnabled: boolean
}

export function NotificationSettings() {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [subscriptionInfo, setSubscriptionInfo] = useState<any>(null)
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    aiRecommendations: true,
    goalAchievements: true,
    budgetAlerts: true,
    transactions: false,
    importantEvents: true,
    reminders: true,
    pushNotifications: false,
    soundEnabled: true,
    vibrationEnabled: true
  })

  useEffect(() => {
    loadSubscriptionInfo()
    loadPreferences()
  }, [])

  const loadSubscriptionInfo = async () => {
    try {
      const info = await notificationService.getSubscriptionInfo()
      setSubscriptionInfo(info)
    } catch (error) {
      console.error('Ошибка загрузки информации о подписке:', error)
    }
  }

  const loadPreferences = () => {
    const saved = localStorage.getItem('notification_preferences')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setPreferences(prev => ({ ...prev, ...parsed }))
      } catch (error) {
        console.error('Ошибка загрузки настроек уведомлений:', error)
      }
    }
  }

  const savePreferences = (newPreferences: Partial<NotificationPreferences>) => {
    const updated = { ...preferences, ...newPreferences }
    setPreferences(updated)
    localStorage.setItem('notification_preferences', JSON.stringify(updated))
  }

  const handleRequestPermission = async () => {
    setIsLoading(true)
    try {
      const granted = await notificationService.requestPermission()
      
      if (granted) {
        addToast('success', 'Успешно', 'Разрешение на уведомления получено')
        
        // Регистрируем Service Worker
        await notificationService.registerServiceWorker()
        
        // Обновляем информацию
        await loadSubscriptionInfo()
      } else {
        addToast('error', 'Ошибка', 'Разрешение на уведомления не получено')
      }
    } catch (error) {
      addToast('error', 'Ошибка', 'Не удалось получить разрешение на уведомления')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubscribeToPush = async () => {
    setIsLoading(true)
    try {
      const success = await notificationService.subscribeToPush()
      
      if (success) {
        addToast('success', 'Успешно', 'Подписка на Push-уведомления активирована')
        
        savePreferences({ pushNotifications: true })
        await loadSubscriptionInfo()
      } else {
        addToast('error', 'Ошибка', 'Не удалось активировать Push-уведомления')
      }
    } catch (error) {
      addToast('error', 'Ошибка', 'Ошибка при активации Push-уведомлений')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUnsubscribeFromPush = async () => {
    setIsLoading(true)
    try {
      const success = await notificationService.unsubscribeFromPush()
      
      if (success) {
        addToast('success', 'Успешно', 'Push-уведомления отключены')
        
        savePreferences({ pushNotifications: false })
        await loadSubscriptionInfo()
      } else {
        addToast('error', 'Ошибка', 'Не удалось отключить Push-уведомления')
      }
    } catch (error) {
      addToast('error', 'Ошибка', 'Ошибка при отключении Push-уведомлений')
    } finally {
      setIsLoading(false)
    }
  }

  const handleTestNotification = async (type: string) => {
    try {
      switch (type) {
        case 'ai':
          await notificationService.showAIRecommendation(
            'Тестовое уведомление',
            'Это тестовое уведомление от AI ассистента',
            'medium'
          )
          break
        case 'goal':
          await notificationService.showGoalAchievement(
            'Тестовая цель',
            75,
            100000
          )
          break
        case 'budget':
          await notificationService.showBudgetAlert(
            'Тестовая категория',
            8000,
            5000
          )
          break
        case 'transaction':
          await notificationService.showTransactionNotification(
            5000,
            'Тестовая категория',
            'expense'
          )
          break
        default:
          await notificationService.showImportantEvent(
            'Тестовое событие',
            'Это тестовое уведомление о важном событии'
          )
      }
      
      addToast('success', 'Успешно', 'Тестовое уведомление отправлено')
    } catch (error) {
      addToast('error', 'Ошибка', 'Не удалось отправить тестовое уведомление')
    }
  }

  const getPermissionStatusIcon = () => {
    if (!subscriptionInfo?.isSupported) return <BellOff className="h-4 w-4 text-gray-400" />
    
    if (subscriptionInfo?.permission?.granted) {
      return <CheckCircle className="h-4 w-4 text-green-600" />
    } else if (subscriptionInfo?.permission?.denied) {
      return <AlertTriangle className="h-4 w-4 text-red-600" />
    } else {
      return <Info className="h-4 w-4 text-yellow-600" />
    }
  }

  const getPermissionStatusText = () => {
    if (!subscriptionInfo?.isSupported) return 'Не поддерживается'
    
    if (subscriptionInfo?.permission?.granted) return 'Разрешено'
    if (subscriptionInfo?.permission?.denied) return 'Запрещено'
    return 'Не запрошено'
  }

  const getPermissionStatusColor = () => {
    if (!subscriptionInfo?.isSupported) return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    
    if (subscriptionInfo?.permission?.granted) {
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    } else if (subscriptionInfo?.permission?.denied) {
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    } else {
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
    }
  }

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div className="flex items-center space-x-3">
        <Bell className="h-6 w-6 text-blue-600" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Настройки уведомлений
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Управляйте уведомлениями и Push-сообщениями
          </p>
        </div>
      </div>

      {/* Статус разрешений */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5 text-blue-600" />
            <span>Статус разрешений</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getPermissionStatusIcon()}
              <span className="text-sm font-medium">Разрешения:</span>
              <Badge className={getPermissionStatusColor()}>
                {getPermissionStatusText()}
              </Badge>
            </div>
            
            {subscriptionInfo?.permission?.default && (
              <Button 
                onClick={handleRequestPermission} 
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Bell className="h-4 w-4 mr-2" />
                Запросить разрешение
              </Button>
            )}
          </div>

          {subscriptionInfo?.isSupported && (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium">Push-уведомления:</span>
                <Badge variant={subscriptionInfo?.isSubscribed ? 'default' : 'secondary'}>
                  {subscriptionInfo?.isSubscribed ? 'Активны' : 'Неактивны'}
                </Badge>
              </div>
              
              {subscriptionInfo?.permission?.granted && (
                <div className="flex space-x-2">
                  {!subscriptionInfo?.isSubscribed ? (
                    <Button 
                      onClick={handleSubscribeToPush} 
                      disabled={isLoading}
                      variant="outline"
                    >
                      <Zap className="h-4 w-4 mr-2" />
                      Активировать
                    </Button>
                  ) : (
                    <Button 
                      onClick={handleUnsubscribeFromPush} 
                      disabled={isLoading}
                      variant="outline"
                    >
                      <BellOff className="h-4 w-4 mr-2" />
                      Отключить
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Типы уведомлений */}
      <Card>
        <CardHeader>
          <CardTitle>Типы уведомлений</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                <Label htmlFor="ai-recommendations">AI рекомендации</Label>
              </div>
              <Switch
                id="ai-recommendations"
                checked={preferences.aiRecommendations}
                onCheckedChange={(checked) => savePreferences({ aiRecommendations: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Target className="h-4 w-4 text-green-600" />
                <Label htmlFor="goal-achievements">Достижение целей</Label>
              </div>
              <Switch
                id="goal-achievements"
                checked={preferences.goalAchievements}
                onCheckedChange={(checked) => savePreferences({ goalAchievements: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <Label htmlFor="budget-alerts">Предупреждения бюджета</Label>
              </div>
              <Switch
                id="budget-alerts"
                checked={preferences.budgetAlerts}
                onCheckedChange={(checked) => savePreferences({ budgetAlerts: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-purple-600" />
                <Label htmlFor="transactions">Транзакции</Label>
              </div>
              <Switch
                id="transactions"
                checked={preferences.transactions}
                onCheckedChange={(checked) => savePreferences({ transactions: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Bell className="h-4 w-4 text-red-600" />
                <Label htmlFor="important-events">Важные события</Label>
              </div>
              <Switch
                id="important-events"
                checked={preferences.importantEvents}
                onCheckedChange={(checked) => savePreferences({ importantEvents: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-orange-600" />
                <Label htmlFor="reminders">Напоминания</Label>
              </div>
              <Switch
                id="reminders"
                checked={preferences.reminders}
                onCheckedChange={(checked) => savePreferences({ reminders: checked })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Дополнительные настройки */}
      <Card>
        <CardHeader>
          <CardTitle>Дополнительные настройки</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="sound-enabled">Звук</Label>
              <Switch
                id="sound-enabled"
                checked={preferences.soundEnabled}
                onCheckedChange={(checked) => savePreferences({ soundEnabled: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="vibration-enabled">Вибрация</Label>
              <Switch
                id="vibration-enabled"
                checked={preferences.vibrationEnabled}
                onCheckedChange={(checked) => savePreferences({ vibrationEnabled: checked })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Тестирование уведомлений */}
      <Card>
        <CardHeader>
          <CardTitle>Тестирование уведомлений</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleTestNotification('ai')}
              className="text-xs"
            >
              <TrendingUp className="h-3 w-3 mr-1" />
              AI
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleTestNotification('goal')}
              className="text-xs"
            >
              <Target className="h-3 w-3 mr-1" />
              Цель
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleTestNotification('budget')}
              className="text-xs"
            >
              <AlertTriangle className="h-3 w-3 mr-1" />
              Бюджет
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleTestNotification('transaction')}
              className="text-xs"
            >
              <DollarSign className="h-3 w-3 mr-1" />
              Транзакция
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Нажмите кнопки для тестирования различных типов уведомлений
          </p>
        </CardContent>
      </Card>

      {/* Информация */}
      <Card>
        <CardHeader>
          <CardTitle>О Push-уведомлениях</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-start space-x-2">
              <Info className="h-4 w-4 text-blue-600 mt-0.5" />
              <span>Push-уведомления работают даже когда приложение закрыто</span>
            </div>
            <div className="flex items-start space-x-2">
              <Info className="h-4 w-4 text-blue-600 mt-0.5" />
              <span>Для работы требуется разрешение браузера</span>
            </div>
            <div className="flex items-start space-x-2">
              <Info className="h-4 w-4 text-blue-600 mt-0.5" />
              <span>Уведомления можно настроить в системных настройках</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


