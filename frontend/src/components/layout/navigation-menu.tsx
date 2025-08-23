'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { 
  ChevronDown, 
  Wallet, 
  CreditCard, 
  PiggyBank, 
  Brain, 
  Tags, 
  Bell, 
  User, 
  BarChart3,
  History,
  TrendingUp,
  Settings
} from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/locales'

interface NavigationGroup {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  items: NavigationItem[]
}

interface NavigationItem {
  id: string
  label: string
  href: string
  description: string
  icon: React.ComponentType<{ className?: string }>
}

const navigationGroups: NavigationGroup[] = [
  {
    id: 'finance',
    label: 'Финансы',
    icon: Wallet,
    items: [
      {
        id: 'accounts',
        label: 'Счета',
        href: '/accounts',
        description: 'Управление банковскими счетами',
        icon: Wallet
      },
      {
        id: 'cards',
        label: 'Карты',
        href: '/cards',
        description: 'Виртуальные карты',
        icon: CreditCard
      },
      {
        id: 'transactions',
        label: 'Транзакции',
        href: '/transactions',
        description: 'История операций',
        icon: History
      },
      {
        id: 'transfers',
        label: 'Переводы',
        href: '/transfers',
        description: 'Переводы между пользователями',
        icon: TrendingUp
      }
    ]
  },
  {
    id: 'planning',
    label: 'Планирование',
    icon: TrendingUp,
    items: [
      {
        id: 'savings-goals',
        label: 'Цели накопления',
        href: '/savings-goals',
        description: 'Финансовые цели',
        icon: PiggyBank
      },
      {
        id: 'categories',
        label: 'Категории',
        href: '/categories',
        description: 'Управление категориями',
        icon: Tags
      }
    ]
  },
  {
    id: 'intelligence',
    label: 'AI & Аналитика',
    icon: Brain,
    items: [
      {
        id: 'ai-assistant',
        label: 'AI Ассистент',
        href: '/ai-assistant',
        description: 'Финансовые советы',
        icon: Brain
      },
      {
        id: 'dashboard',
        label: 'Обзор',
        href: '/dashboard',
        description: 'Обзор финансов',
        icon: BarChart3
      }
    ]
  },
  {
    id: 'personal',
    label: 'Личное',
    icon: User,
    items: [
      {
        id: 'profile',
        label: 'Профиль',
        href: '/profile',
        description: 'Личные данные',
        icon: User
      },
      {
        id: 'notifications',
        label: 'Уведомления',
        href: '/notifications',
        description: 'Настройки уведомлений',
        icon: Bell
      }
    ]
  }
]

export function NavigationMenu() {
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const router = useRouter()
  const pathname = usePathname()
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenGroup(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleGroupClick = (groupId: string) => {
    setOpenGroup(openGroup === groupId ? null : groupId)
  }

  const handleItemClick = (href: string) => {
    router.push(href)
    setOpenGroup(null)
  }

  const handleHomeClick = () => {
    router.push('/')
  }

  const isCurrentPage = (href: string) => {
    return pathname === href
  }

  const isCurrentGroup = (group: NavigationGroup) => {
    return group.items.some(item => isCurrentPage(item.href))
  }

  return (
    <nav ref={menuRef} className="flex items-center space-x-1">
      {/* Кнопка "Главная" - показываем только на больших экранах */}
      <Button
        variant={pathname === '/' ? "default" : "ghost"}
        size="sm"
        onClick={handleHomeClick}
        className="hidden lg:flex items-center space-x-2 px-3 py-2"
      >
        <BarChart3 className="h-4 w-4" />
        <span className="text-sm xl:text-base">Главная</span>
      </Button>



      {/* Группы навигации - адаптированы для планшетов */}
      {navigationGroups.map((group) => (
        <div key={group.id} className="relative">
          <Button
            variant={isCurrentGroup(group) ? "default" : "ghost"}
            size="sm"
            onClick={() => handleGroupClick(group.id)}
            className="hidden md:flex items-center space-x-1 lg:space-x-2 px-2 lg:px-3 py-2"
          >
            <group.icon className="h-4 w-4" />
            <span className="hidden lg:inline text-sm xl:text-base">{group.label}</span>
            <ChevronDown 
              className={`h-3 w-3 transition-transform duration-200 ${
                openGroup === group.id ? 'rotate-180' : ''
              }`} 
            />
          </Button>

          {/* Выпадающее меню - адаптировано для планшетов */}
          {openGroup === group.id && (
            <div className="absolute top-full left-0 mt-1 w-56 lg:w-64 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
              <div className="p-2 space-y-1">
                {group.items.map((item) => {
                  const IconComponent = item.icon
                  const isActive = isCurrentPage(item.href)
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleItemClick(item.href)}
                      className={`w-full flex items-start space-x-3 p-3 text-left rounded-md transition-colors ${
                        isActive 
                          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' 
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      <div className="flex-shrink-0">
                        <IconComponent className={`h-5 w-5 ${
                          isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm lg:text-sm xl:text-base font-medium ${
                          isActive ? 'text-blue-700 dark:text-blue-300' : 'text-gray-900 dark:text-white'
                        }`}>
                          {item.label}
                        </div>
                        <div className={`text-xs lg:text-xs xl:text-sm mt-1 ${
                          isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
                        }`}>
                          {item.description}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      ))}
    </nav>
  )
}
