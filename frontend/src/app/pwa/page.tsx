'use client'

import { UniversalNavigation } from '@/components/layout/universal-navigation'
import { PWASimple } from '@/components/pwa/pwa-simple'
import { useAuth } from '@/hooks/useAuth'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/locales'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Smartphone, Download, Wifi, Zap, Shield, Globe } from 'lucide-react'

export default function PWAPage() {
  const { user } = useAuth()
  const { language } = useLanguage()
  const { t } = useTranslation(language)

  const breadcrumbs = [
    { label: 'Главная', href: '/' },
    { label: 'PWA' }
  ]

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Доступ запрещен
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Войдите в систему для доступа к PWA функциям
          </p>
        </div>
      </div>
    )
  }

  return (
    <UniversalNavigation 
      currentPage="pwa"
      pageTitle="Progressive Web App"
      pageDescription="Установите AI Bank Assistant на свое устройство для лучшего опыта"
    >
      <div className="space-y-8">
          {/* Hero Section */}
          <div className="text-center">
            <div className="mx-auto w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl flex items-center justify-center mb-6">
              <Smartphone className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              📱 Установите приложение
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Превратите AI Bank Assistant в полноценное приложение на вашем устройстве. 
              Быстрый доступ, офлайн режим и push-уведомления.
            </p>
          </div>

          {/* Benefits Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="text-center dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-xl flex items-center justify-center mb-3">
                  <Download className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="dark:text-white">Быстрая установка</CardTitle>
                <CardDescription className="dark:text-gray-300">
                  Установите одним кликом прямо из браузера
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-green-100 dark:bg-green-900 rounded-xl flex items-center justify-center mb-3">
                  <Wifi className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle className="dark:text-white">Офлайн режим</CardTitle>
                <CardDescription className="dark:text-gray-300">
                  Основные функции доступны без интернета
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-xl flex items-center justify-center mb-3">
                  <Zap className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle className="dark:text-white">Быстрая загрузка</CardTitle>
                <CardDescription className="dark:text-gray-300">
                  Мгновенный запуск благодаря кешированию
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-xl flex items-center justify-center mb-3">
                  <Shield className="h-6 w-6 text-orange-600" />
                </div>
                <CardTitle className="dark:text-white">Безопасность</CardTitle>
                <CardDescription className="dark:text-gray-300">
                  Такой же уровень безопасности как в браузере
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-red-100 dark:bg-red-900 rounded-xl flex items-center justify-center mb-3">
                  <Globe className="h-6 w-6 text-red-600" />
                </div>
                <CardTitle className="dark:text-white">Кроссплатформенность</CardTitle>
                <CardDescription className="dark:text-gray-300">
                  Работает на всех устройствах и операционных системах
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-indigo-100 dark:bg-indigo-900 rounded-xl flex items-center justify-center mb-3">
                  <Smartphone className="h-6 w-6 text-indigo-600" />
                </div>
                <CardTitle className="dark:text-white">Нативный опыт</CardTitle>
                <CardDescription className="dark:text-gray-300">
                  Выглядит и работает как обычное приложение
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          {/* PWA Installation Section */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border dark:border-gray-700">
            <PWASimple />
          </div>

          {/* Installation Instructions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="dark:text-white flex items-center">
                  📱 Мобильные устройства
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Android (Chrome)</h4>
                  <ol className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                    <li>1. Откройте сайт в Chrome</li>
                    <li>2. Нажмите на меню (⋮)</li>
                    <li>3. Выберите "Добавить на главный экран"</li>
                    <li>4. Подтвердите установку</li>
                  </ol>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">iOS (Safari)</h4>
                  <ol className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                    <li>1. Откройте сайт в Safari</li>
                    <li>2. Нажмите кнопку "Поделиться" (📤)</li>
                    <li>3. Выберите "На экран «Домой»"</li>
                    <li>4. Подтвердите добавление</li>
                  </ol>
                </div>
              </CardContent>
            </Card>

            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="dark:text-white flex items-center">
                  💻 Компьютеры
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Windows (Edge/Chrome)</h4>
                  <ol className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                    <li>1. Откройте сайт в браузере</li>
                    <li>2. Найдите иконку установки в адресной строке</li>
                    <li>3. Нажмите на неё</li>
                    <li>4. Подтвердите установку</li>
                  </ol>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">macOS (Safari/Chrome)</h4>
                  <ol className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                    <li>1. Откройте сайт в браузере</li>
                    <li>2. В меню выберите "Установить приложение"</li>
                    <li>3. Подтвердите установку</li>
                    <li>4. Приложение появится в Dock</li>
                  </ol>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </UniversalNavigation>
  )
}
