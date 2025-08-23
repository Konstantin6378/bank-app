'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Smartphone, 
  Download, 
  Monitor, 
  Tablet, 
  Chrome,
  Globe,
  CheckCircle,
  Info,
  ExternalLink,
  FileDown,
  Settings
} from 'lucide-react'

interface PWADownloadProps {
  className?: string
}

export function PWADownload({ className = '' }: PWADownloadProps) {
  const [isInstallable, setIsInstallable] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [isDownloading, setIsDownloading] = useState(false)

  useEffect(() => {
    // Проверяем, установлено ли приложение
    const checkInstallStatus = () => {
      if (typeof window !== 'undefined') {
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches
        const isInWebAppiOS = (window.navigator as any).standalone === true
        setIsInstalled(isStandalone || isInWebAppiOS)
      }
    }

    // Слушаем событие beforeinstallprompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setIsInstallable(true)
    }

    // Слушаем событие appinstalled
    const handleAppInstalled = () => {
      setIsInstalled(true)
      setIsInstallable(false)
      setDeferredPrompt(null)
    }

    checkInstallStatus()
    
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        console.log('Пользователь принял установку PWA')
      }
      setDeferredPrompt(null)
      setIsInstallable(false)
    }
  }

  const downloadManifest = () => {
    setIsDownloading(true)
    
    // Создаем содержимое manifest.json для скачивания
    const manifestContent = {
      name: "Банковское приложение",
      short_name: "Банк",
      description: "Современное банковское приложение с AI ассистентом",
      start_url: "/",
      display: "standalone",
      background_color: "#1f2937",
      theme_color: "#1f2937",
      orientation: "portrait-primary",
      scope: "/",
      lang: "ru",
      categories: ["finance", "business", "productivity"],
      icons: [
        {
          src: "/icons/icon-192x192.png",
          sizes: "192x192",
          type: "image/png",
          purpose: "maskable any"
        },
        {
          src: "/icons/icon-512x512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable any"
        }
      ],
      shortcuts: [
        {
          name: "AI Ассистент",
          short_name: "AI",
          description: "Открыть AI ассистента",
          url: "/ai-assistant",
          icons: [{ src: "/icons/ai-96x96.png", sizes: "96x96" }]
        },
        {
          name: "Переводы",
          short_name: "Переводы",
          description: "Управление переводами",
          url: "/transfers",
          icons: [{ src: "/icons/transfer-96x96.png", sizes: "96x96" }]
        }
      ]
    }

    const blob = new Blob([JSON.stringify(manifestContent, null, 2)], { 
      type: 'application/json' 
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'manifest.json'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    setTimeout(() => setIsDownloading(false), 1000)
  }

  const downloadServiceWorker = () => {
    setIsDownloading(true)
    
    // Содержимое Service Worker
    const swContent = `// Service Worker для PWA
const CACHE_NAME = 'bank-app-v1'
const urlsToCache = [
  '/',
  '/ai-assistant',
  '/transfers',
  '/accounts',
  '/offline.html',
  '/manifest.json'
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  )
})

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response
        }
        return fetch(event.request)
      })
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName)
          }
        })
      )
    })
  )
})`

    const blob = new Blob([swContent], { type: 'application/javascript' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sw.js'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    setTimeout(() => setIsDownloading(false), 1000)
  }

  const downloadOfflinePage = () => {
    setIsDownloading(true)
    
    // Загружаем содержимое offline.html
    fetch('/offline-template.html')
      .then(response => response.text())
      .then(content => {
        const blob = new Blob([content], { type: 'text/html' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'offline.html'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      })
      .catch(() => {
        // Fallback если файл не найден
        const offlineContent = `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Офлайн - Банковское приложение</title>
    <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
        h1 { color: #333; }
        p { color: #666; }
    </style>
</head>
<body>
    <h1>Нет соединения</h1>
    <p>Проверьте подключение к интернету</p>
    <button onclick="window.location.reload()">Попробовать снова</button>
</body>
</html>`
        
        const blob = new Blob([offlineContent], { type: 'text/html' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'offline.html'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      })
    
    setTimeout(() => setIsDownloading(false), 1000)
  }

  const downloadDeploymentGuide = () => {
    setIsDownloading(true)
    
    const guideContent = `# Руководство по развертыванию PWA

## Требования
- HTTPS сервер (обязательно для PWA)
- Поддержка Service Workers
- Валидный manifest.json

## Файлы для развертывания
1. manifest.json - конфигурация PWA
2. sw.js - Service Worker для кеширования
3. offline.html - страница для офлайн режима
4. Иконки приложения (192x192, 512x512)

## Шаги установки

### 1. Загрузка файлов
- Поместите manifest.json в корень сайта
- Поместите sw.js в корень сайта
- Создайте папку /icons/ и загрузите иконки
- Поместите offline.html в корень сайта

### 2. Настройка HTML
Добавьте в <head> основной страницы:
\`\`\`html
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#1f2937">
<link rel="apple-touch-icon" href="/icons/icon-192x192.png">
\`\`\`

### 3. Регистрация Service Worker
Добавьте в JavaScript:
\`\`\`javascript
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}
\`\`\`

### 4. Проверка PWA
- Откройте Chrome DevTools → Application → Manifest
- Проверьте Service Workers в том же разделе
- Запустите Lighthouse аудит для PWA

### 5. Тестирование
- Проверьте установку через Chrome (кнопка в адресной строке)
- Тестируйте офлайн режим
- Проверьте push-уведомления

## Troubleshooting
- PWA не устанавливается: проверьте HTTPS и валидность manifest.json
- Офлайн не работает: проверьте регистрацию Service Worker
- Иконки не отображаются: проверьте пути к файлам

## Поддержка браузеров
- Chrome 67+
- Edge 79+
- Firefox 67+
- Safari 11.1+

Для получения дополнительной помощи обратитесь к документации PWA:
https://web.dev/progressive-web-apps/`

    const blob = new Blob([guideContent], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'PWA-deployment-guide.md'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    setTimeout(() => setIsDownloading(false), 1000)
  }

  const openPWASettings = () => {
    // Переход к настройкам PWA в AI ассистенте
    window.location.href = '/ai-assistant'
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Заголовок */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          📱 Progressive Web App
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Установите приложение на ваше устройство для лучшего опыта
        </p>
      </div>

      {/* Статус установки */}
      <Card className={isInstalled ? 'border-green-200 bg-green-50 dark:bg-green-900/20' : ''}>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Smartphone className="h-5 w-5" />
            <span>Статус приложения</span>
            {isInstalled && (
              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                <CheckCircle className="h-3 w-3 mr-1" />
                Установлено
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isInstalled ? (
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-green-700 dark:text-green-300">
                <CheckCircle className="h-4 w-4" />
                <span>Приложение успешно установлено как PWA</span>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Теперь вы можете использовать приложение как нативное приложение с офлайн поддержкой и push-уведомлениями.
              </div>
            </div>
          ) : isInstallable ? (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-blue-700 dark:text-blue-300">
                <Download className="h-4 w-4" />
                <span>Приложение готово к установке</span>
              </div>
              <Button onClick={handleInstall} className="w-full bg-blue-600 hover:bg-blue-700">
                <Download className="h-4 w-4 mr-2" />
                Установить приложение
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                <Info className="h-4 w-4" />
                <span>Приложение доступно для установки в поддерживаемых браузерах</span>
              </div>
              <div className="text-sm text-gray-500">
                Для установки используйте Chrome, Edge или другой совместимый браузер.
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Преимущества PWA */}
      <Card>
        <CardHeader>
          <CardTitle>Преимущества установки</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start space-x-3">
              <div className="bg-blue-100 dark:bg-blue-900 p-2 rounded-lg">
                <Smartphone className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">Нативный опыт</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Работает как обычное приложение на телефоне
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="bg-green-100 dark:bg-green-900 p-2 rounded-lg">
                <Globe className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">Офлайн доступ</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Основные функции работают без интернета
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="bg-purple-100 dark:bg-purple-900 p-2 rounded-lg">
                <Download className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">Быстрая загрузка</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Мгновенный запуск благодаря кешированию
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="bg-orange-100 dark:bg-orange-900 p-2 rounded-lg">
                <CheckCircle className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">Push-уведомления</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Важные уведомления даже при закрытом браузере
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Поддерживаемые устройства */}
      <Card>
        <CardHeader>
          <CardTitle>Поддерживаемые устройства</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Smartphone className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <div className="text-sm font-medium">Мобильные</div>
              <div className="text-xs text-gray-500">iOS, Android</div>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Tablet className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <div className="text-sm font-medium">Планшеты</div>
              <div className="text-xs text-gray-500">iPad, Android</div>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Monitor className="h-8 w-8 mx-auto mb-2 text-purple-600" />
              <div className="text-sm font-medium">Десктоп</div>
              <div className="text-xs text-gray-500">Windows, Mac</div>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Chrome className="h-8 w-8 mx-auto mb-2 text-orange-600" />
              <div className="text-sm font-medium">Браузеры</div>
              <div className="text-xs text-gray-500">Chrome, Edge, Safari</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Файлы для развертывания */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileDown className="h-5 w-5" />
            <span>Файлы для развертывания</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Скачайте необходимые файлы для развертывания PWA на вашем сервере:
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button 
                onClick={downloadManifest} 
                variant="outline" 
                disabled={isDownloading}
                className="w-full"
              >
                <FileDown className="h-4 w-4 mr-2" />
                manifest.json
              </Button>

              <Button 
                onClick={downloadServiceWorker} 
                variant="outline" 
                disabled={isDownloading}
                className="w-full"
              >
                <FileDown className="h-4 w-4 mr-2" />
                sw.js
              </Button>

              <Button 
                onClick={downloadOfflinePage} 
                variant="outline" 
                disabled={isDownloading}
                className="w-full"
              >
                <FileDown className="h-4 w-4 mr-2" />
                offline.html
              </Button>

              <Button 
                onClick={downloadDeploymentGuide} 
                variant="outline" 
                disabled={isDownloading}
                className="w-full"
              >
                <FileDown className="h-4 w-4 mr-2" />
                Руководство
              </Button>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <div className="flex items-start space-x-2">
                <Info className="h-4 w-4 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-700 dark:text-blue-300">
                  <p className="font-medium mb-1">Важно:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• PWA требует HTTPS для работы</li>
                    <li>• Поместите файлы в корень вашего сайта</li>
                    <li>• Создайте папку /icons/ с иконками приложения</li>
                    <li>• Следуйте инструкциям в руководстве</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Дополнительные настройки */}
      <Card>
        <CardHeader>
          <CardTitle>Дополнительные настройки</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">Расширенные настройки PWA</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Управление push-уведомлениями, кешированием и другими функциями
              </p>
            </div>
            <Button onClick={openPWASettings} variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Настройки
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
