'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  SpendingInsight, 
  FinancialAdvice, 
  SpendingForecast 
} from '@/types'
import { aiAPI } from '@/lib/api'
import { useTranslation } from '@/locales'
import { useLanguage } from '@/hooks/useLanguage'
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Lightbulb, 
  Target,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react'

export function AiAssistant() {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const [insights, setInsights] = useState<SpendingInsight[]>([])
  const [advice, setAdvice] = useState<FinancialAdvice[]>([])
  const [forecast, setForecast] = useState<SpendingForecast[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'insights' | 'advice' | 'forecast'>('insights')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [insightsData, adviceData, forecastData] = await Promise.all([
        aiAPI.getSpendingInsights(),
        aiAPI.getFinancialAdvice(),
        aiAPI.getSpendingForecast(),
      ])
      
      setInsights(insightsData)
      setAdvice(adviceData)
      setForecast(forecastData)
    } catch (error) {
      console.error('Error loading AI data:', error)
      // Set default data on error to avoid infinite loading
      setInsights([{
        category: 'Общие расходы',
        currentAmount: 0,
        previousAmount: 0,
        change: 0,
        changePercentage: 0,
        trend: 'stable'
      }])
      setAdvice([{
        type: 'general',
        title: 'Данные временно недоступны',
        description: 'AI аналитика временно недоступна. Попробуйте позже.',
        priority: 'medium',
        actionable: false
      }])
      setForecast([{
        category: 'Общие расходы',
        predictedAmount: 0,
        confidence: 0,
        factors: ['Недостаточно данных для прогноза']
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing':
        return <TrendingUp className="h-4 w-4 text-red-500" />
      case 'decreasing':
        return <TrendingDown className="h-4 w-4 text-green-500" />
      default:
        return <Minus className="h-4 w-4 text-gray-500" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'spending':
        return <AlertTriangle className="h-4 w-4" />
      case 'saving':
        return <CheckCircle className="h-4 w-4" />
      case 'investment':
        return <TrendingUp className="h-4 w-4" />
      default:
        return <Info className="h-4 w-4" />
    }
  }

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount)
  }

  const formatPercentage = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Brain className="h-6 w-6 text-purple-600" />
                <span>{t('ai.assistant')}</span>
              </CardTitle>
              <CardDescription>
                {t('ai.assistantDescription')}
              </CardDescription>
            </div>
            <Button 
              onClick={loadData} 
              disabled={isLoading}
              variant="outline"
              size="sm"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600 mr-2"></div>
                  {t('ai.updating')}
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 mr-2" />
                  {t('ai.refresh')}
                </>
              )}
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Tabs */}
      <div className="flex flex-wrap sm:flex-nowrap gap-1 sm:gap-2 border-b overflow-x-auto">
        <Button
          variant={activeTab === 'insights' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('insights')}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary text-xs sm:text-sm whitespace-nowrap min-w-fit"
        >
          {t('ai.insights')}
        </Button>
        <Button
          variant={activeTab === 'advice' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('advice')}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary text-xs sm:text-sm whitespace-nowrap min-w-fit"
        >
          {t('ai.advice')}
        </Button>
        <Button
          variant={activeTab === 'forecast' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('forecast')}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary text-xs sm:text-sm whitespace-nowrap min-w-fit"
        >
          {t('ai.forecast')}
        </Button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        </div>
      ) : (
        <>
          {/* Insights Tab */}
          {activeTab === 'insights' && (
            <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {insights.map((insight) => (
                <Card key={insight.category} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs sm:text-sm">{insight.category}</Badge>
                      {getTrendIcon(insight.trend)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 sm:space-y-3">
                    <div className="text-lg sm:text-2xl font-bold">
                      {formatCurrency(insight.currentAmount)}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                      {t('ai.previousMonth')}: {formatCurrency(insight.previousAmount)}
                    </div>
                    <div className="flex items-center space-x-1 sm:space-x-2">
                      <span className={`text-xs sm:text-sm font-medium ${
                        insight.change > 0 ? 'text-red-600' : 'text-green-600'
                      }`}>
                        {formatPercentage(insight.changePercentage)}
                      </span>
                      <span className="text-xs text-gray-500">
                        {insight.change > 0 ? t('ai.increase') : t('ai.decrease')}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Advice Tab */}
          {activeTab === 'advice' && (
            <div className="space-y-4">
              {advice.map((item, index) => (
                <Card key={index} className="border-l-4 border-l-purple-500">
                  <CardHeader>
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        {getTypeIcon(item.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <CardTitle className="text-lg">{item.title}</CardTitle>
                          <Badge className={getPriorityColor(item.priority)}>
                            {item.priority}
                          </Badge>
                        </div>
                        <CardDescription className="text-base">
                          {item.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  {item.actionable && item.action && (
                    <CardContent>
                      <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <Lightbulb className="h-4 w-4 text-purple-600" />
                          <span className="text-sm font-medium text-purple-800 dark:text-purple-200">
                            {t('ai.actionable')}:
                          </span>
                        </div>
                        <p className="text-sm text-purple-700 dark:text-purple-300 mt-1">
                          {item.action}
                        </p>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}

          {/* Forecast Tab */}
          {activeTab === 'forecast' && (
            <div className="space-y-4">
              {forecast.map((item) => (
                <Card key={item.category}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Target className="h-5 w-5 text-blue-600" />
                        <CardTitle className="text-lg">{item.category}</CardTitle>
                      </div>
                      <Badge variant="outline">
                        {Math.round(item.confidence * 100)}% {t('ai.confidence')}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {formatCurrency(item.predictedAmount)}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        {t('ai.predictedForNextMonth')}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      {item.factors.map((factor, index) => (
                        <div key={index} className="flex items-center space-x-2 text-sm">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <span className="text-gray-700 dark:text-gray-300">{factor}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* Refresh Button */}
      <div className="flex justify-center">
        <Button onClick={loadData} disabled={isLoading} variant="outline">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
          {t('ai.refresh')}
        </Button>
      </div>
    </div>
  )
}
