'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { 
  Menu, 
  X, 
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
  TrendingUp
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
        id: 'transactions',
        label: 'Транзакции',
        href: '/transactions',
        description: 'История операций',
        icon: History
      },
      {
        id: 'cards',
        label: 'Карты',
        href: '/cards',
        description: 'Виртуальные карты',
        icon: CreditCard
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
        label: 'Дашборд',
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

export function MobileNavigation() {
  const [isOpen, setIsOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const router = useRouter()
  const { language } = useLanguage()
  const { t } = useTranslation(language)

  const handleGroupClick = (groupId: string) => {
    setOpenGroup(openGroup === groupId ? null : groupId)
  }

  const handleItemClick = (href: string) => {
    router.push(href)
    setIsOpen(false)
    setOpenGroup(null)
  }

  const handleHomeClick = () => {
    router.push('/')
    setIsOpen(false)
  }

  const toggleMenu = () => {
    setIsOpen(!isOpen)
    if (!isOpen) {
      setOpenGroup(null)
    }
  }

  return (
    <div className="sm:hidden">
      {/* Кнопка меню */}
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleMenu}
        className="p-2"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Мобильное меню */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="fixed inset-y-0 right-0 w-80 bg-white dark:bg-gray-800 shadow-xl">
            <div className="flex flex-col h-full">
              {/* Заголовок */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Навигация
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleMenu}
                  className="p-1"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* Содержимое меню */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Кнопка "Главная" */}
                <Button
                  variant="outline"
                  onClick={handleHomeClick}
                  className="w-full justify-start"
                >
                  <BarChart3 className="h-4 w-4 mr-3" />
                  Главная
                </Button>

                {/* Группы навигации */}
                {navigationGroups.map((group) => (
                  <div key={group.id} className="space-y-2">
                    <Button
                      variant="ghost"
                      onClick={() => handleGroupClick(group.id)}
                      className="w-full justify-between"
                    >
                      <div className="flex items-center">
                        <group.icon className="h-4 w-4 mr-3" />
                        <span>{group.label}</span>
                      </div>
                      <ChevronDown 
                        className={`h-4 w-4 transition-transform duration-200 ${
                          openGroup === group.id ? 'rotate-180' : ''
                        }`} 
                      />
                    </Button>

                    {/* Подпункты группы */}
                    {openGroup === group.id && (
                      <div className="ml-6 space-y-1">
                        {group.items.map((item) => {
                          const IconComponent = item.icon
                          return (
                            <Button
                              key={item.id}
                              variant="ghost"
                              size="sm"
                              onClick={() => handleItemClick(item.href)}
                              className="w-full justify-start text-sm"
                            >
                              <IconComponent className="h-4 w-4 mr-3" />
                              <div className="text-left">
                                <div className="font-medium">{item.label}</div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  {item.description}
                                </div>
                              </div>
                            </Button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

