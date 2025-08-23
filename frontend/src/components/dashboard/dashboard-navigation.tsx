'use client'

import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  BarChart3, 
  CreditCard, 
  PiggyBank, 
  Brain, 
  Tags, 
  Bell, 
  Wallet,
  TrendingUp,
  History,
  Smartphone
} from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/locales'

const navigationItems = [
  {
    id: 'overview',
    title: 'Обзор',
    description: 'Главная панель с ключевой финансовой информацией',
    icon: BarChart3,
    href: '/dashboard',
    color: 'from-blue-500 to-blue-600'
  },
  {
    id: 'accounts',
    title: 'Счета',
    description: 'Управляйте банковскими счетами и переводами',
    icon: Wallet,
    href: '/accounts',
    color: 'from-green-500 to-green-600'
  },
  {
    id: 'transactions',
    title: 'Транзакции',
    description: 'Просматривайте и анализируйте историю операций',
    icon: History,
    href: '/transactions',
    color: 'from-purple-500 to-purple-600'
  },
  {
    id: 'cards',
    title: 'Карты',
    description: 'Создавайте и управляйте виртуальными картами',
    icon: CreditCard,
    href: '/cards',
    color: 'from-orange-500 to-orange-600'
  },
  {
    id: 'savings-goals',
    title: 'Цели накопления',
    description: 'Ставьте финансовые цели и отслеживайте прогресс',
    icon: PiggyBank,
    href: '/savings-goals',
    color: 'from-emerald-500 to-emerald-600'
  },
  {
    id: 'ai-assistant',
    title: 'AI Ассистент',
    description: 'Получайте финансовые советы и аналитику',
    icon: Brain,
    href: '/ai-assistant',
    color: 'from-indigo-500 to-indigo-600'
  },
  {
    id: 'categories',
    title: 'Категории',
    description: 'Управляйте категориями для анализа расходов',
    icon: Tags,
    href: '/categories',
    color: 'from-pink-500 to-pink-600'
  },
  {
    id: 'notifications',
    title: 'Уведомления',
    description: 'Настройте уведомления и просматривайте историю',
    icon: Bell,
    href: '/notifications',
    color: 'from-red-500 to-red-600'
  },
  {
    id: 'pwa',
    title: 'PWA',
    description: 'Установите приложение на устройство для быстрого доступа',
    icon: Smartphone,
    href: '/pwa',
    color: 'from-cyan-500 to-cyan-600'
  }
]

export function DashboardNavigation() {
  const router = useRouter()
  const { language } = useLanguage()
  const { t } = useTranslation(language)

  const handleNavigation = (href: string) => {
    router.push(href)
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {t('nav.quickAccess')}
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          {t('nav.quickAccessDescription')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {navigationItems.map((item) => {
          const IconComponent = item.icon
          return (
            <Card 
              key={item.id} 
              className="group cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 border-0 shadow-md hover:shadow-xl"
              onClick={() => handleNavigation(item.href)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg bg-gradient-to-r ${item.color} text-white`}>
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {item.title}
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-800 dark:group-hover:text-gray-200 transition-colors">
                  {item.description}
                </CardDescription>
                <div className="mt-3 flex items-center text-xs text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Нажмите для перехода</span>
                  <TrendingUp className="h-3 w-3 ml-1" />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
