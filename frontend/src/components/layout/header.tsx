'use client'

import React from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Banknote, User, ArrowLeft, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'

import { NavigationMenu } from './navigation-menu'
import { NotificationsPanel } from '@/components/notifications/notifications-panel'

interface HeaderProps {
  user?: any
  onAuthClick?: () => void
  onLoginClick?: () => void
  onRegisterClick?: () => void
  isAuthenticated?: boolean
}

export function Header({ user, onAuthClick, onLoginClick, onRegisterClick, isAuthenticated }: HeaderProps) {
  const router = useRouter()
  const pathname = usePathname()

  const handleLogoClick = () => {
    if (isAuthenticated) {
      router.push('/dashboard')
    } else {
      router.push('/')
    }
  }

  const handleBackClick = () => {
    router.push('/')
  }

  // Определяем, находимся ли мы на главной странице
  const isMainPage = pathname === '/' || pathname === '/dashboard'
  const isAuthPage = pathname === '/login' || pathname === '/register'

  return (
    <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
        <div className="flex justify-between items-center">
          {/* Логотип и название */}
          <div 
            className="flex items-center space-x-2 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={handleLogoClick}
          >
            <Banknote className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
              Bank App
            </h1>
          </div>
          
          <div className="flex items-center space-x-1 sm:space-x-2">
            
            {isAuthenticated ? (
              <>
                {/* Десктопная навигация - адаптирована для планшетов */}
                <div className="hidden md:flex items-center space-x-1 lg:space-x-4">
                  <NavigationMenu />
                </div>
                
                {/* Мобильная навигация - временно отключена */}
                {/* <MobileNavigation /> */}
                
                {/* Мобильные элементы: уведомления + профиль */}
                <div className="flex items-center space-x-2 md:hidden">
                  {/* Панель уведомлений */}
                  <NotificationsPanel />
                  
                  {/* Кнопка профиля */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push('/profile')}
                    className="text-sm text-gray-600 hover:text-blue-600"
                  >
                    <User className="h-4 w-4" />
                  </Button>
                </div>
                
                {/* Планшеты: только уведомления */}
                <div className="hidden md:flex lg:hidden items-center space-x-2">
                  {/* Панель уведомлений */}
                  <NotificationsPanel />
                </div>
                
                {/* Десктопные элементы: уведомления */}
                <div className="hidden lg:flex items-center space-x-2">
                  {/* Панель уведомлений */}
                  <NotificationsPanel />
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => router.push('/roadmap')}
                  className="text-sm text-gray-600 hover:text-blue-600"
                >
                  🚀 RoadMap
                </Button>
                <Button 
                  onClick={onLoginClick || onAuthClick} 
                  variant="outline" 
                  size="sm" 
                  className="text-sm"
                >
                  Вход
                </Button>
                <Button 
                  onClick={onRegisterClick || onAuthClick} 
                  variant="default" 
                  size="sm" 
                  className="text-sm"
                >
                  Регистрация
                </Button>
              </div>
            )}
          </div>
        </div>
        
        {/* Кнопка "Назад" - показываем на мобильных и планшетах для внутренних страниц */}
        {isAuthenticated && !isMainPage && (
          <div className="md:hidden mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-start">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleBackClick}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                На главную
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}