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
  Info,
  MessageCircle,
  BarChart3,
  Zap,
  PiggyBank,
  Bell,
  Shield,
  Smartphone,
  Calendar,
  Clock
} from 'lucide-react'
import { AiChat } from './ai-chat'
import { FinancialCharts } from './financial-charts'
import { SmartRecommendations } from './smart-recommendations'
import { SavingsIntegration } from './savings-integration'
import { SmartNotifications } from './smart-notifications'

import { NotificationSettings } from './notification-settings'
import { SecuritySettings } from './security-settings'
import { useCache } from '@/hooks/useCache'
import { ProgressiveLoader } from '@/components/ui/page-loader'


export function AiAssistant() {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const [activeTab, setActiveTab] = useState<'insights' | 'advice' | 'forecast' | 'chat' | 'analytics' | 'recommendations' | 'goals' | 'smartNotifications' | 'notifications' | 'security'>('insights')

  // Используем кеширование для каждого типа данных
  const { 
    data: insights = [], 
    isLoading: insightsLoading,
    error: insightsError,
    refetch: refetchInsights
  } = useCache('ai-insights', () => aiAPI.getSpendingInsights(), { ttl: 3 * 60 * 1000 })

  const { 
    data: advice = [], 
    isLoading: adviceLoading,
    error: adviceError,
    refetch: refetchAdvice
  } = useCache('ai-advice', () => aiAPI.getFinancialAdvice(), { ttl: 5 * 60 * 1000 })

  const { 
    data: forecast = [], 
    isLoading: forecastLoading,
    error: forecastError,
    refetch: refetchForecast
  } = useCache('ai-forecast', () => aiAPI.getSpendingForecast(), { ttl: 10 * 60 * 1000 })

  // Общие состояния
  const isLoading = insightsLoading || adviceLoading || forecastLoading
  const error = insightsError || adviceError || forecastError
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null)

  const loadData = async () => {
    console.log('🔄 AI Assistant: Refreshing cached data...')
    
    try {
      await Promise.all([
        refetchInsights(),
        refetchAdvice(),
        refetchForecast()
      ])
      
      console.log('✅ AI Assistant: Data refreshed successfully')
      setLastRefresh(new Date())
    } catch (error) {
      console.error('❌ AI Assistant: Error refreshing data:', error)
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
      case 'planning':
        return <Target className="h-4 w-4" />
      case 'seasonal':
        return <Calendar className="h-4 w-4" />
      case 'emergency':
        return <Shield className="h-4 w-4" />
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
                {error && (
                  <Badge variant="destructive" className="ml-2">
                    Ошибка
                  </Badge>
                )}
                {!error && !isLoading && lastRefresh && (
                  <Badge variant="outline" className="ml-2">
                    Обновлено
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                {error ? (error instanceof Error ? error.message : String(error)) : t('ai.assistantDescription')}
                {!error && lastRefresh && (
                  <span className="block text-xs text-gray-500 mt-1">
                    Последнее обновление: {lastRefresh.toLocaleTimeString()}
                  </span>
                )}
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

      {/* Navigation Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
        <Button
          variant={activeTab === 'insights' ? 'default' : 'outline'}
          onClick={() => setActiveTab('insights')}
          className="h-24 flex flex-col items-center justify-center space-y-2 p-4 hover:scale-105 transition-transform"
        >
          <Brain className="h-6 w-6 text-blue-600" />
          <span className="text-xs font-medium">{t('ai.insights')}</span>
        </Button>
        
        <Button
          variant={activeTab === 'advice' ? 'default' : 'outline'}
          onClick={() => setActiveTab('advice')}
          className="h-24 flex flex-col items-center justify-center space-y-2 p-4 hover:scale-105 transition-transform"
        >
          <Lightbulb className="h-6 w-6 text-yellow-600" />
          <span className="text-xs font-medium">{t('ai.advice')}</span>
        </Button>
        
        <Button
          variant={activeTab === 'forecast' ? 'default' : 'outline'}
          onClick={() => setActiveTab('forecast')}
          className="h-24 flex flex-col items-center justify-center space-y-2 p-4 hover:scale-105 transition-transform"
        >
          <TrendingUp className="h-6 w-6 text-green-600" />
          <span className="text-xs font-medium">{t('ai.forecast')}</span>
        </Button>
        
        <Button
          variant={activeTab === 'chat' ? 'default' : 'outline'}
          onClick={() => setActiveTab('chat')}
          className="h-24 flex flex-col items-center justify-center space-y-2 p-4 hover:scale-105 transition-transform"
        >
          <MessageCircle className="h-6 w-6 text-purple-600" />
          <span className="text-xs font-medium">Чат</span>
        </Button>
        
        <Button
          variant={activeTab === 'analytics' ? 'default' : 'outline'}
          onClick={() => setActiveTab('analytics')}
          className="h-24 flex flex-col items-center justify-center space-y-2 p-4 hover:scale-105 transition-transform"
        >
          <BarChart3 className="h-6 w-6 text-indigo-600" />
          <span className="text-xs font-medium">Аналитика</span>
        </Button>
        
        <Button
          variant={activeTab === 'recommendations' ? 'default' : 'outline'}
          onClick={() => setActiveTab('recommendations')}
          className="h-24 flex flex-col items-center justify-center space-y-2 p-4 hover:scale-105 transition-transform"
        >
          <Zap className="h-6 w-6 text-orange-600" />
          <span className="text-xs font-medium">Рекомендации</span>
        </Button>
        
        <Button
          variant={activeTab === 'goals' ? 'default' : 'outline'}
          onClick={() => setActiveTab('goals')}
          className="h-24 flex flex-col items-center justify-center space-y-2 p-4 hover:scale-105 transition-transform"
        >
          <PiggyBank className="h-6 w-6 text-pink-600" />
          <span className="text-xs font-medium">Цели</span>
        </Button>
        
        <Button
          variant={activeTab === 'smartNotifications' ? 'default' : 'outline'}
          onClick={() => setActiveTab('smartNotifications')}
          className="h-24 flex flex-col items-center justify-center space-y-2 p-4 hover:scale-105 transition-transform"
        >
          <Bell className="h-6 w-6 text-red-600" />
          <span className="text-xs font-medium">Умные уведомления</span>
        </Button>
        
        
        <Button
          variant={activeTab === 'notifications' ? 'default' : 'outline'}
          onClick={() => setActiveTab('notifications')}
          className="h-24 flex flex-col items-center justify-center space-y-2 p-4 hover:scale-105 transition-transform"
        >
          <Bell className="h-6 w-6 text-cyan-600" />
          <span className="text-xs font-medium">Уведомления</span>
        </Button>
        
        <Button
          variant={activeTab === 'security' ? 'default' : 'outline'}
          onClick={() => setActiveTab('security')}
          className="h-24 flex flex-col items-center justify-center space-y-2 p-4 hover:scale-105 transition-transform"
        >
          <Shield className="h-6 w-6 text-emerald-600" />
          <span className="text-xs font-medium">Безопасность</span>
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
            <div className="space-y-6">
              {/* Insights Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Brain className="h-5 w-5 text-purple-600" />
                    <span>Анализ расходов</span>
                  </CardTitle>
                  <CardDescription>
                    Детальный анализ ваших расходов с AI-рекомендациями
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        {formatCurrency((insights || []).reduce((sum, item) => sum + item.currentAmount, 0))}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Общие расходы</div>
                    </div>
                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {(insights || []).filter(item => item.trend === 'increasing').length}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Растущие категории</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {(insights || []).filter(item => item.trend === 'decreasing').length}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Снижающиеся категории</div>
                    </div>
                    <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">
                        {(insights || []).filter(item => item.riskLevel === 'high').length}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Высокий риск</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Individual Insights */}
              <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
                {(insights || []).map((insight) => (
                  <Card key={insight.category} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Badge 
                            variant={insight.riskLevel === 'high' ? 'destructive' : insight.riskLevel === 'medium' ? 'secondary' : 'outline'} 
                            className="text-xs sm:text-sm"
                          >
                            {insight.category}
                          </Badge>
                          {insight.riskLevel && (
                            <Badge variant="outline" className="text-xs">
                              {insight.riskLevel === 'high' ? '⚠️ Высокий риск' : 
                               insight.riskLevel === 'medium' ? '⚡ Средний риск' : '✅ Низкий риск'}
                            </Badge>
                          )}
                        </div>
                        {getTrendIcon(insight.trend)}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Main Amounts */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                          <div className="text-lg font-bold text-gray-900 dark:text-white">
                            {formatCurrency(insight.currentAmount)}
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">Текущий месяц</div>
                        </div>
                        <div className="text-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                          <div className="text-lg font-bold text-gray-900 dark:text-white">
                            {formatCurrency(insight.previousAmount)}
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">Прошлый месяц</div>
                        </div>
                      </div>

                      {/* Change Indicator */}
                      <div className="text-center">
                        <div className={`text-lg font-bold ${
                          insight.change > 0 ? 'text-red-600' : 'text-green-600'
                        }`}>
                          {insight.change > 0 ? '+' : ''}{formatCurrency(insight.change)}
                        </div>
                        <div className={`text-sm ${
                          insight.change > 0 ? 'text-red-600' : 'text-green-600'
                        }`}>
                          {formatPercentage(insight.changePercentage)} 
                          {insight.change > 0 ? ' рост' : ' снижение'}
                        </div>
                      </div>

                      {/* Additional Metrics */}
                      {insight.avgAmount && (
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                            <div className="font-semibold text-blue-600">
                              {formatCurrency(insight.avgAmount)}
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-400">Среднее за 3 месяца</div>
                          </div>
                          {insight.volatility && (
                            <div className="text-center p-2 bg-orange-50 dark:bg-orange-900/20 rounded">
                              <div className="font-semibold text-orange-600">
                                {(insight.volatility * 100).toFixed(1)}%
                              </div>
                              <div className="text-xs text-gray-600 dark:text-gray-400">Волатильность</div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Spending Pattern */}
                      {insight.spendingPattern && (
                        <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                            <span className="text-sm font-medium text-purple-800 dark:text-purple-200">
                              Паттерн расходов:
                            </span>
                          </div>
                          <p className="text-sm text-purple-700 dark:text-purple-300">
                            {insight.spendingPattern}
                          </p>
                        </div>
                      )}

                      {/* Recommendations */}
                      {insight.recommendations && insight.recommendations.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            💡 Рекомендации:
                          </div>
                          {insight.recommendations.map((rec, index) => (
                            <div key={index} className="flex items-start space-x-2 text-sm">
                              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                              <span className="text-gray-600 dark:text-gray-400">{rec}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* No Insights Message */}
              {(!insights || insights.length === 0) && (
                <Card>
                  <CardContent className="text-center py-8">
                    <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      Анализ пока недоступен
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Для создания аналитики необходимо иметь минимум 2 транзакции в категории
                    </p>
                    <Button onClick={loadData} variant="outline">
                      <Brain className="h-4 w-4 mr-2" />
                      Обновить данные
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Advice Tab */}
          {activeTab === 'advice' && (
            <div className="space-y-6">
              {/* Advice Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Lightbulb className="h-5 w-5 text-purple-600" />
                    <span>Финансовые рекомендации</span>
                  </CardTitle>
                  <CardDescription>
                    Персонализированные советы на основе AI-анализа ваших расходов
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        {(advice || []).length}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Всего советов</div>
                    </div>
                    <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-red-600">
                        {(advice || []).filter(item => item.priority === 'high').length}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Высокий приоритет</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {(advice || []).filter(item => item.actionable).length}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Действенные</div>
                    </div>
                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {(advice || []).filter(item => item.impact === 'high').length}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Высокое влияние</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Individual Advice */}
              <div className="space-y-4">
                {(advice || []).map((item, index) => (
                  <Card key={index} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0">
                          <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                            {getTypeIcon(item.type)}
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <CardTitle className="text-lg">{item.title}</CardTitle>
                            <div className="flex space-x-2">
                              <Badge className={getPriorityColor(item.priority)}>
                                {item.priority}
                              </Badge>
                              {item.impact && (
                                <Badge variant="outline" className="text-xs">
                                  {item.impact === 'high' ? '🔥 Высокое влияние' : 
                                   item.impact === 'medium' ? '⚡ Среднее влияние' : '💡 Низкое влияние'}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <CardDescription className="text-base">
                            {item.description}
                          </CardDescription>
                          {item.category && item.category !== 'Общие расходы' && (
                            <div className="mt-2">
                              <Badge variant="secondary" className="text-xs">
                                📍 {item.category}
                              </Badge>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    {item.actionable && item.action && (
                      <CardContent className="space-y-4">
                        {/* Action Section */}
                        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <Lightbulb className="h-4 w-4 text-purple-600" />
                            <span className="text-sm font-medium text-purple-800 dark:text-purple-200">
                              💡 Что делать:
                            </span>
                          </div>
                          <p className="text-sm text-purple-700 dark:text-purple-300">
                            {item.action}
                          </p>
                        </div>

                        {/* Additional Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {item.timeframe && (
                            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                              <div className="flex items-center space-x-2 mb-1">
                                <Clock className="h-4 w-4 text-blue-600" />
                                <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                                  Временные рамки:
                                </span>
                              </div>
                              <p className="text-sm text-blue-700 dark:text-blue-300">
                                {item.timeframe === 'immediate' ? 'Немедленно' :
                                 item.timeframe === 'short' ? 'Краткосрочно (1-3 месяца)' :
                                 item.timeframe === 'medium' ? 'Среднесрочно (3-12 месяцев)' :
                                 'Долгосрочно (более года)'}
                              </p>
                            </div>
                          )}
                          
                          {item.impact && (
                            <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                              <div className="flex items-center space-x-2 mb-1">
                                <TrendingUp className="h-4 w-4 text-orange-600" />
                                <span className="text-sm font-medium text-orange-800 dark:text-orange-200">
                                  Ожидаемый эффект:
                                </span>
                              </div>
                              <p className="text-sm text-orange-700 dark:text-orange-300">
                                {item.impact === 'high' ? 'Значительное улучшение финансового состояния' :
                                 item.impact === 'medium' ? 'Умеренное улучшение' :
                                 'Постепенное улучшение'}
                              </p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>

              {/* No Advice Message */}
              {(!advice || advice.length === 0) && (
                <Card>
                  <CardContent className="text-center py-8">
                    <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      Рекомендации пока недоступны
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Для получения персонализированных советов необходимо иметь данные о расходах
                    </p>
                    <Button onClick={loadData} variant="outline">
                      <Lightbulb className="h-4 w-4 mr-2" />
                      Обновить данные
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Forecast Tab */}
          {activeTab === 'forecast' && (
            <div className="space-y-6">
              {/* Forecast Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-5 w-5 text-blue-600" />
                    <span>Прогноз расходов на следующий месяц</span>
                  </CardTitle>
                  <CardDescription>
                    AI-анализ ваших расходов с учетом сезонности, трендов и инфляции
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {formatCurrency((forecast || []).reduce((sum, item) => sum + item.predictedAmount, 0))}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Общий прогноз</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {Math.round((forecast || []).reduce((sum, item) => sum + item.confidence, 0) / ((forecast || []).length || 1) * 100)}%
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Средняя уверенность</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        {(forecast || []).length}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Категорий проанализировано</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Individual Forecasts */}
              <div className="space-y-4">
                {(forecast || []).map((item) => (
                  <Card key={item.category} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                            <Target className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{item.category}</CardTitle>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              Прогноз на следующий месяц
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge 
                            variant={item.confidence >= 0.8 ? "default" : item.confidence >= 0.6 ? "secondary" : "outline"}
                            className="mb-2"
                          >
                            {Math.round(item.confidence * 100)}% уверенность
                          </Badge>
                          <div className="text-2xl font-bold text-blue-600">
                            {formatCurrency(item.predictedAmount)}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {item.factors.map((factor, index) => (
                          <div key={index} className="flex items-start space-x-3 p-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                            <span className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                              {factor}
                            </span>
                          </div>
                        ))}
                      </div>
                      
                      {/* Confidence Bar */}
                      <div className="mt-4">
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                          <span>Уверенность прогноза</span>
                          <span>{Math.round(item.confidence * 100)}%</span>
                        </div>
                        <Progress 
                          value={item.confidence * 100} 
                          className="h-2"
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* No Forecasts Message */}
              {(!forecast || forecast.length === 0) && (
                <Card>
                  <CardContent className="text-center py-8">
                    <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      Прогнозы пока недоступны
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Для создания прогнозов необходимо иметь минимум 3 транзакции в категории
                    </p>
                    <Button onClick={loadData} variant="outline">
                      <Target className="h-4 w-4 mr-2" />
                      Обновить данные
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Chat Tab */}
          {activeTab === 'chat' && (
            <div className="space-y-4">
              <AiChat />
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-4">
              <FinancialCharts />
            </div>
          )}

          {/* Recommendations Tab */}
          {activeTab === 'recommendations' && (
            <div className="space-y-4">
              <SmartRecommendations />
            </div>
          )}

          {/* Goals Tab */}
          {activeTab === 'goals' && (
            <div className="space-y-4">
              <SavingsIntegration />
            </div>
          )}

          {/* Smart Notifications Tab */}
          {activeTab === 'smartNotifications' && (
            <div className="space-y-4">
              <SmartNotifications />
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <NotificationSettings />
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="space-y-4">
              <SecuritySettings />
            </div>
          )}


        </>
      )}

      {/* Refresh Button */}
      <div className="flex justify-center">
        <Button onClick={loadData} disabled={isLoading} variant="outline">
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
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
    </div>
  )
}
