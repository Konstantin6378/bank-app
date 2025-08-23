'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Smartphone, 
  CheckCircle, 
  AlertTriangle, 
  Info,
  Download,
  Wifi,
  WifiOff,
  RefreshCw,
  Settings
} from 'lucide-react'

interface PWAStatus {
  isInstalled: boolean
  isOnline: boolean
  isStandalone: boolean
  hasServiceWorker: boolean
  hasPushSupport: boolean
  hasNotifications: boolean
  cacheSize: string
  lastUpdate: Date | null
}

export function PWAStatus() {
  const [status, setStatus] = useState<PWAStatus>({
    isInstalled: false,
    isOnline: true,
    isStandalone: false,
    hasServiceWorker: false,
    hasPushSupport: false,
    hasNotifications: false,
    cacheSize: '0 MB',
    lastUpdate: null
  })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    checkPWAStatus()
    
    // Слушаем изменения состояния сети
    window.addEventListener('online', () => setStatus(prev => ({ ...prev, isOnline: true })))
    window.addEventListener('offline', () => setStatus(prev => ({ ...prev, isOnline: false })))
    
    // Периодически проверяем статус
    const interval = setInterval(checkPWAStatus, 10000)
    
    return () => {
      window.removeEventListener('online', () => {})
      window.removeEventListener('offline', () => {})
      clearInterval(interval)
    }
  }, [])

  const checkPWAStatus = async () => {
    setIsLoading(true)
    
    try {
      const newStatus: PWAStatus = {
        isInstalled: false,
        isOnline: navigator.onLine,
        isStandalone: false,
        hasServiceWorker: 'serviceWorker' in navigator,
        hasPushSupport: 'PushManager' in window,
        hasNotifications: 'Notification' in window,
        cacheSize: '0 MB',
        lastUpdate: null
      }

      // Проверяем, установлено ли приложение
      if (typeof window !== 'undefined') {
        newStatus.isStandalone = window.matchMedia('(display-mode: standalone)').matches
        newStatus.isInstalled = newStatus.isStandalone || (window.navigator as any).standalone === true
      }

      // Проверяем Service Worker
      if (newStatus.hasServiceWorker) {
        try {
          const registration = await navigator.serviceWorker.getRegistration()
          if (registration) {
            newStatus.lastUpdate = new Date((registration as any).updateTime || Date.now())
            
            // Получаем размер кеша
            if ('caches' in window) {
              const cacheNames = await caches.keys()
              let totalSize = 0
              
              for (const cacheName of cacheNames) {
                const cache = await caches.open(cacheName)
                const keys = await cache.keys()
                
                for (const request of keys) {
                  const response = await cache.match(request)
                  if (response) {
                    const blob = await response.blob()
                    totalSize += blob.size
                  }
                }
              }
              
              newStatus.cacheSize = formatBytes(totalSize)
            }
          }
        } catch (error) {
          console.error('Ошибка проверки Service Worker:', error)
        }
      }

      setStatus(newStatus)
    } catch (error) {
      console.error('Ошибка проверки статуса PWA:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 MB'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getStatusIcon = (condition: boolean) => {
    return condition ? (
      <CheckCircle className="w-4 h-4 text-green-600" />
    ) : (
      <AlertTriangle className="w-4 h-4 text-yellow-600" />
    )
  }

  const getStatusColor = (condition: boolean) => {
    return condition ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
  }

  const handleRefreshCache = async () => {
    if ('caches' in window) {
      try {
        const cacheNames = await caches.keys()
        await Promise.all(
          cacheNames.map(cacheName => caches.delete(cacheName))
        )
        
        // Обновляем Service Worker
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.getRegistration()
          if (registration) {
            await registration.update()
          }
        }
        
        await checkPWAStatus()
      } catch (error) {
        console.error('Ошибка очистки кеша:', error)
      }
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Smartphone className="h-5 w-5 text-blue-600" />
          <span>Статус PWA</span>
          {status.isInstalled && (
            <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
              <CheckCircle className="h-3 w-3 mr-1" />
              Установлено
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {status.isOnline ? <Wifi className="w-4 h-4 text-green-600" /> : <WifiOff className="w-4 h-4 text-red-600" />}
              <span className="text-sm font-medium">Подключение к сети</span>
            </div>
            <Badge className={getStatusColor(status.isOnline)}>
              {status.isOnline ? 'Онлайн' : 'Офлайн'}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getStatusIcon(status.isStandalone)}
              <span className="text-sm font-medium">Режим приложения</span>
            </div>
            <Badge className={getStatusColor(status.isStandalone)}>
              {status.isStandalone ? 'Активен' : 'Неактивен'}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getStatusIcon(status.hasServiceWorker)}
              <span className="text-sm font-medium">Service Worker</span>
            </div>
            <Badge className={getStatusColor(status.hasServiceWorker)}>
              {status.hasServiceWorker ? 'Активен' : 'Неактивен'}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getStatusIcon(status.hasPushSupport)}
              <span className="text-sm font-medium">Push-уведомления</span>
            </div>
            <Badge className={getStatusColor(status.hasPushSupport)}>
              {status.hasPushSupport ? 'Поддерживается' : 'Не поддерживается'}
            </Badge>
          </div>
        </div>

        <div className="border-t pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Размер кеша:</span>
            <span className="text-sm font-medium">{status.cacheSize}</span>
          </div>

          {status.lastUpdate && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Последнее обновление:</span>
              <span className="text-sm font-medium">
                {status.lastUpdate.toLocaleString('ru-RU')}
              </span>
            </div>
          )}
        </div>

        <div className="flex space-x-2">
          <Button
            onClick={checkPWAStatus}
            disabled={isLoading}
            variant="outline"
            size="sm"
            className="flex-1"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Проверка...' : 'Обновить статус'}
          </Button>

          <Button
            onClick={handleRefreshCache}
            variant="outline"
            size="sm"
            className="flex-1"
          >
            <Settings className="w-4 h-4 mr-2" />
            Очистить кеш
          </Button>
        </div>

        {!status.isInstalled && (
          <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
            <div className="flex items-start space-x-2">
              <Info className="w-4 h-4 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-700 dark:text-blue-300">
                <p className="font-medium mb-1">Установите Bank App</p>
                <p>Получите доступ к приложению как к нативному, работайте офлайн и получайте push-уведомления.</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
