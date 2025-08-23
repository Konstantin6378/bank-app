'use client'

import { useState, useEffect, Suspense } from 'react'
import { UniversalNavigation } from '@/components/layout/universal-navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  CreditCard, 
  Send,
  PiggyBank,
  Bell,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeft,
  Plus,
  Eye,
  EyeOff
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'
import { transactionsAPI, accountsAPI } from '@/lib/api'
import { Transaction, TransactionType } from '@/types'
import { ExpenseChart } from '@/components/dashboard/expense-chart'

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false)
  const { user } = useAuth()
  const router = useRouter()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showBalance, setShowBalance] = useState(true)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)
        const [transactionsData, accountsData] = await Promise.all([
          transactionsAPI.getAll(),
          accountsAPI.getAll()
        ])
        setTransactions(transactionsData)
        setAccounts(accountsData)
      } catch (error) {
        console.error('Error loading dashboard data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    if (user) {
      loadData()
    }
  }, [user])

  // Не рендерим ничего до монтирования компонента
  if (!mounted) {
    return null
  }

  if (!user) {
    router.push('/')
    return null
  }

  // Вычисляем финансовые показатели
  const totalBalance = accounts.reduce((sum, account) => sum + (account.balance || 0), 0)
  const thisMonthTransactions = transactions.filter(t => {
    const transactionDate = new Date(t.createdAt)
    const now = new Date()
    return transactionDate.getMonth() === now.getMonth() && 
           transactionDate.getFullYear() === now.getFullYear()
  })
  
  const monthlyIncome = thisMonthTransactions
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((sum, t) => sum + t.amount, 0)
  
  const monthlyExpenses = thisMonthTransactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((sum, t) => sum + t.amount, 0)

  const recentTransactions = transactions.slice(0, 5)

  return (
    <UniversalNavigation 
      currentPage="overview"
      pageTitle="Финансовый обзор"
      pageDescription="Полная картина ваших финансов в одном месте"
    >
      <div className="space-y-8">
        {/* Кнопка "На главную" для мобильных и планшетов */}
        <div className="md:hidden">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/')}
            className="w-full sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            На главную
          </Button>
        </div>
        
        {/* Финансовые карточки */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Общий баланс */}
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-100">
                Общий баланс
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowBalance(!showBalance)}
                className="text-blue-100 hover:text-white hover:bg-blue-600/20"
              >
                {showBalance ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </Button>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {showBalance ? `₽${totalBalance.toLocaleString()}` : '••••••'}
              </div>
              <p className="text-xs text-blue-100 mt-1">
                На всех счетах
              </p>
            </CardContent>
          </Card>

          {/* Доходы за месяц */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Доходы за месяц</CardTitle>
              <ArrowUpRight className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                +₽{monthlyIncome.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                {thisMonthTransactions.filter(t => t.type === TransactionType.INCOME).length} операций
              </p>
            </CardContent>
          </Card>

          {/* Расходы за месяц */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Расходы за месяц</CardTitle>
              <ArrowDownRight className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                -₽{monthlyExpenses.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                {thisMonthTransactions.filter(t => t.type === TransactionType.EXPENSE).length} операций
              </p>
            </CardContent>
          </Card>

          {/* Экономия за месяц */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Экономия за месяц</CardTitle>
              <PiggyBank className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${
                (monthlyIncome - monthlyExpenses) >= 0 ? 'text-emerald-600' : 'text-red-600'
              }`}>
                {(monthlyIncome - monthlyExpenses) >= 0 ? '+' : ''}₽{(monthlyIncome - monthlyExpenses).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                {((monthlyIncome - monthlyExpenses) / (monthlyIncome || 1) * 100).toFixed(1)}% от доходов
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Быстрые действия */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5" />
              <span>Быстрые действия</span>
            </CardTitle>
            <CardDescription>
              Часто используемые операции
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button 
                onClick={() => router.push('/transfers')} 
                className="flex flex-col items-center space-y-2 h-auto py-4"
              >
                <Send className="h-5 w-5" />
                <span className="text-sm">Перевод</span>
              </Button>
              <Button 
                onClick={() => router.push('/cards')} 
                variant="outline"
                className="flex flex-col items-center space-y-2 h-auto py-4"
              >
                <CreditCard className="h-5 w-5" />
                <span className="text-sm">Новая карта</span>
              </Button>
              <Button 
                onClick={() => router.push('/savings-goals')} 
                variant="outline"
                className="flex flex-col items-center space-y-2 h-auto py-4"
              >
                <PiggyBank className="h-5 w-5" />
                <span className="text-sm">Цель</span>
              </Button>
              <Button 
                onClick={() => router.push('/accounts')} 
                variant="outline"
                className="flex flex-col items-center space-y-2 h-auto py-4"
              >
                <Plus className="h-5 w-5" />
                <span className="text-sm">Счет</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Аналитика расходов */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Аналитика расходов</span>
              </CardTitle>
              <CardDescription>
                Ваши траты по категориям за последний месяц
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Suspense fallback={
                <div className="space-y-4">
                  <div className="h-[300px] bg-muted/20 rounded animate-pulse" />
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-4 bg-muted/40 rounded animate-pulse" />
                    ))}
                  </div>
                </div>
              }>
                {!isLoading && transactions.length > 0 ? (
                  <ExpenseChart transactions={transactions} />
                ) : (
                  <div className="flex items-center justify-center h-48 text-gray-500">
                    {isLoading ? (
                      <div className="flex items-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span>Загрузка аналитики...</span>
                      </div>
                    ) : (
                      <span>Нет данных для отображения</span>
                    )}
                  </div>
                )}
              </Suspense>
            </CardContent>
          </Card>

          {/* Последние транзакции */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>Последние операции</span>
                </CardTitle>
                <CardDescription>
                  Ваши недавние финансовые операции
                </CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => router.push('/transactions')}
              >
                Все операции
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="flex items-center space-x-2 text-gray-500">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                      <span>Загрузка операций...</span>
                    </div>
                  </div>
                ) : recentTransactions.length > 0 ? (
                  recentTransactions.map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-3 rounded-lg border bg-gray-50 dark:bg-gray-800">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-full ${
                          transaction.type === TransactionType.INCOME 
                            ? 'bg-green-100 text-green-600' 
                            : 'bg-red-100 text-red-600'
                        }`}>
                          {transaction.type === TransactionType.INCOME ? 
                            <ArrowUpRight className="h-4 w-4" /> : 
                            <ArrowDownRight className="h-4 w-4" />
                          }
                        </div>
                        <div>
                          <p className="font-medium">{transaction.description}</p>
                          <p className="text-sm text-gray-500">
                            {new Date(transaction.createdAt).toLocaleDateString('ru-RU')}
                          </p>
                        </div>
                      </div>
                      <div className={`font-bold ${
                        transaction.type === TransactionType.INCOME ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === TransactionType.INCOME ? '+' : '-'}₽{transaction.amount.toLocaleString()}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Пока нет операций</p>
                    <p className="text-sm">Совершите первую транзакцию, чтобы увидеть её здесь</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Уведомления и советы */}
        <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20 border-indigo-200 dark:border-indigo-800">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-indigo-700 dark:text-indigo-300">
              <Bell className="h-5 w-5" />
              <span>Финансовые советы</span>
            </CardTitle>
            <CardDescription className="text-indigo-600 dark:text-indigo-400">
              Персональные рекомендации для улучшения ваших финансов
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start space-x-3">
              <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                Совет
              </Badge>
              <p className="text-sm text-indigo-700 dark:text-indigo-300">
                Ваши расходы в этом месяце на {((monthlyExpenses / (monthlyIncome || 1)) * 100).toFixed(0)}% меньше доходов. Отличная работа!
              </p>
            </div>
            <div className="flex items-start space-x-3">
              <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300">
                Цель
              </Badge>
              <p className="text-sm text-indigo-700 dark:text-indigo-300">
                Рассмотрите возможность создания цели накопления на {Math.round((monthlyIncome - monthlyExpenses) * 6)} рублей за полгода.
              </p>
            </div>
            <div className="flex justify-end">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => router.push('/ai-assistant')}
                className="border-indigo-300 text-indigo-700 hover:bg-indigo-50 dark:border-indigo-600 dark:text-indigo-300 dark:hover:bg-indigo-950/20"
              >
                Больше советов в AI Assistant
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </UniversalNavigation>
  )
}
