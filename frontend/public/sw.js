// Service Worker для PWA и Push-уведомлений
const CACHE_NAME = 'bank-app-v2'
const STATIC_CACHE = 'bank-app-static-v2'
const DYNAMIC_CACHE = 'bank-app-dynamic-v2'
const API_CACHE = 'bank-app-api-v2'

// Файлы для предварительного кеширования
const STATIC_FILES = [
  '/',
  '/manifest.json',
  '/favicon.ico',
  '/offline.html'
]

// События Service Worker
self.addEventListener('install', (event) => {
  console.log('Service Worker установлен')
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE).then((cache) => {
        console.log('Кешируем статические файлы')
        return cache.addAll(STATIC_FILES)
      }),
      caches.open(DYNAMIC_CACHE).then((cache) => {
        console.log('Динамический кеш создан')
        return cache
      })
    ])
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  console.log('Service Worker активирован')
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (![STATIC_CACHE, DYNAMIC_CACHE, API_CACHE].includes(cacheName)) {
            console.log('Удаляем старый кеш:', cacheName)
            return caches.delete(cacheName)
          }
        })
      )
    }).then(() => {
      console.log('Service Worker готов к использованию')
      return self.clients.claim()
    })
  )
})

// Обработка Push-уведомлений
self.addEventListener('push', (event) => {
  console.log('Получено Push-уведомление:', event)
  
  if (event.data) {
    try {
      const data = event.data.json()
      const options = {
        body: data.body || 'Новое уведомление',
        icon: data.icon || '/favicon.ico',
        badge: data.badge || '/favicon.ico',
        tag: data.tag || 'default',
        data: data.data || {},
        actions: data.actions || [],
        requireInteraction: data.requireInteraction || false,
        silent: data.silent || false,
        vibrate: [200, 100, 200],
        timestamp: Date.now()
      }

      event.waitUntil(
        self.registration.showNotification(data.title || 'Уведомление', options)
      )
    } catch (error) {
      console.error('Ошибка обработки Push-уведомления:', error)
      
      // Fallback уведомление
      const options = {
        body: 'Новое уведомление от банковского приложения',
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: 'fallback',
        requireInteraction: false
      }

      event.waitUntil(
        self.registration.showNotification('Банковское приложение', options)
      )
    }
  }
})

// Обработка кликов по уведомлениям
self.addEventListener('notificationclick', (event) => {
  console.log('Клик по уведомлению:', event)
  
  event.notification.close()

  // Обработка действий уведомления
  if (event.action) {
    console.log('Действие уведомления:', event.action)
    
    switch (event.action) {
      case 'view':
        // Открыть приложение
        event.waitUntil(
          self.clients.openWindow('/')
        )
        break
      case 'dismiss':
        // Просто закрыть уведомление
        break
      default:
        // Другие действия
        break
    }
  } else {
    // Клик по основному уведомлению - открыть приложение
    event.waitUntil(
      self.clients.openWindow('/')
    )
  }
})

// Обработка закрытия уведомлений
self.addEventListener('notificationclose', (event) => {
  console.log('Уведомление закрыто:', event)
  
  // Можно отправить аналитику о закрытии уведомления
  if (event.notification.data) {
    console.log('Данные закрытого уведомления:', event.notification.data)
  }
})

// Обработка сообщений от основного потока
self.addEventListener('message', (event) => {
  console.log('Сообщение от основного потока:', event.data)
  
  switch (event.data.type) {
    case 'CLEAR_NOTIFICATIONS':
      // Очистка всех уведомлений
      event.waitUntil(
        self.registration.getNotifications().then((notifications) => {
          notifications.forEach((notification) => {
            notification.close()
          })
        })
      )
      break
      
    case 'SHOW_NOTIFICATION':
      // Показать уведомление из основного потока
      const { title, options } = event.data
      event.waitUntil(
        self.registration.showNotification(title, options)
      )
      break
      
    default:
      console.log('Неизвестный тип сообщения:', event.data.type)
  }
})

// Обработка ошибок
self.addEventListener('error', (event) => {
  console.error('Ошибка Service Worker:', event.error)
})

self.addEventListener('unhandledrejection', (event) => {
  console.error('Необработанная ошибка Promise в Service Worker:', event.reason)
})

// Стратегия кеширования: Network First для API, Cache First для статики
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Пропускаем не-GET запросы
  if (request.method !== 'GET') {
    return
  }

  // API запросы - Network First
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Кешируем успешные API ответы
          if (response && response.status === 200) {
            const responseToCache = response.clone()
            caches.open(API_CACHE).then((cache) => {
              cache.put(request, responseToCache)
            })
          }
          return response
        })
        .catch(() => {
          // Если сеть недоступна, пробуем кеш
          return caches.match(request)
        })
    )
    return
  }

  // Статические файлы - Cache First
  if (STATIC_FILES.includes(url.pathname)) {
    event.respondWith(
      caches.match(request).then((response) => {
        return response || fetch(request)
      })
    )
    return
  }

  // Страницы приложения - Stale While Revalidate
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const fetchPromise = fetch(request).then((response) => {
        if (response && response.status === 200) {
          const responseToCache = response.clone()
          caches.open(DYNAMIC_CACHE).then((cache) => {
            cache.put(request, responseToCache)
          })
        }
        return response
      })

      return cachedResponse || fetchPromise
    })
  )
})
