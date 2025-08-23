'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  Lightbulb, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  CheckCircle,
  Info,
  Target,
  DollarSign,
  Calendar,
  PiggyBank,
  Zap,
  Star
} from 'lucide-react'
import { useTranslation } from '@/locales'
import { useLanguage } from '@/hooks/useLanguage'

interface Recommendation {
  id: string
  type: 'savings' | 'budget' | 'investment' | 'debt' | 'income' | 'alert'
  priority: 'high' | 'medium' | 'low'
  title: string
  description: string
  action: string
  impact: 'high' | 'medium' | 'low'
  estimatedSavings?: number
  deadline?: string
  category?: string
  isImplemented?: boolean
}

interface BudgetAlert {
  id: string
  category: string
  currentSpending: number
  budgetLimit: number
  percentage: number
  status: 'warning' | 'danger' | 'info'
}

interface SavingsGoal {
  id: string
  title: string
  targetAmount: number
  currentAmount: number
  deadline: string
  progress: number
  recommendations: string[]
}

export function SmartRecommendations() {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const [activeTab, setActiveTab] = useState<'recommendations' | 'alerts' | 'goals'>('recommendations')
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [budgetAlerts, setBudgetAlerts] = useState<BudgetAlert[]>([])
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([])

  useEffect(() => {
    // Загружаем демо данные
    loadDemoData()
  }, [])

  const loadDemoData = () => {
    // Демо рекомендации
    const demoRecommendations: Recommendation[] = [
      {
        id: '1',
        type: 'savings',
        priority: 'high',
        title: 'Автоматические переводы на сбережения',
        description: 'Установите автоматический перевод 15% от каждого дохода на сберегательный счет. Это поможет накопить 90,000₽ за год.',
        action: 'Настроить автоперевод 15% от дохода',
        impact: 'high',
        estimatedSavings: 90000,
        category: 'Сбережения'
      },
      {
        id: '2',
        type: 'budget',
        priority: 'high',
        title: 'Сократить расходы на развлечения',
        description: 'Ваши расходы на развлечения превышают рекомендуемые 10% от дохода. Сокращение на 20% сэкономит 2,400₽ в месяц.',
        action: 'Установить лимит 8,000₽ на развлечения',
        impact: 'medium',
        estimatedSavings: 2400,
        category: 'Развлечения'
      },
      {
        id: '3',
        type: 'investment',
        priority: 'medium',
        title: 'Начать инвестировать в ETF',
        description: 'Создайте подушку безопасности на 3 месяца, затем начните инвестировать 10% от сбережений в диверсифицированные ETF.',
        action: 'Изучить ETF фонды и открыть брокерский счет',
        impact: 'high',
        category: 'Инвестиции'
      },
      {
        id: '4',
        type: 'debt',
        priority: 'medium',
        title: 'Рефинансировать кредит',
        description: 'Ваш текущий кредит под 15% годовых можно рефинансировать под 12%. Экономия составит 18,000₽ за 3 года.',
        action: 'Сравнить предложения банков по рефинансированию',
        impact: 'medium',
        estimatedSavings: 18000,
        category: 'Кредиты'
      },
      {
        id: '5',
        type: 'income',
        priority: 'low',
        title: 'Монетизировать хобби',
        description: 'Ваше увлечение фотографией может приносить дополнительный доход. Оценка: 5,000-15,000₽ в месяц.',
        action: 'Создать портфолио и найти первых клиентов',
        impact: 'medium',
        estimatedSavings: 10000,
        category: 'Дополнительный доход'
      }
    ]

    // Демо бюджетные предупреждения
    const demoBudgetAlerts: BudgetAlert[] = [
      {
        id: '1',
        category: 'Развлечения',
        currentSpending: 12000,
        budgetLimit: 8000,
        percentage: 150,
        status: 'danger'
      },
      {
        id: '2',
        category: 'Одежда',
        currentSpending: 4500,
        budgetLimit: 5000,
        percentage: 90,
        status: 'warning'
      },
      {
        id: '3',
        category: 'Продукты',
        currentSpending: 14000,
        budgetLimit: 15000,
        percentage: 93,
        status: 'info'
      }
    ]

    // Демо цели сбережений
    const demoSavingsGoals: SavingsGoal[] = [
      {
        id: '1',
        title: 'Подушка безопасности',
        targetAmount: 180000,
        currentAmount: 120000,
        deadline: '2024-12-31',
        progress: 67,
        recommendations: [
          'Увеличить ежемесячные взносы до 15,000₽',
          'Сократить расходы на развлечения',
          'Использовать бонусы и премии'
        ]
      },
      {
        id: '2',
        title: 'Отпуск в Европе',
        targetAmount: 300000,
        currentAmount: 80000,
        deadline: '2025-06-30',
        progress: 27,
        recommendations: [
          'Откладывать 25,000₽ ежемесячно',
          'Искать скидки на билеты и отели',
          'Рассмотреть кредитную карту с кэшбэком'
        ]
      }
    ]

    setRecommendations(demoRecommendations)
    setBudgetAlerts(demoBudgetAlerts)
    setSavingsGoals(demoSavingsGoals)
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
      case 'savings':
        return <PiggyBank className="h-5 w-5 text-green-600" />
      case 'budget':
        return <Target className="h-5 w-5 text-blue-600" />
      case 'investment':
        return <TrendingUp className="h-5 w-5 text-purple-600" />
      case 'debt':
        return <TrendingDown className="h-5 w-5 text-red-600" />
      case 'income':
        return <DollarSign className="h-5 w-5 text-yellow-600" />
      case 'alert':
        return <AlertTriangle className="h-5 w-5 text-orange-600" />
      default:
        return <Info className="h-5 w-5 text-gray-600" />
    }
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high':
        return 'text-green-600 dark:text-green-400'
      case 'medium':
        return 'text-yellow-600 dark:text-yellow-400'
      case 'low':
        return 'text-gray-600 dark:text-gray-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'danger':
        return 'text-red-600 dark:text-red-400'
      case 'warning':
        return 'text-yellow-600 dark:text-yellow-400'
      case 'info':
        return 'text-blue-600 dark:text-blue-400'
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

  const handleImplementRecommendation = (id: string) => {
    setRecommendations(prev => 
      prev.map(rec => 
        rec.id === id 
          ? { ...rec, isImplemented: true }
          : rec
      )
    )
  }

  const getTotalPotentialSavings = () => {
    return recommendations
      .filter(rec => rec.estimatedSavings)
      .reduce((sum, rec) => sum + (rec.estimatedSavings || 0), 0)
  }

  return (
    <div className="space-y-6">
      {/* Заголовок и статистика */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Умные рекомендации
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Персонализированные советы для улучшения ваших финансов
          </p>
        </div>
        
        <div className="flex space-x-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(getTotalPotentialSavings())}
            </div>
            <div className="text-xs text-gray-500">Потенциальная экономия</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {recommendations.filter(r => r.priority === 'high').length}
            </div>
            <div className="text-xs text-gray-500">Приоритетные</div>
          </div>
        </div>
      </div>

      {/* Переключатели вкладок */}
      <div className="flex space-x-2 border-b">
        <Button
          variant={activeTab === 'recommendations' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('recommendations')}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
        >
          <Lightbulb className="h-4 w-4 mr-2" />
          Рекомендации
        </Button>
        <Button
          variant={activeTab === 'alerts' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('alerts')}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
        >
          <AlertTriangle className="h-4 w-4 mr-2" />
          Предупреждения
        </Button>
        <Button
          variant={activeTab === 'goals' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('goals')}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
        >
          <Target className="h-4 w-4 mr-2" />
          Цели
        </Button>
      </div>

      {/* Вкладка рекомендаций */}
      {activeTab === 'recommendations' && (
        <div className="space-y-4">
          {recommendations.map((recommendation) => (
            <Card key={recommendation.id} className={`border-l-4 ${
              recommendation.isImplemented 
                ? 'border-l-green-500 bg-green-50 dark:bg-green-900/20' 
                : 'border-l-blue-500'
            }`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      {getTypeIcon(recommendation.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <CardTitle className="text-lg">{recommendation.title}</CardTitle>
                        <Badge className={getPriorityColor(recommendation.priority)}>
                          {recommendation.priority === 'high' ? 'Высокий' : 
                           recommendation.priority === 'medium' ? 'Средний' : 'Низкий'}
                        </Badge>
                        {recommendation.isImplemented && (
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Реализовано
                          </Badge>
                        )}
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 mb-3">
                        {recommendation.description}
                      </p>
                      <div className="flex items-center space-x-4 text-sm">
                        <span className="text-gray-500">Категория: {recommendation.category}</span>
                        <span className={`font-medium ${getImpactColor(recommendation.impact)}`}>
                          Влияние: {recommendation.impact === 'high' ? 'Высокое' : 
                                   recommendation.impact === 'medium' ? 'Среднее' : 'Низкое'}
                        </span>
                        {recommendation.estimatedSavings && (
                          <span className="text-green-600 font-semibold">
                            Экономия: {formatCurrency(recommendation.estimatedSavings)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Zap className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                      Что делать:
                    </span>
                  </div>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                    {recommendation.action}
                  </p>
                  {!recommendation.isImplemented && (
                    <Button 
                      size="sm" 
                      onClick={() => handleImplementRecommendation(recommendation.id)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Отметить как выполненное
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Вкладка предупреждений */}
      {activeTab === 'alerts' && (
        <div className="space-y-4">
          {budgetAlerts.map((alert) => (
            <Card key={alert.id} className={`border-l-4 ${
              alert.status === 'danger' ? 'border-l-red-500' :
              alert.status === 'warning' ? 'border-l-yellow-500' :
              'border-l-blue-500'
            }`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className={`h-5 w-5 ${
                      alert.status === 'danger' ? 'text-red-600' :
                      alert.status === 'warning' ? 'text-yellow-600' :
                      'text-blue-600'
                    }`} />
                    <div>
                      <CardTitle className="text-lg">{alert.category}</CardTitle>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Превышение бюджета на {alert.percentage - 100}%
                      </p>
                    </div>
                  </div>
                  <Badge className={getPriorityColor(alert.status === 'danger' ? 'high' : 'medium')}>
                    {alert.status === 'danger' ? 'Критично' : 
                     alert.status === 'warning' ? 'Внимание' : 'Информация'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Потрачено:</span>
                    <span className="font-semibold">{formatCurrency(alert.currentSpending)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Лимит:</span>
                    <span className="font-semibold">{formatCurrency(alert.budgetLimit)}</span>
                  </div>
                  <Progress value={Math.min(alert.percentage, 100)} className="h-2" />
                  <div className="text-xs text-gray-500 text-center">
                    {alert.percentage.toFixed(0)}% от бюджета
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Вкладка целей */}
      {activeTab === 'goals' && (
        <div className="space-y-4">
          {savingsGoals.map((goal) => (
            <Card key={goal.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Target className="h-5 w-5 text-blue-600" />
                    <div>
                      <CardTitle className="text-lg">{goal.title}</CardTitle>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Срок: {new Date(goal.deadline).toLocaleDateString('ru-RU')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">
                      {goal.progress}%
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Progress value={goal.progress} className="h-3" />
                  
                  <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                    <div className="flex items-center space-x-2 mb-3">
                      <Star className="h-4 w-4 text-purple-600" />
                      <span className="text-sm font-medium text-purple-800 dark:text-purple-200">
                        Рекомендации для достижения цели:
                      </span>
                    </div>
                    <ul className="space-y-2">
                      {goal.recommendations.map((rec, index) => (
                        <li key={index} className="flex items-start space-x-2 text-sm text-purple-700 dark:text-purple-300">
                          <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}



