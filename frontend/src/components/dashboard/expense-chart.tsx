'use client'

import { useState, useMemo, useCallback } from 'react'
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Transaction } from '@/types'
import { format, subDays, startOfDay, endOfDay, subMonths, startOfMonth, endOfMonth } from 'date-fns'
import { useTranslation } from '@/locales'
import { useLanguage } from '@/hooks/useLanguage'
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Filter, 
  RefreshCw, 
  Eye, 
  EyeOff,
  BarChart3,
  PieChart as PieChartIcon,
  LineChart as LineChartIcon,
  AreaChart as AreaChartIcon,
  DollarSign
} from 'lucide-react'

interface ExpenseChartProps {
  transactions: Transaction[]
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FF6B6B', '#4ECDC4']

type ChartType = 'line' | 'bar' | 'area'
type TimeRange = '7days' | '30days' | '3months' | '6months'

export function ExpenseChart({ transactions }: ExpenseChartProps) {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  
  // State for interactivity
  const [chartType, setChartType] = useState<ChartType>('line')
  const [timeRange, setTimeRange] = useState<TimeRange>('7days')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [showTrends, setShowTrends] = useState(true)
  const [isLoading, setIsLoading] = useState(false)

  // Memoized data preparation
  const chartData = useMemo(() => {
    let days: number
    let startDate: Date
    
    switch (timeRange) {
      case '7days':
        days = 7
        startDate = subDays(new Date(), 6)
        break
      case '30days':
        days = 30
        startDate = subDays(new Date(), 29)
        break
      case '3months':
        days = 90
        startDate = subMonths(new Date(), 3)
        break
      case '6months':
        days = 180
        startDate = subMonths(new Date(), 6)
        break
      default:
        days = 7
        startDate = subDays(new Date(), 6)
    }

    return Array.from({ length: days }, (_, i) => {
      const date = new Date(startDate)
      date.setDate(startDate.getDate() + i)
      
      const dayTransactions = transactions.filter(transaction => {
        const transactionDate = new Date(transaction.createdAt)
        return transactionDate >= startOfDay(date) && 
               transactionDate <= endOfDay(date) && 
               (selectedCategory === 'all' || transaction.category?.name === selectedCategory)
      })
      
      // Новая логика: приход на счет = доход, списание = расход
      const incomeTransactions = dayTransactions.filter(t => 
        t.type === 'INCOME' || 
        (t.type === 'TRANSFER' && t.receiverAccountId) // Получение перевода
      )
      const expenseTransactions = dayTransactions.filter(t => 
        t.type === 'EXPENSE' || 
        (t.type === 'TRANSFER' && t.senderAccountId) // Отправка перевода
      )
      
      const totalIncome = incomeTransactions.reduce((sum, t) => sum + Number(t.amount), 0)
      const totalExpense = expenseTransactions.reduce((sum, t) => sum + Number(t.amount), 0)
      
      return {
        date: format(date, timeRange === '7days' ? 'MMM dd' : 'MMM dd'),
        income: totalIncome,
        expense: totalExpense,
        net: totalIncome - totalExpense,
        fullDate: format(date, 'yyyy-MM-dd'),
        transactions: dayTransactions.length
      }
    })
  }, [transactions, timeRange, selectedCategory])

  // Category data with filtering - обновленная логика
  const categoryData = useMemo(() => {
    const data: { [key: string]: { income: number; expense: number } } = {}
    
    transactions.forEach(transaction => {
      const category = transaction.category?.name || 'OTHER'
      
      if (!data[category]) {
        data[category] = { income: 0, expense: 0 }
      }
      
      // Новая логика: приход на счет = доход, списание = расход
      if (transaction.type === 'INCOME' || 
          (transaction.type === 'TRANSFER' && transaction.receiverAccountId)) {
        data[category].income += Number(transaction.amount)
      } else if (transaction.type === 'EXPENSE' || 
                 (transaction.type === 'TRANSFER' && transaction.senderAccountId)) {
        data[category].expense += Number(transaction.amount)
      }
    })

    return Object.entries(data)
      .map(([category, amounts]) => ({
        name: t(`transaction.categories.${category.toLowerCase()}`),
        income: amounts.income,
        expense: amounts.expense,
        net: amounts.income - amounts.expense,
        category,
        percentage: amounts.expense > 0 ? 
          (amounts.expense / Object.values(data).reduce((sum, a) => sum + a.expense, 0)) * 100 : 0
      }))
      .sort((a, b) => b.expense - a.expense)
  }, [transactions, t])

  // Trend analysis - обновленная логика
  const trends = useMemo(() => {
    if (chartData.length < 2) return null
    
    const recentIncome = chartData.slice(-7).reduce((sum, d) => sum + d.income, 0)
    const recentExpense = chartData.slice(-7).reduce((sum, d) => sum + d.expense, 0)
    const previousIncome = chartData.slice(-14, -7).reduce((sum, d) => sum + d.income, 0)
    const previousExpense = chartData.slice(-14, -7).reduce((sum, d) => sum + d.expense, 0)
    
    if (previousExpense === 0) return null
    
    const incomeChange = previousIncome > 0 ? ((recentIncome - previousIncome) / previousIncome) * 100 : 0
    const expenseChange = ((recentExpense - previousExpense) / previousExpense) * 100
    
    return {
      incomeChange,
      expenseChange,
      incomeTrend: incomeChange > 0 ? 'up' : 'down',
      expenseTrend: expenseChange > 0 ? 'up' : 'down',
      isSignificant: Math.abs(expenseChange) > 10 || Math.abs(incomeChange) > 10
    }
  }, [chartData])

  // Summary calculations - обновленная логика
  const summary = useMemo(() => {
    const totalIncome = chartData.reduce((sum, d) => sum + d.income, 0)
    const totalExpense = chartData.reduce((sum, d) => sum + d.expense, 0)
    const netAmount = totalIncome - totalExpense
    const avgDailyIncome = totalIncome / chartData.length
    const avgDailyExpense = totalExpense / chartData.length
    const totalTransactions = chartData.reduce((sum, d) => sum + d.transactions, 0)
    
    return { 
      totalIncome, 
      totalExpense, 
      netAmount, 
      avgDailyIncome, 
      avgDailyExpense, 
      totalTransactions 
    }
  }, [chartData])

  // Handle refresh with loading state
  const handleRefresh = useCallback(async () => {
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsLoading(false)
  }, [])

  // Custom tooltip for better UX
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 dark:text-white">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p 
              key={index} 
              className={`${
                entry.dataKey === 'income' 
                  ? 'text-green-600 dark:text-green-400' 
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {entry.dataKey === 'income' ? 'Доходы' : 'Расходы'}: ${entry.value.toFixed(2)}
            </p>
          ))}
          {payload[0]?.payload?.transactions && (
            <p className="text-gray-600 dark:text-gray-400">
              Транзакций: {payload[0].payload.transactions}
            </p>
          )}
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Interactive Controls */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-lg">Анализ расходов</CardTitle>
              <CardDescription>
                Интерактивные графики и аналитика ваших финансов
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isLoading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Обновить
              </Button>
              <Button
                variant={showTrends ? "default" : "outline"}
                size="sm"
                onClick={() => setShowTrends(!showTrends)}
              >
                {showTrends ? <Eye className="h-4 w-4 mr-2" /> : <EyeOff className="h-4 w-4 mr-2" />}
                Тренды
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                Тип графика
              </label>
              <Select value={chartType} onValueChange={(value: ChartType) => setChartType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="line">Линейный</SelectItem>
                  <SelectItem value="bar">Столбчатый</SelectItem>
                  <SelectItem value="area">Площадной</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                Период
              </label>
              <Select value={timeRange} onValueChange={(value: TimeRange) => setTimeRange(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7days">7 дней</SelectItem>
                  <SelectItem value="30days">30 дней</SelectItem>
                  <SelectItem value="3months">3 месяца</SelectItem>
                  <SelectItem value="6months">6 месяцев</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                Категория
              </label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все категории</SelectItem>
                  {categoryData.map((cat) => (
                    <SelectItem key={cat.category} value={cat.category}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Summary Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Общие доходы</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">${summary.totalIncome.toFixed(2)}</div>
            {trends && (
              <div className="flex items-center gap-2 mt-2">
                {trends.incomeTrend === 'up' ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
                <span className={`text-sm ${trends.incomeTrend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                  {trends.incomeChange > 0 ? '+' : ''}{trends.incomeChange.toFixed(1)}%
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Общие расходы</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">${summary.totalExpense.toFixed(2)}</div>
            {trends && (
              <div className="flex items-center gap-2 mt-2">
                {trends.expenseTrend === 'up' ? (
                  <TrendingUp className="h-4 w-4 text-red-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-green-500" />
                )}
                <span className={`text-sm ${trends.expenseTrend === 'up' ? 'text-red-500' : 'text-green-500'}`}>
                  {trends.expenseChange > 0 ? '+' : ''}{trends.expenseChange.toFixed(1)}%
                </span>
                {trends.isSignificant && (
                  <Badge variant={trends.expenseTrend === 'up' ? 'destructive' : 'default'} className="text-xs">
                    {trends.expenseTrend === 'up' ? 'Рост' : 'Снижение'}
                  </Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Чистый баланс</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${summary.netAmount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {summary.netAmount >= 0 ? '+' : ''}${summary.netAmount.toFixed(2)}
            </div>
            <p className="text-xs text-gray-500 mt-1">доходы - расходы</p>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Средние расходы</CardTitle>
            <BarChart3 className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${summary.avgDailyExpense.toFixed(2)}</div>
            <p className="text-xs text-gray-500 mt-1">в день</p>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Транзакции</CardTitle>
            <Filter className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalTransactions}</div>
            <p className="text-xs text-gray-500 mt-1">за период</p>
          </CardContent>
        </Card>
      </div>

      {/* Interactive Charts */}
      <div className="space-y-6">
        {/* Dynamic Chart */}
        <Card className="hover:shadow-lg transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {chartType === 'line' && <LineChartIcon className="h-5 w-5" />}
              {chartType === 'bar' && <BarChart3 className="h-5 w-5" />}
              {chartType === 'area' && <AreaChartIcon className="h-5 w-5" />}
              Доходы и расходы по дням
            </CardTitle>
            <CardDescription>
              {timeRange === '7days' && 'Последние 7 дней'}
              {timeRange === '30days' && 'Последние 30 дней'}
              {timeRange === '3months' && 'Последние 3 месяца'}
              {timeRange === '6months' && 'Последние 6 месяцев'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                {(() => {
                  switch (chartType) {
                    case 'line':
                      return (
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip content={<CustomTooltip />} />
                          <Line 
                            type="monotone" 
                            dataKey="income" 
                            stroke="#10B981" 
                            strokeWidth={2}
                            name="Доходы"
                          />
                          <Line 
                            type="monotone" 
                            dataKey="expense" 
                            stroke="#EF4444" 
                            strokeWidth={2}
                            name="Расходы"
                          />
                        </LineChart>
                      )
                    case 'bar':
                      return (
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip content={<CustomTooltip />} />
                          <Bar dataKey="income" fill="#10B981" radius={[4, 4, 0, 0]} name="Доходы" />
                          <Bar dataKey="expense" fill="#EF4444" radius={[4, 4, 0, 0]} name="Расходы" />
                        </BarChart>
                      )
                    case 'area':
                      return (
                        <AreaChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip content={<CustomTooltip />} />
                          <Area 
                            type="monotone" 
                            dataKey="income" 
                            stroke="#10B981" 
                            fill="#10B981" 
                            fillOpacity={0.3}
                            name="Доходы"
                          />
                          <Area 
                            type="monotone" 
                            dataKey="expense" 
                            stroke="#EF4444" 
                            fill="#EF4444" 
                            fillOpacity={0.3}
                            name="Расходы"
                          />
                        </AreaChart>
                      )
                    default:
                      return (
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip content={<CustomTooltip />} />
                          <Line 
                            type="monotone" 
                            dataKey="income" 
                            stroke="#10B981" 
                            strokeWidth={2}
                            name="Доходы"
                          />
                          <Line 
                            type="monotone" 
                            dataKey="expense" 
                            stroke="#EF4444" 
                            strokeWidth={2}
                            name="Расходы"
                          />
                        </LineChart>
                      )
                  }
                })()}
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Pie Chart */}
        <Card className="hover:shadow-lg transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5" />
              Анализ по категориям
            </CardTitle>
            <CardDescription>
              Доходы и расходы по категориям
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name} ${percentage.toFixed(1)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="expense"
                    animationDuration={1000}
                    animationBegin={0}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]}
                        className="hover:opacity-80 transition-opacity cursor-pointer"
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload
                        return (
                          <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
                            <p className="font-medium text-gray-900 dark:text-white">{data.name}</p>
                            <p className="text-green-600 dark:text-green-400">
                              Доходы: ₽{data.income.toFixed(0)}
                            </p>
                            <p className="text-red-600 dark:text-red-400">
                              Расходы: ₽{data.expense.toFixed(0)}
                            </p>
                            <p className="text-blue-600 dark:text-blue-400">
                              Чистый: {data.net >= 0 ? '+' : ''}₽{data.net.toFixed(0)}
                            </p>
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Category Legend */}
            <div className="mt-4 space-y-2 max-h-32 overflow-y-auto">
              {categoryData.map((entry, index) => (
                <div key={entry.category} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="truncate">{entry.name}</span>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <span className="text-green-600">+₽{entry.income.toFixed(0)}</span>
                    <span className="text-red-600">-₽{entry.expense.toFixed(0)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* No Data State */}
      {chartData.every(d => d.income === 0 && d.expense === 0) && (
        <Card>
          <CardContent className="text-center py-12">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500 dark:text-gray-400">Нет данных для отображения</p>
            <p className="text-sm text-gray-400 dark:text-gray-500">
              Совершите транзакции, чтобы увидеть аналитику
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

