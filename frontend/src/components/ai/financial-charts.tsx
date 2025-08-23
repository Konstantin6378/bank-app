'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts'
import { 
  TrendingUp, 
  TrendingDown, 
  PieChart as PieChartIcon,
  BarChart3,
  LineChart as LineChartIcon,
  Calendar,
  DollarSign,
  Target
} from 'lucide-react'
import { useTranslation } from '@/locales'
import { useLanguage } from '@/hooks/useLanguage'

interface ChartData {
  name: string
  value: number
  percentage?: number
  color?: string
}

interface SpendingData {
  category: string
  amount: number
  percentage: number
  trend: 'up' | 'down' | 'stable'
}

interface TrendData {
  month: string
  income: number
  expenses: number
  savings: number
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D']

export function FinancialCharts() {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const [activeChart, setActiveChart] = useState<'pie' | 'bar' | 'line' | 'area'>('pie')
  const [timeRange, setTimeRange] = useState<'month' | 'quarter' | 'year'>('month')

  // Демо данные для графиков
  const [spendingData, setSpendingData] = useState<SpendingData[]>([
    { category: 'Продукты', amount: 15000, percentage: 30, trend: 'up' },
    { category: 'Транспорт', amount: 8000, percentage: 16, trend: 'down' },
    { category: 'Развлечения', amount: 12000, percentage: 24, trend: 'stable' },
    { category: 'Коммунальные', amount: 6000, percentage: 12, trend: 'up' },
    { category: 'Одежда', amount: 5000, percentage: 10, trend: 'down' },
    { category: 'Прочее', amount: 4000, percentage: 8, trend: 'stable' }
  ])

  const [trendData, setTrendData] = useState<TrendData[]>([
    { month: 'Янв', income: 80000, expenses: 65000, savings: 15000 },
    { month: 'Фев', income: 85000, expenses: 70000, savings: 15000 },
    { month: 'Мар', income: 90000, expenses: 75000, savings: 15000 },
    { month: 'Апр', income: 95000, expenses: 80000, savings: 15000 },
    { month: 'Май', income: 100000, expenses: 85000, savings: 15000 },
    { month: 'Июн', income: 105000, expenses: 90000, savings: 15000 }
  ])

  // Преобразование данных для графиков
  const totalSpending = spendingData.reduce((sum, item) => sum + item.amount, 0)
  const pieChartData = spendingData.map(item => ({
    name: item.category,
    value: item.amount,
    percentage: Math.round((item.amount / totalSpending) * 100),
    color: COLORS[Math.floor(Math.random() * COLORS.length)]
  }))

  const barChartData = spendingData.map(item => ({
    name: item.category,
    amount: item.amount,
    percentage: item.percentage
  }))

  const lineChartData = trendData.map(item => ({
    name: item.month,
    income: item.income,
    expenses: item.expenses,
    savings: item.savings
  }))

  const areaChartData = trendData.map(item => ({
    name: item.month,
    balance: item.income - item.expenses,
    savings: item.savings
  }))

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-red-500" />
      case 'down':
        return <TrendingDown className="h-4 w-4 text-green-500" />
      default:
        return <div className="h-4 w-4 text-gray-400">—</div>
    }
  }

  const getTrendColor = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return 'text-red-600 dark:text-red-400'
      case 'down':
        return 'text-green-600 dark:text-green-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const renderChart = () => {
    switch (activeChart) {
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieChartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name}: ${percentage}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
            </PieChart>
          </ResponsiveContainer>
        )

      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              <Bar dataKey="amount" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        )

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lineChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              <Line type="monotone" dataKey="income" stroke="#8884d8" strokeWidth={2} />
              <Line type="monotone" dataKey="expenses" stroke="#82ca9d" strokeWidth={2} />
              <Line type="monotone" dataKey="savings" stroke="#ffc658" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        )

      case 'area':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={areaChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              <Area type="monotone" dataKey="balance" stackId="1" stroke="#8884d8" fill="#8884d8" />
              <Area type="monotone" dataKey="savings" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
            </AreaChart>
          </ResponsiveContainer>
        )

      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Заголовок и переключатели */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Финансовая аналитика
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Визуализация ваших расходов и доходов
          </p>
        </div>
        
        <div className="flex space-x-2">
          <Button
            variant={activeChart === 'pie' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveChart('pie')}
          >
            <PieChartIcon className="h-4 w-4 mr-2" />
            Круговая
          </Button>
          <Button
            variant={activeChart === 'bar' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveChart('bar')}
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Столбцы
          </Button>
          <Button
            variant={activeChart === 'line' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveChart('line')}
          >
            <LineChartIcon className="h-4 w-4 mr-2" />
            Линия
          </Button>
          <Button
            variant={activeChart === 'area' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveChart('area')}
          >
            <AreaChart className="h-4 w-4 mr-2" />
            Область
          </Button>
        </div>
      </div>

      {/* График */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5 text-blue-600" />
            <span>Расходы по категориям</span>
            <Badge variant="outline">{timeRange}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderChart()}
        </CardContent>
      </Card>

      {/* Детальная информация */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Топ категории расходов</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {spendingData.slice(0, 4).map((item, index) => {
                const percentage = Math.round((item.amount / spendingData.reduce((sum, i) => sum + i.amount, 0)) * 100)
                return (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                      <span className="text-sm font-medium">{item.category}</span>
                      {getTrendIcon(item.trend)}
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-semibold ${getTrendColor(item.trend)}`}>
                        {formatCurrency(item.amount)}
                      </div>
                      <div className="text-xs text-gray-500">{percentage}%</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Финансовые тренды</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Общий доход</span>
                <span className="text-sm font-semibold text-green-600">
                  {formatCurrency(trendData.reduce((sum, item) => sum + item.income, 0))}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Общие расходы</span>
                <span className="text-sm font-semibold text-red-600">
                  {formatCurrency(trendData.reduce((sum, item) => sum + item.expenses, 0))}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Общие сбережения</span>
                <span className="text-sm font-semibold text-blue-600">
                  {formatCurrency(trendData.reduce((sum, item) => sum + item.savings, 0))}
                </span>
              </div>
              <div className="pt-2 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Средний доход/мес</span>
                  <span className="text-sm font-semibold text-green-600">
                    {formatCurrency(Math.round(trendData.reduce((sum, item) => sum + item.income, 0) / trendData.length))}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
