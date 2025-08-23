'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ChevronLeft, Home, ChevronRight } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/locales'
import { InstallPrompt } from '../pwa/install-prompt'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface PageNavigationProps {
  title: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
}

export function PageNavigation({ 
  title, 
  description, 
  breadcrumbs = []
}: PageNavigationProps) {
  const router = useRouter()
  const { language } = useLanguage()
  const { t } = useTranslation(language)

  const handleHome = () => {
    router.push('/')
  }

  return (
    <div className="mb-8">
      {/* Breadcrumbs */}
      {breadcrumbs.length > 0 && (
        <nav className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400 mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleHome}
            className="h-6 px-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <Home className="h-4 w-4 mr-1" />
            {t('navigation.home')}
          </Button>
          
          {breadcrumbs.map((item, index) => (
            <div key={index} className="flex items-center space-x-2">
              <ChevronRight className="h-4 w-4" />
              {item.href ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push(item.href!)}
                  className="h-6 px-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  {item.label}
                </Button>
              ) : (
                <span className="text-gray-700 dark:text-gray-300">{item.label}</span>
              )}
            </div>
          ))}
        </nav>
      )}

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {title}
        </h1>
        {description && (
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            {description}
          </p>
        )}
      </div>
      
      {/* PWA Install Prompt */}
      <InstallPrompt />
    </div>
  )
}
