'use client'

import { useState } from 'react'
import { AuthForm } from '@/components/auth/auth-form'
import { Dashboard } from '@/components/dashboard/dashboard'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Shield, CreditCard, TrendingUp } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/locales'
import { Header } from '@/components/layout/header'

export default function HomePage() {
  const [showAuth, setShowAuth] = useState(false)
  const { user, isLoading } = useAuth()
  const { language } = useLanguage()
  const { t } = useTranslation(language)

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
    return <Dashboard />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <Header 
        onAuthClick={() => setShowAuth(true)}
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
            <Button size="lg" onClick={() => setShowAuth(true)} className="w-full sm:w-auto">
              {t('home.hero.openAccount')}
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto">
              {t('home.hero.learnMore')}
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

        {/* CTA Section */}
        <Card className="text-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white mx-2">
          <CardContent className="py-8 sm:py-12 px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">{t('home.cta.title')}</h2>
            <p className="text-blue-100 mb-4 sm:mb-6 text-sm sm:text-base">
              {t('home.cta.subtitle')}
            </p>
            <Button size="lg" variant="secondary" onClick={() => setShowAuth(true)} className="w-full sm:w-auto">
              {t('home.cta.button')}
            </Button>
          </CardContent>
        </Card>
      </main>

      {/* Auth Modal */}
      {showAuth && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-50">
          <div className="w-full max-w-md mx-2">
            <AuthForm onClose={() => setShowAuth(false)} />
          </div>
        </div>
      )}
    </div>
  )
}
