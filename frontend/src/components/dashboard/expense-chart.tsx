'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Transaction } from '@/types'
import { format, subDays, startOfDay, endOfDay } from 'date-fns'
import { useTranslation } from '@/locales'
import { useLanguage } from '@/hooks/useLanguage'

interface ExpenseChartProps {
  transactions: Transaction[]
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D']

export function ExpenseChart({ transactions }: ExpenseChartProps) {
  const { language } = useLanguage()
  const { t } = useTranslation(language)

  // Prepare data for the last 7 days line chart
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i)
    const dayTransactions = transactions.filter(transaction => {
      const transactionDate = new Date(transaction.createdAt)
      return transactionDate >= startOfDay(date) && transactionDate <= endOfDay(date) && transaction.type === 'EXPENSE'
    })
    
    const totalExpense = dayTransactions.reduce((sum, t) => sum + Number(t.amount), 0)
    
    return {
      date: format(date, 'MMM dd'),
      amount: totalExpense,
      fullDate: format(date, 'yyyy-MM-dd')
    }
  })

  // Prepare data for category pie chart
  const categoryData: { [key: string]: number } = {}
  transactions
    .filter(t => t.type === 'EXPENSE')
    .forEach(transaction => {
      const category = transaction.category?.name || 'OTHER'
      categoryData[category] = (categoryData[category] || 0) + Number(transaction.amount)
    })

  const pieData = Object.entries(categoryData).map(([category, amount]) => ({
    name: t(`transaction.categories.${category.toLowerCase()}`),
    value: amount,
    category
  }))

  // Calculate total expenses for this month
  const thisMonth = new Date()
  const startOfMonth = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1)
  const monthlyExpenses = transactions
    .filter(t => t.type === 'EXPENSE' && new Date(t.createdAt) >= startOfMonth)
    .reduce((sum, t) => sum + Number(t.amount), 0)

  // Calculate average daily expense
  const daysInMonth = new Date().getDate()
  const avgDailyExpense = monthlyExpenses / daysInMonth

  return (
    <div className="grid gap-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.monthlyExpenses')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${monthlyExpenses.toFixed(2)}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.avgDailyExpense')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${avgDailyExpense.toFixed(2)}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.totalTransactions')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transactions.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Line Chart - Daily Expenses */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.dailyExpenses')}</CardTitle>
            <CardDescription>{t('dashboard.last7Days')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={last7Days}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number) => [`$${value.toFixed(2)}`, t('dashboard.amount')]}
                    labelFormatter={(label) => `${t('dashboard.date')}: ${label}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="amount" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Pie Chart - Expenses by Category */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.expensesByCategory')}</CardTitle>
            <CardDescription>{t('dashboard.currentMonth')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`$${value.toFixed(2)}`, t('dashboard.amount')]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

