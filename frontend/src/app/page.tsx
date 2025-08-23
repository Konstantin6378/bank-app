'use client'

import { useState, useEffect, Suspense, lazy } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Shield, CreditCard, TrendingUp } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/locales'
import { Header } from '@/components/layout/header'
// import { PWADownloadIcons } from '@/components/pwa/pwa-download-icons' // Временно отключено

// Ленивая загрузка тяжелых компонентов
const AuthForm = lazy(() => import('@/components/auth/auth-form').then(mod => ({ default: mod.AuthForm })))
const Dashboard = lazy(() => import('@/components/dashboard/dashboard').then(mod => ({ default: mod.Dashboard })))

// Компонент загрузки
function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      <span className="ml-3 text-gray-600 dark:text-gray-300">Загрузка...</span>
    </div>
  )
}

export default function HomePage() {
  const router = useRouter()
  const [showAuth, setShowAuth] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const { user, isLoading } = useAuth()
  const { language } = useLanguage()
  const { t } = useTranslation(language)

  // Функции для открытия модального окна
  const handleLoginClick = () => {
    setAuthMode('login')
    setShowAuth(true)
  }

  const handleRegisterClick = () => {
    setAuthMode('register')
    setShowAuth(true)
  }

  // Обработка нажатия Escape для закрытия модального окна
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showAuth) {
        setShowAuth(false)
      }
    }

    if (showAuth) {
      document.addEventListener('keydown', handleEscape)
      // Блокируем прокрутку body когда модальное окно открыто
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [showAuth])

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">{t('common.loading')}</p>
        </div>
      </div>
    )
  }

  // Show dashboard if user is authenticated
  if (user) {
    return (
      <Suspense fallback={<LoadingSpinner />}>
        <Dashboard />
      </Suspense>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <Header 
        onLoginClick={handleLoginClick}
        onRegisterClick={handleRegisterClick}
        isAuthenticated={false}
      />

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-8 sm:py-16">
        <div className="text-center mb-8 sm:mb-16">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6 px-2">
            {t('home.hero.title')}{' '}
            <span className="text-blue-600">{t('home.hero.titleHighlight')}</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-6 sm:mb-8 max-w-3xl mx-auto px-4">
            {t('home.hero.subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 px-4">
            <Button size="lg" onClick={handleRegisterClick} className="w-full sm:w-auto">
              {t('home.hero.openAccount')}
            </Button>
            <Button size="lg" variant="outline" onClick={handleLoginClick} className="w-full sm:w-auto">
              Уже есть аккаунт? Войти
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-8 sm:mb-16 px-2">
          <Card className="text-center dark:bg-gray-800 dark:border-gray-700">
            <CardHeader className="p-4 sm:p-6">
              <div className="mx-auto w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
              </div>
              <CardTitle className="dark:text-white text-base sm:text-lg">{t('home.features.secure.title')}</CardTitle>
              <CardDescription className="dark:text-gray-300 text-sm sm:text-base">
                {t('home.features.secure.description')}
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center dark:bg-gray-800 dark:border-gray-700">
            <CardHeader className="p-4 sm:p-6">
              <div className="mx-auto w-10 h-10 sm:w-12 sm:h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                <CreditCard className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
              </div>
              <CardTitle className="dark:text-white text-base sm:text-lg">{t('home.features.virtualCards.title')}</CardTitle>
              <CardDescription className="dark:text-gray-300 text-sm sm:text-base">
                {t('home.features.virtualCards.description')}
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center dark:bg-gray-800 dark:border-gray-700 sm:col-span-2 lg:col-span-1">
            <CardHeader className="p-4 sm:p-6">
              <div className="mx-auto w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
              </div>
              <CardTitle className="dark:text-white text-base sm:text-lg">{t('home.features.analytics.title')}</CardTitle>
              <CardDescription className="dark:text-gray-300 text-sm sm:text-base">
                {t('home.features.analytics.description')}
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* RoadMap Section */}
        <div className="mb-8 sm:mb-16 px-2">
          <Card className="text-center bg-gradient-to-r from-purple-600 to-pink-600 text-white border-0 shadow-xl">
            <CardContent className="py-8 sm:py-12 px-4 sm:px-6">
              <div className="mb-4">
                <span className="text-4xl">🚀</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">
                RoadMap развития
              </h2>
              <p className="text-purple-100 mb-4 sm:mb-6 text-sm sm:text-base max-w-2xl mx-auto">
                Узнайте, какие новые функции и возможности мы планируем добавить в ближайшее время. 
                От PWA приложения до мобильных версий - мы работаем над будущим банкинга!
              </p>
              <Button 
                size="lg" 
                variant="secondary" 
                                  onClick={() => router.push('/roadmap')}
                className="w-full sm:w-auto bg-white text-purple-600 hover:bg-purple-50"
              >
                Посмотреть RoadMap →
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* PWA Download Icons Section - Временно отключено */}
        {/* <div className="mb-8 sm:mb-16 px-2">
          <PWADownloadIcons />
        </div> */}

        {/* CTA Section */}
        <Card className="text-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white mx-2">
          <CardContent className="py-8 sm:py-12 px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">{t('home.cta.title')}</h2>
            <p className="text-blue-100 mb-4 sm:mb-6 text-sm sm:text-base">
              {t('home.cta.subtitle')}
            </p>
            <Button size="lg" variant="secondary" onClick={handleRegisterClick} className="w-full sm:w-auto">
              {t('home.cta.button')}
            </Button>
          </CardContent>
        </Card>
      </main>

      {/* Auth Modal */}
      {showAuth && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start justify-center p-2 sm:p-4 z-50 overflow-y-auto animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowAuth(false)
            }
          }}
        >
          <div className="w-full max-w-md mx-2 my-8 animate-in slide-in-from-bottom-4 duration-200">
            <Suspense fallback={<LoadingSpinner />}>
              <AuthForm 
                onClose={() => setShowAuth(false)} 
                initialMode={authMode}
              />
            </Suspense>
          </div>
        </div>
      )}
    </div>
  )
}
