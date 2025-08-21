'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  BarChart3, 
  CreditCard, 
  PiggyBank, 
  Brain, 
  Tags, 
  Bell, 
  User, 
  Wallet,
  ArrowLeft
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/locales'
import { useRouter } from 'next/navigation'
import { DashboardNavigation } from './dashboard-navigation'
import { ExpenseChart } from './expense-chart'
import { TransactionHistory } from './transaction-history'
import { transactionsAPI } from '@/lib/api'
import { Transaction } from '@/types'

export function Dashboard() {
  const { user } = useAuth()
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const router = useRouter()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const data = await transactionsAPI.getAll()
        setTransactions(data)
      } catch (error) {
        console.error('Error loading transactions:', error)
      } finally {
        setIsLoading(false)
      }
    }

    if (user) {
      loadTransactions()
    }
  }, [user])

  const handleBackToHome = () => {
    router.push('/')
  }

  if (!user) return null

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {t('nav.dashboard')}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Добро пожаловать в личный кабинет, {user.firstName || user.email}!
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => router.push('/accounts')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.sendMoney')}</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Переводы</div>
            <p className="text-xs text-muted-foreground">
              {t('dashboard.sendMoneyDescription')}
            </p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => router.push('/cards')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.virtualCard')}</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Карты</div>
            <p className="text-xs text-muted-foreground">
              {t('dashboard.virtualCardDescription')}
            </p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => router.push('/ai-assistant')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('nav.aiAssistant')}</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">AI Помощник</div>
            <p className="text-xs text-muted-foreground">
              {t('nav.aiAssistantDescription')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Grid */}
      <DashboardNavigation />

      {/* Charts and Analytics */}
      {!isLoading && transactions.length > 0 && (
        <ExpenseChart transactions={transactions} />
      )}

      {/* Recent Transactions */}
      {!isLoading && (
        <TransactionHistory transactions={transactions.slice(0, 10)} />
      )}
    </div>
  )
}
