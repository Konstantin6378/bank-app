'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { 
  Bell, 
  Settings,
  Check,
  X
} from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/locales'
import { useAuth } from '@/hooks/useAuth'

export function NotificationsManager() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [settings, setSettings] = useState({
    email: true,
    push: true,
    sms: false,
    transactions: true,
    security: true,
    marketing: false
  })
  
  const { language } = useLanguage()
  const { t } = useTranslation(language)

  useEffect(() => {
    loadNotifications()
  }, [])

  const loadNotifications = async () => {
    try {
      // TODO: Implement actual API call
      setNotifications([
        {
          id: '1',
          type: 'TRANSACTION',
          title: 'Перевод выполнен',
          message: 'Перевод на сумму 1000₽ выполнен успешно',
          read: false,
          createdAt: new Date()
        },
        {
          id: '2',
          type: 'SECURITY',
          title: 'Вход в аккаунт',
          message: 'Новый вход в ваш аккаунт с IP 192.168.1.1',
          read: true,
          createdAt: new Date(Date.now() - 86400000)
        }
      ])
    } catch (error) {
      console.error('Error loading notifications:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSettingChange = (key: string, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    )
  }

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'TRANSACTION':
        return <Bell className="h-5 w-5 text-green-500" />
      case 'SECURITY':
        return <Bell className="h-5 w-5 text-red-500" />
      default:
        return <Bell className="h-5 w-5 text-blue-500" />
    }
  }

  const getNotificationTypeLabel = (type: string) => {
    switch (type) {
      case 'TRANSACTION':
        return 'Транзакции'
      case 'SECURITY':
        return 'Безопасность'
      default:
        return type
    }
  }

  if (!user) return null

  return (
    <div className="space-y-8">
      {/* Settings */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 dark:text-white">
            <Settings className="h-5 w-5" />
            <span>Настройки уведомлений</span>
          </CardTitle>
          <CardDescription className="dark:text-gray-300">
            Управляйте типами и способами получения уведомлений
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-medium dark:text-white">Способы доставки</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm dark:text-gray-300">Email уведомления</span>
                  <Switch
                    checked={settings.email}
                    onCheckedChange={(value) => handleSettingChange('email', value)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm dark:text-gray-300">Push уведомления</span>
                  <Switch
                    checked={settings.push}
                    onCheckedChange={(value) => handleSettingChange('push', value)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm dark:text-gray-300">SMS уведомления</span>
                  <Switch
                    checked={settings.sms}
                    onCheckedChange={(value) => handleSettingChange('sms', value)}
                  />
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-medium dark:text-white">Типы уведомлений</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm dark:text-gray-300">Транзакции</span>
                  <Switch
                    checked={settings.transactions}
                    onCheckedChange={(value) => handleSettingChange('transactions', value)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm dark:text-gray-300">Безопасность</span>
                  <Switch
                    checked={settings.security}
                    onCheckedChange={(value) => handleSettingChange('security', value)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm dark:text-gray-300">Маркетинг</span>
                  <Switch
                    checked={settings.marketing}
                    onCheckedChange={(value) => handleSettingChange('marketing', value)}
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications List */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="dark:text-white">История уведомлений</CardTitle>
          <CardDescription className="dark:text-gray-300">
            Просматривайте все ваши уведомления
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-500 dark:text-gray-400">Загрузка уведомлений...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-8">
              <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">Уведомлений пока нет</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 rounded-lg border ${
                    notification.read 
                      ? 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600' 
                      : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      {getNotificationIcon(notification.type)}
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-medium dark:text-white">
                            {notification.title}
                          </h4>
                          <Badge variant="outline" className="text-xs">
                            {getNotificationTypeLabel(notification.type)}
                          </Badge>
                          {!notification.read && (
                            <Badge variant="default" className="text-xs">
                              Новое
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(notification.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {!notification.read && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => markAsRead(notification.id)}
                          className="h-8 w-8 p-0"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteNotification(notification.id)}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}



