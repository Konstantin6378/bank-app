'use client'

import React from 'react'
import { Banknote, User, Settings, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { LanguageToggle } from '@/components/ui/language-toggle'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/locales'
import { NavigationMenu } from './navigation-menu'
import { MobileNavigation } from './mobile-navigation'

interface HeaderProps {
  user?: any
  onLogout?: () => void
  onAuthClick?: () => void
  isAuthenticated?: boolean
}

export function Header({ user, onLogout, onAuthClick, isAuthenticated }: HeaderProps) {
  const { language } = useLanguage()
  const { t } = useTranslation(language)

  const handleProfileClick = () => {
    window.location.href = '/profile'
  }

  return (
    <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Banknote className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
              Bank App
            </h1>
          </div>
          
          <div className="flex items-center space-x-1 sm:space-x-2">
            <ThemeToggle />
            <LanguageToggle />
            
            {isAuthenticated ? (
              <>
                <div className="hidden sm:flex items-center space-x-2 lg:space-x-4">
                  <div className="hidden lg:flex items-center space-x-2">
                    <User className="h-5 w-5 text-gray-500" />
                    <span className="text-gray-700 dark:text-gray-300 text-sm">
                      {user?.firstName || user?.email}
                    </span>
                  </div>
                  
                  {/* Новое навигационное меню */}
                  <NavigationMenu />
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleProfileClick}
                    className="hidden md:flex"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    <span className="hidden lg:inline">{t('nav.profile')}</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={onLogout}
                  >
                    {t('nav.logout')}
                  </Button>
                </div>
                
                {/* Мобильная навигация */}
                <MobileNavigation />
                
                <div className="sm:hidden">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={onLogout}
                  >
                    <User className="h-4 w-4" />
                  </Button>
                </div>
              </>
            ) : (
              <Button onClick={onAuthClick} variant="default" size="sm" className="text-sm">
                {t('home.header.getStarted')}
              </Button>
            )}
          </div>
        </div>
        
        {isAuthenticated && (
          <div className="sm:hidden mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {user?.firstName || user?.email}
                </span>
              </div>
              <div className="flex space-x-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => window.location.href = '/accounts'}
                  className="text-xs"
                >
                  <Banknote className="h-3 w-3 mr-1" />
                  Счета
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleProfileClick}
                  className="text-xs"
                >
                  <Settings className="h-3 w-3 mr-1" />
                  {t('nav.profile')}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}