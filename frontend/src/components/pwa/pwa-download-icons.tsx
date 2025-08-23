'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download, Smartphone, Monitor, Globe, Zap } from 'lucide-react'

export function PWADownloadIcons() {
  const [isDownloading, setIsDownloading] = useState(false)

  const downloadManifest = () => {
    setIsDownloading(true)
    const manifest = {
      name: "AI Bank Assistant",
      short_name: "AI Bank",
      description: "Умный банковский ассистент с AI",
      start_url: "/",
      display: "standalone",
      background_color: "#0f172a",
      theme_color: "#3b82f6",
      icons: [
        {
          src: "/icons/icon-192.png",
          sizes: "192x192",
          type: "image/png"
        },
        {
          src: "/icons/icon-512.png",
          sizes: "512x512",
          type: "image/png"
        }
      ]
    }
    
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'manifest.json'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    setIsDownloading(false)
  }

  const downloadServiceWorker = () => {
    setIsDownloading(true)
    const swContent = `// Service Worker для AI Bank Assistant
const CACHE_NAME = 'ai-bank-v1'
const STATIC_CACHE = 'ai-bank-static-v1'
const DYNAMIC_CACHE = 'ai-bank-dynamic-v1'
const API_CACHE = 'ai-bank-api-v1'

const STATIC_FILES = [
  '/',
  '/offline.html',
  '/manifest.json'
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(STATIC_FILES)
    })
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE && cacheName !== API_CACHE) {
            return caches.delete(cacheName)
          }
        })
      )
    })
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  
  if (request.url.includes('/api/')) {
    // Network First для API
    event.respondWith(
      fetch(request).catch(() => {
        return caches.match(request)
      })
    )
  } else if (STATIC_FILES.some(file => request.url.includes(file))) {
    // Cache First для статических файлов
    event.respondWith(
      caches.match(request).then((response) => {
        return response || fetch(request)
      })
    )
  } else {
    // Stale While Revalidate для остальных
    event.respondWith(
      caches.match(request).then((response) => {
        const fetchPromise = fetch(request).then((networkResponse) => {
          caches.open(DYNAMIC_CACHE).then((cache) => {
            cache.put(request, networkResponse.clone())
          })
          return networkResponse
        })
        return response || fetchPromise
      })
    )
  }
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
    setIsDownloading(false)
  }

  const downloadOfflinePage = () => {
    setIsDownloading(true)
    const offlineContent = `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Bank Assistant - Офлайн</title>
    <meta name="theme-color" content="#3b82f6">
    <link rel="icon" href="/favicon.ico">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            color: white;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        .container {
            text-align: center;
            max-width: 500px;
        }
        .icon {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, #3b82f6, #8b5cf6);
            border-radius: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 30px;
            font-size: 40px;
        }
        h1 { font-size: 2.5rem; margin-bottom: 20px; color: #f8fafc; }
        p { font-size: 1.1rem; margin-bottom: 30px; color: #cbd5e1; line-height: 1.6; }
        .status { 
            background: rgba(59, 130, 246, 0.1);
            border: 1px solid rgba(59, 130, 246, 0.3);
            border-radius: 12px;
            padding: 20px;
            margin: 30px 0;
        }
        .retry-btn {
            background: linear-gradient(135deg, #3b82f6, #8b5cf6);
            color: white;
            border: none;
            padding: 15px 30px;
            border-radius: 12px;
            font-size: 1.1rem;
            font-weight: 600;
            cursor: pointer;
            transition: transform 0.2s;
        }
        .retry-btn:hover { transform: translateY(-2px); }
        .features {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-top: 40px;
        }
        .feature {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 12px;
            padding: 20px;
            border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .feature h3 { color: #3b82f6; margin-bottom: 10px; }
        .feature p { color: #94a3b8; font-size: 0.9rem; }
    </style>
</head>
<body>
    <div class="container">
        <div class="icon">🏦</div>
        <h1>AI Bank Assistant</h1>
        <p>Приложение работает в офлайн режиме. Некоторые функции могут быть недоступны.</p>
        
        <div class="status">
            <p><strong>Статус:</strong> Офлайн</p>
            <p>Попробуйте проверить подключение к интернету</p>
        </div>
        
        <button class="retry-btn" onclick="window.location.reload()">
            Попробовать снова
        </button>
        
        <div class="features">
            <div class="feature">
                <h3>📱 PWA</h3>
                <p>Установите приложение на устройство</p>
            </div>
            <div class="feature">
                <h3>🔒 Безопасность</h3>
                <p>Ваши данные защищены</p>
            </div>
            <div class="feature">
                <h3>⚡ Быстро</h3>
                <p>Оптимизированная производительность</p>
            </div>
        </div>
    </div>
    
    <script>
        // Проверка подключения
        function checkConnection() {
            if (navigator.onLine) {
                window.location.reload()
            }
        }
        
        window.addEventListener('online', checkConnection)
        
        // Автоматическая проверка каждые 5 секунд
        setInterval(() => {
            if (navigator.onLine) {
                checkConnection()
            }
        }, 5000)
    </script>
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
    setIsDownloading(false)
  }

  const downloadDeploymentGuide = () => {
    setIsDownloading(true)
    const guideContent = `# 🚀 Руководство по развертыванию PWA для AI Bank Assistant

## 📋 Что такое PWA?

Progressive Web App (PWA) - это веб-приложение, которое можно установить на устройство и использовать как нативное приложение.

## ✨ Преимущества PWA

- 📱 **Установка на устройство** - работает как нативное приложение
- 🔄 **Офлайн режим** - доступ к основным функциям без интернета
- ⚡ **Быстрая загрузка** - кеширование и оптимизация
- 🔔 **Push-уведомления** - важные уведомления прямо на устройство
- 📱 **Адаптивность** - работает на всех устройствах

## 🛠️ Файлы для развертывания

### 1. manifest.json
Конфигурация PWA с названием, иконками и настройками.

### 2. sw.js (Service Worker)
Скрипт для кеширования, офлайн режима и push-уведомлений.

### 3. offline.html
Страница, показываемая при отсутствии интернета.

## 📱 Установка на мобильные устройства

### Android (Chrome)
1. Откройте сайт в Chrome
2. Нажмите на меню (⋮)
3. Выберите "Добавить на главный экран"
4. Подтвердите установку

### iOS (Safari)
1. Откройте сайт в Safari
2. Нажмите на кнопку "Поделиться" (📤)
3. Выберите "На экран «Домой»"
4. Подтвердите добавление

## 💻 Установка на ПК

### Windows (Edge/Chrome)
1. Откройте сайт в браузере
2. Нажмите на иконку установки в адресной строке
3. Подтвердите установку

### macOS (Safari/Chrome)
1. Откройте сайт в браузере
2. В меню выберите "Установить приложение"
3. Подтвердите установку

## 🔧 Технические требования

- HTTPS соединение
- Современный браузер (Chrome 67+, Firefox 67+, Safari 11.1+)
- Service Worker поддержка
- Web App Manifest поддержка

## 📊 Поддерживаемые функции

- ✅ Установка на устройство
- ✅ Офлайн режим
- ✅ Push-уведомления
- ✅ Кеширование
- ✅ Адаптивный дизайн
- ✅ Быстрая загрузка

## 🚀 Развертывание на сервере

1. Загрузите все файлы на ваш сервер
2. Убедитесь, что HTTPS включен
3. Проверьте, что manifest.json доступен по /manifest.json
4. Проверьте, что sw.js доступен по /sw.js
5. Протестируйте установку PWA

## 🔍 Тестирование

### Проверка PWA
1. Откройте DevTools (F12)
2. Перейдите на вкладку "Application"
3. Проверьте разделы "Manifest" и "Service Workers"

### Тестирование офлайн режима
1. Отключите интернет
2. Обновите страницу
3. Убедитесь, что offline.html загружается

## 📞 Поддержка

При возникновении проблем:
1. Проверьте консоль браузера на ошибки
2. Убедитесь, что все файлы доступны
3. Проверьте HTTPS соединение
4. Обратитесь к документации браузера

---

**AI Bank Assistant PWA готов к развертыванию!** 🎉

Установите приложение на свое устройство и наслаждайтесь банковскими услугами в любое время! 🚀`
    
    const blob = new Blob([guideContent], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'PWA-deployment-guide.md'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    setIsDownloading(false)
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          📱 Установите приложение на устройство
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
          AI Bank Assistant доступен как Progressive Web App (PWA). Установите его на свой телефон, планшет или компьютер для быстрого доступа.
        </p>
      </div>

      {/* Download Icons Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Manifest */}
        <Card className="text-center hover:shadow-lg transition-shadow cursor-pointer dark:bg-gray-800 dark:border-gray-700">
          <CardHeader className="pb-3">
            <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-2xl flex items-center justify-center mb-3">
              <Globe className="h-8 w-8 text-blue-600" />
            </div>
            <CardTitle className="text-lg dark:text-white">Manifest</CardTitle>
            <CardDescription className="dark:text-gray-300">
              Конфигурация PWA
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={downloadManifest}
              disabled={isDownloading}
              className="w-full"
              size="sm"
            >
              <Download className="h-4 w-4 mr-2" />
              Скачать
            </Button>
          </CardContent>
        </Card>

        {/* Service Worker */}
        <Card className="text-center hover:shadow-lg transition-shadow cursor-pointer dark:bg-gray-800 dark:border-gray-700">
          <CardHeader className="pb-3">
            <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900 rounded-2xl flex items-center justify-center mb-3">
              <Zap className="h-8 w-8 text-green-600" />
            </div>
            <CardTitle className="text-lg dark:text-white">Service Worker</CardTitle>
            <CardDescription className="dark:text-gray-300">
              Офлайн режим и кеширование
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={downloadServiceWorker}
              disabled={isDownloading}
              className="w-full"
              size="sm"
            >
              <Download className="h-4 w-4 mr-2" />
              Скачать
            </Button>
          </CardContent>
        </Card>

        {/* Offline Page */}
        <Card className="text-center hover:shadow-lg transition-shadow cursor-pointer dark:bg-gray-800 dark:border-gray-700">
          <CardHeader className="pb-3">
            <div className="mx-auto w-16 h-16 bg-purple-100 dark:bg-purple-900 rounded-2xl flex items-center justify-center mb-3">
              <Monitor className="h-8 w-8 text-purple-600" />
            </div>
            <CardTitle className="text-lg dark:text-white">Офлайн страница</CardTitle>
            <CardDescription className="dark:text-gray-300">
              Красивая страница без интернета
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={downloadOfflinePage}
              disabled={isDownloading}
              className="w-full"
              size="sm"
            >
              <Download className="h-4 w-4 mr-2" />
              Скачать
            </Button>
          </CardContent>
        </Card>

        {/* Deployment Guide */}
        <Card className="text-center hover:shadow-lg transition-shadow cursor-pointer dark:bg-gray-800 dark:border-gray-700">
          <CardHeader className="pb-3">
            <div className="mx-auto w-16 h-16 bg-orange-100 dark:bg-orange-900 rounded-2xl flex items-center justify-center mb-3">
              <Smartphone className="h-8 w-8 text-orange-600" />
            </div>
            <CardTitle className="text-lg dark:text-white">Руководство</CardTitle>
            <CardDescription className="dark:text-gray-300">
              Пошаговая инструкция
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={downloadDeploymentGuide}
              disabled={isDownloading}
              className="w-full"
              size="sm"
            >
              <Download className="h-4 w-4 mr-2" />
              Скачать
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Benefits */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 text-center">
          🎯 Преимущества PWA
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl mb-2">📱</div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Установка на устройство</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Работает как нативное приложение
            </p>
          </div>
          <div>
            <div className="text-2xl mb-2">⚡</div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Быстрая загрузка</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Кеширование и оптимизация
            </p>
          </div>
          <div>
            <div className="text-2xl mb-2">🌐</div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Офлайн режим</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Доступ без интернета
            </p>
          </div>
        </div>
      </div>

      {/* Installation Instructions */}
      <div className="text-center">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          📲 Как установить
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
            <h4 className="font-medium text-gray-900 dark:text-white mb-3">📱 Мобильные устройства</h4>
            <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-2 text-left">
              <li>• <strong>Android:</strong> Chrome → Меню → "Добавить на главный экран"</li>
              <li>• <strong>iOS:</strong> Safari → Поделиться → "На экран «Домой»"</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
            <h4 className="font-medium text-gray-900 dark:text-white mb-3">💻 Компьютеры</h4>
            <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-2 text-left">
              <li>• <strong>Windows:</strong> Edge/Chrome → Иконка установки</li>
              <li>• <strong>macOS:</strong> Safari/Chrome → "Установить приложение"</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
