'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Download, 
  Smartphone, 
  CheckCircle, 
  X,
  Info,
  Star
} from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
  prompt(): Promise<void>
}

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [isInstalling, setIsInstalling] = useState(false)

  useEffect(() => {
    // Проверяем, установлено ли уже приложение
    const checkIfInstalled = () => {
      if (typeof window !== 'undefined') {
        // Проверяем различные способы определения установки PWA
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches
        const isInStandaloneMode = (window.navigator as any).standalone === true
        const isInstalled = isStandalone || isInStandaloneMode
        
        setIsInstalled(isInstalled)
        
        // Если приложение уже установлено, не показываем промпт
        if (isInstalled) {
          setIsVisible(false)
        }
      }
    }

    // Слушаем событие beforeinstallprompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setIsVisible(true)
    }

    // Слушаем событие appinstalled
    const handleAppInstalled = () => {
      setIsInstalled(true)
      setIsVisible(false)
      setDeferredPrompt(null)
      
      // Показываем уведомление об успешной установке
      if ('serviceWorker' in navigator && 'showNotification' in ServiceWorkerRegistration.prototype) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.showNotification('Установка завершена!', {
            body: 'Bank App успешно установлен на ваше устройство',
            icon: '/icons/icon-192x192.png',
            badge: '/icons/icon-72x72.png',
            tag: 'install-success'
          })
        })
      }
    }

    // Проверяем при загрузке
    checkIfInstalled()

    // Добавляем слушатели событий
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    // Проверяем периодически (для случаев, когда событие могло быть пропущено)
    const interval = setInterval(checkIfInstalled, 5000)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
      clearInterval(interval)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) return

    setIsInstalling(true)
    
    try {
      // Показываем нативный промпт установки
      deferredPrompt.prompt()
      
      // Ждем выбора пользователя
      const { outcome } = await deferredPrompt.userChoice
      
      if (outcome === 'accepted') {
        console.log('Пользователь принял установку PWA')
        setIsInstalled(true)
        setIsVisible(false)
      } else {
        console.log('Пользователь отклонил установку PWA')
      }
    } catch (error) {
      console.error('Ошибка при установке PWA:', error)
    } finally {
      setIsInstalling(false)
      setDeferredPrompt(null)
    }
  }

  const handleDismiss = () => {
    setIsVisible(false)
    // Сохраняем в localStorage, чтобы не показывать снова в этой сессии
    if (typeof window !== 'undefined') {
      localStorage.setItem('pwa_install_dismissed', Date.now().toString())
    }
  }

  // Не показываем, если приложение уже установлено или промпт скрыт
  if (isInstalled || !isVisible || !deferredPrompt) {
    return null
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 z-50 animate-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Smartphone className="w-6 h-6 text-white" />
          </div>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              Установить Bank App
            </h3>
            <button
              onClick={handleDismiss}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
            Установите приложение для быстрого доступа и работы офлайн
          </p>
          
          <div className="flex items-center space-x-2 mb-3">
            <Badge variant="secondary" className="text-xs">
              <CheckCircle className="w-3 h-3 mr-1" />
              Работает офлайн
            </Badge>
            <Badge variant="secondary" className="text-xs">
              <Star className="w-3 h-3 mr-1" />
              Как нативное приложение
            </Badge>
          </div>
          
          <div className="flex space-x-2">
            <Button
              onClick={handleInstallClick}
              disabled={isInstalling}
              size="sm"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Download className="w-4 h-4 mr-2" />
              {isInstalling ? 'Установка...' : 'Установить'}
            </Button>
            
            <Button
              onClick={handleDismiss}
              variant="outline"
              size="sm"
            >
              Позже
            </Button>
          </div>
          
          <div className="mt-3 flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
            <Info className="w-3 h-3" />
            <span>Установка бесплатна и займет несколько секунд</span>
          </div>
        </div>
      </div>
    </div>
  )
}
