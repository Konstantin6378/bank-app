'use client'

import { useState, useEffect, Suspense, lazy } from 'react'
import { Card, CardContent } from '@/components/ui/card'

import { 
  CreditCard, 
  TrendingUp,
  DollarSign,
  Calendar
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'


import { transactionsAPI, accountsAPI } from '@/lib/api'
import { Transaction, Account } from '@/types'
import { UniversalNavigation } from '@/components/layout/universal-navigation'

// Ленивая загрузка тяжелого компонента с графиками
const ExpenseChart = lazy(() => import('./expense-chart').then(mod => ({ default: mod.ExpenseChart })))

// Компонент загрузки для графиков
function ChartLoadingSpinner() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">Загрузка графиков...</span>
    </div>
  )
}

export function Dashboard() {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [accounts, setAccounts] = useState<Account[]>([])
  const [totalBalance, setTotalBalance] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)
        
        // Загружаем данные параллельно
        const [transactionsData, totalBalanceData] = await Promise.all([
          transactionsAPI.getAll(),
          accountsAPI.getTotalBalance()
        ])
        
        setTransactions(transactionsData)
        setTotalBalance(totalBalanceData.totalBalance)
        setAccounts(totalBalanceData.accounts)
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



  if (!user) return null

  return (
    <UniversalNavigation currentPage="overview" showNavigation={true}>
      {/* Общий баланс и статистика */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600 dark:text-green-400">Общий баланс</p>
                <p className="text-lg font-bold text-green-700 dark:text-green-300">
                  ${totalBalance.toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-blue-600 dark:text-blue-400">Активных счетов</p>
                <p className="text-lg font-bold text-blue-700 dark:text-blue-300">
                  {accounts.filter(acc => acc.isActive).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-purple-600 dark:text-purple-400">Операций</p>
                <p className="text-lg font-bold text-purple-700 dark:text-purple-300">
                  {transactions.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-orange-600 dark:text-orange-400">Сегодня</p>
                <p className="text-lg font-bold text-orange-700 dark:text-orange-300">
                  {new Date().toLocaleDateString('ru-RU', { 
                    day: 'numeric', 
                    month: 'short' 
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Analytics */}
      {!isLoading && transactions.length > 0 && (
        <Suspense fallback={<ChartLoadingSpinner />}>
          <ExpenseChart transactions={transactions} />
        </Suspense>
      )}
    </UniversalNavigation>
  )
}
