'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  Target, 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  PiggyBank,
  Clock,
  AlertTriangle,
  CheckCircle,
  Lightbulb,
  BarChart3,
  Zap,
  Star,
  Info
} from 'lucide-react'
import { useTranslation } from '@/locales'
import { useLanguage } from '@/hooks/useLanguage'

interface SavingsGoal {
  id: string
  title: string
  targetAmount: number
  currentAmount: number
  deadline: string
  progress: number
  monthlyContribution: number
  category: string
  priority: 'high' | 'medium' | 'low'
  status: 'on-track' | 'behind' | 'ahead' | 'completed'
}

interface GoalAnalysis {
  goalId: string
  projectedCompletion: string
  monthlyRequired: number
  riskLevel: 'low' | 'medium' | 'high'
  recommendations: string[]
  estimatedSavings: number
  timeToGoal: number // в месяцах
}

interface SmartAllocation {
  category: string
  currentAllocation: number
  recommendedAllocation: number
  adjustment: number
  reason: string
}

export function SavingsIntegration() {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const [activeTab, setActiveTab] = useState<'overview' | 'analysis' | 'allocation' | 'insights'>('overview')
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([])
  const [goalAnalysis, setGoalAnalysis] = useState<GoalAnalysis[]>([])
  const [smartAllocation, setSmartAllocation] = useState<SmartAllocation[]>([])

  useEffect(() => {
    // Загружаем демо данные
    loadDemoData()
  }, [])

  const loadDemoData = () => {
    // Демо цели сбережений
    const demoSavingsGoals: SavingsGoal[] = [
      {
        id: '1',
        title: 'Подушка безопасности',
        targetAmount: 180000,
        currentAmount: 120000,
        deadline: '2024-12-31',
        progress: 67,
        monthlyContribution: 10000,
        category: 'Безопасность',
        priority: 'high',
        status: 'on-track'
      },
      {
        id: '2',
        title: 'Отпуск в Европе',
        targetAmount: 300000,
        currentAmount: 80000,
        deadline: '2025-06-30',
        progress: 27,
        monthlyContribution: 15000,
        category: 'Путешествия',
        priority: 'medium',
        status: 'behind'
      },
      {
        id: '3',
        title: 'Первый взнос на квартиру',
        targetAmount: 2000000,
        currentAmount: 500000,
        deadline: '2026-12-31',
        progress: 25,
        monthlyContribution: 25000,
        category: 'Недвижимость',
        priority: 'high',
        status: 'behind'
      },
      {
        id: '4',
        title: 'Новый автомобиль',
        targetAmount: 800000,
        currentAmount: 200000,
        deadline: '2025-12-31',
        progress: 25,
        monthlyContribution: 20000,
        category: 'Транспорт',
        priority: 'low',
        status: 'ahead'
      }
    ]

    // Анализ целей
    const demoGoalAnalysis: GoalAnalysis[] = demoSavingsGoals.map(goal => {
      const remainingAmount = goal.targetAmount - goal.currentAmount
      const monthsToDeadline = Math.max(0, Math.ceil((new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 30)))
      const monthlyRequired = monthsToDeadline > 0 ? remainingAmount / monthsToDeadline : 0
      
      let riskLevel: 'low' | 'medium' | 'high' = 'low'
      if (monthlyRequired > goal.monthlyContribution * 1.5) riskLevel = 'high'
      else if (monthlyRequired > goal.monthlyContribution * 1.2) riskLevel = 'medium'

      const recommendations = generateRecommendations(goal, monthlyRequired, riskLevel)
      
      return {
        goalId: goal.id,
        projectedCompletion: calculateProjectedCompletion(goal, monthlyRequired),
        monthlyRequired: Math.round(monthlyRequired),
        riskLevel,
        recommendations,
        estimatedSavings: Math.round(monthlyRequired * 12),
        timeToGoal: monthsToDeadline
      }
    })

    // Умное распределение средств
    const demoSmartAllocation: SmartAllocation[] = [
      {
        category: 'Подушка безопасности',
        currentAllocation: 10000,
        recommendedAllocation: 15000,
        adjustment: 5000,
        reason: 'Приоритетная цель, требует увеличения взносов для достижения к сроку'
      },
      {
        category: 'Отпуск в Европе',
        currentAllocation: 15000,
        recommendedAllocation: 25000,
        adjustment: 10000,
        reason: 'Отстает от графика, нужно увеличить ежемесячные взносы'
      },
      {
        category: 'Первый взнос на квартиру',
        currentAllocation: 25000,
        recommendedAllocation: 35000,
        adjustment: 10000,
        reason: 'Долгосрочная цель, требует более агрессивного накопления'
      },
      {
        category: 'Новый автомобиль',
        currentAllocation: 20000,
        recommendedAllocation: 15000,
        adjustment: -5000,
        reason: 'Опережает график, можно перераспределить средства на приоритетные цели'
      }
    ]

    setSavingsGoals(demoSavingsGoals)
    setGoalAnalysis(demoGoalAnalysis)
    setSmartAllocation(demoSmartAllocation)
  }

  const generateRecommendations = (goal: SavingsGoal, monthlyRequired: number, riskLevel: string): string[] => {
    const recommendations: string[] = []
    
    if (monthlyRequired > goal.monthlyContribution) {
      if (riskLevel === 'high') {
        recommendations.push('Увеличить ежемесячные взносы до ' + formatCurrency(monthlyRequired))
        recommendations.push('Рассмотреть дополнительные источники дохода')
        recommendations.push('Сократить расходы в других категориях')
      } else if (riskLevel === 'medium') {
        recommendations.push('Увеличить взносы на 20-30%')
        recommendations.push('Использовать бонусы и премии')
      }
    }
    
    if (goal.status === 'behind') {
      recommendations.push('Пересмотреть сроки достижения цели')
      recommendations.push('Оптимизировать текущие расходы')
    }
    
    if (goal.priority === 'high') {
      recommendations.push('Приоритизировать эту цель над менее важными')
      recommendations.push('Автоматизировать переводы на сбережения')
    }
    
    return recommendations
  }

  const calculateProjectedCompletion = (goal: SavingsGoal, monthlyRequired: number): string => {
    if (monthlyRequired <= 0) return 'Цель уже достигнута'
    
    const remainingAmount = goal.targetAmount - goal.currentAmount
    const monthsToComplete = Math.ceil(remainingAmount / goal.monthlyContribution)
    const projectedDate = new Date()
    projectedDate.setMonth(projectedDate.getMonth() + monthsToComplete)
    
    return projectedDate.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'on-track':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'behind':
        return <AlertTriangle className="h-4 w-4 text-red-600" />
      case 'ahead':
        return <TrendingUp className="h-4 w-4 text-blue-600" />
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      default:
        return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on-track':
        return 'text-green-600 dark:text-green-400'
      case 'behind':
        return 'text-red-600 dark:text-red-400'
      case 'ahead':
        return 'text-blue-600 dark:text-blue-400'
      case 'completed':
        return 'text-green-600 dark:text-green-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const getTotalSavings = () => {
    return savingsGoals.reduce((sum, goal) => sum + goal.currentAmount, 0)
  }

  const getTotalTarget = () => {
    return savingsGoals.reduce((sum, goal) => sum + goal.targetAmount, 0)
  }

  const getOverallProgress = () => {
    return Math.round((getTotalSavings() / getTotalTarget()) * 100)
  }

  return (
    <div className="space-y-6">
      {/* Заголовок и общая статистика */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Интеграция с целями сбережений
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            AI анализ ваших финансовых целей и умные рекомендации
          </p>
        </div>
        
        <div className="flex space-x-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(getTotalSavings())}
            </div>
            <div className="text-xs text-gray-500">Накоплено</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {getOverallProgress()}%
            </div>
            <div className="text-xs text-gray-500">Общий прогресс</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {savingsGoals.length}
            </div>
            <div className="text-xs text-gray-500">Активных целей</div>
          </div>
        </div>
      </div>

      {/* Переключатели вкладок */}
      <div className="flex space-x-2 border-b">
        <Button
          variant={activeTab === 'overview' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('overview')}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
        >
          <Target className="h-4 w-4 mr-2" />
          Обзор
        </Button>
        <Button
          variant={activeTab === 'analysis' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('analysis')}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
        >
          <BarChart3 className="h-4 w-4 mr-2" />
          Анализ
        </Button>
        <Button
          variant={activeTab === 'allocation' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('allocation')}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
        >
          <PiggyBank className="h-4 w-4 mr-2" />
          Распределение
        </Button>
        <Button
          variant={activeTab === 'insights' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('insights')}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
        >
          <Lightbulb className="h-4 w-4 mr-2" />
          Инсайты
        </Button>
      </div>

      {/* Вкладка обзора */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {savingsGoals.map((goal) => (
            <Card key={goal.id} className={`border-l-4 ${
              goal.status === 'completed' ? 'border-l-green-500' :
              goal.status === 'behind' ? 'border-l-red-500' :
              goal.status === 'ahead' ? 'border-l-blue-500' :
              'border-l-green-500'
            }`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <Target className="h-5 w-5 text-blue-600" />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <CardTitle className="text-lg">{goal.title}</CardTitle>
                        <Badge className={getPriorityColor(goal.priority)}>
                          {goal.priority === 'high' ? 'Высокий' : 
                           goal.priority === 'medium' ? 'Средний' : 'Низкий'}
                        </Badge>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(goal.status)}
                          <span className={`text-sm ${getStatusColor(goal.status)}`}>
                            {goal.status === 'on-track' ? 'По графику' :
                             goal.status === 'behind' ? 'Отстает' :
                             goal.status === 'ahead' ? 'Опережает' : 'Завершено'}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        Категория: {goal.category} • Срок: {new Date(goal.deadline).toLocaleDateString('ru-RU')}
                      </p>
                      <div className="flex items-center space-x-4 text-sm">
                        <span className="text-gray-500">Прогресс: {goal.progress}%</span>
                        <span className="text-gray-500">Ежемесячно: {formatCurrency(goal.monthlyContribution)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">
                      {formatCurrency(goal.currentAmount)}
                    </div>
                    <div className="text-sm text-gray-500">
                      из {formatCurrency(goal.targetAmount)}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Progress value={goal.progress} className="h-3 mb-3" />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Начато</span>
                  <span>Цель: {formatCurrency(goal.targetAmount)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Вкладка анализа */}
      {activeTab === 'analysis' && (
        <div className="space-y-4">
          {goalAnalysis.map((analysis) => {
            const goal = savingsGoals.find(g => g.id === analysis.goalId)
            if (!goal) return null
            
            return (
              <Card key={analysis.goalId}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Target className="h-5 w-5 text-blue-600" />
                      <div>
                        <CardTitle className="text-lg">{goal.title}</CardTitle>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          AI анализ и прогнозы
                        </p>
                      </div>
                    </div>
                    <Badge className={getRiskColor(analysis.riskLevel)}>
                      Риск: {analysis.riskLevel === 'low' ? 'Низкий' : 
                             analysis.riskLevel === 'medium' ? 'Средний' : 'Высокий'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Требуется в месяц:</span>
                        <span className="font-semibold">{formatCurrency(analysis.monthlyRequired)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Текущий взнос:</span>
                        <span className="font-semibold">{formatCurrency(goal.monthlyContribution)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Прогноз завершения:</span>
                        <span className="font-semibold">{analysis.projectedCompletion}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Время до цели:</span>
                        <span className="font-semibold">{analysis.timeToGoal} мес.</span>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Годовая экономия:</span>
                        <span className="font-semibold text-green-600">{formatCurrency(analysis.estimatedSavings)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Разница взносов:</span>
                        <span className={`font-semibold ${
                          analysis.monthlyRequired > goal.monthlyContribution ? 'text-red-600' : 'text-green-600'
                        }`}>
                          {formatCurrency(analysis.monthlyRequired - goal.monthlyContribution)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <div className="flex items-center space-x-2 mb-3">
                      <Lightbulb className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                        AI рекомендации:
                      </span>
                    </div>
                    <ul className="space-y-2">
                      {analysis.recommendations.map((rec, index) => (
                        <li key={index} className="flex items-start space-x-2 text-sm text-blue-700 dark:text-blue-300">
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Вкладка распределения */}
      {activeTab === 'allocation' && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <PiggyBank className="h-5 w-5 text-green-600" />
                <span>Умное распределение средств</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {smartAllocation.map((allocation, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{allocation.category}</h4>
                      <Badge variant={allocation.adjustment > 0 ? 'destructive' : 'default'}>
                        {allocation.adjustment > 0 ? '+' : ''}{formatCurrency(allocation.adjustment)}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                      <div className="text-center">
                        <div className="text-sm text-gray-500">Текущее</div>
                        <div className="text-lg font-semibold">{formatCurrency(allocation.currentAllocation)}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-500">Рекомендуемое</div>
                        <div className="text-lg font-semibold text-green-600">{formatCurrency(allocation.recommendedAllocation)}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-500">Изменение</div>
                        <div className={`text-lg font-semibold ${
                          allocation.adjustment > 0 ? 'text-red-600' : 'text-green-600'
                        }`}>
                          {allocation.adjustment > 0 ? '+' : ''}{formatCurrency(allocation.adjustment)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                      <div className="flex items-start space-x-2">
                        <Info className="h-4 w-4 text-gray-600 mt-0.5" />
                        <p className="text-sm text-gray-700 dark:text-gray-300">{allocation.reason}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Вкладка инсайтов */}
      {activeTab === 'insights' && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Lightbulb className="h-5 w-5 text-yellow-600" />
                <span>AI инсайты по вашим целям</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-green-800 dark:text-green-200">Позитивные тренды</span>
                  </div>
                  <ul className="space-y-2 text-sm text-green-700 dark:text-green-300">
                    <li>• Вы на 67% к подушке безопасности - отличный прогресс!</li>
                    <li>• Автомобиль накапливается быстрее плана</li>
                    <li>• Общий прогресс сбережений: {getOverallProgress()}%</li>
                  </ul>
                </div>
                
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    <span className="font-medium text-yellow-800 dark:text-yellow-200">Области для улучшения</span>
                  </div>
                  <ul className="space-y-2 text-sm text-yellow-700 dark:text-yellow-300">
                    <li>• Отпуск в Европе отстает на 3 месяца</li>
                    <li>• Первый взнос на квартиру требует увеличения взносов</li>
                    <li>• Рекомендуется перераспределить средства с автомобиля</li>
                  </ul>
                </div>
                
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Zap className="h-5 w-5 text-blue-600" />
                    <span className="font-medium text-blue-800 dark:text-blue-200">Действия для оптимизации</span>
                  </div>
                  <ul className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
                    <li>• Увеличить взносы на отпуск до 25,000₽/мес</li>
                    <li>• Перераспределить 5,000₽ с автомобиля на квартиру</li>
                    <li>• Автоматизировать переводы на сбережения</li>
                    <li>• Использовать бонусы для досрочного достижения целей</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}



