'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { 
  Target, 
  Plus, 
  PiggyBank,
  Calendar,
  DollarSign
} from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/locales'
import { useAuth } from '@/hooks/useAuth'
import { Badge } from '@/components/ui/badge'

interface SavingsGoal {
  id: string
  title: string
  description?: string
  targetAmount: number
  currentAmount: number
  currency: string
  deadline?: Date
  isActive: boolean
  createdAt: Date
}

export function SavingsGoalsManager() {
  const { user } = useAuth()
  const [goals, setGoals] = useState<SavingsGoal[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showAddMoneyDialog, setShowAddMoneyDialog] = useState(false)
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    targetAmount: 0,
    currency: 'USD',
    deadline: ''
  })
  const [addMoneyAmount, setAddMoneyAmount] = useState(0)
  
  const { language } = useLanguage()
  const { t } = useTranslation(language)

  useEffect(() => {
    loadGoals()
  }, [])

  const loadGoals = async () => {
    try {
      // TODO: Implement actual API call
      setGoals([
        {
          id: '1',
          title: 'Новый MacBook',
          description: 'MacBook Pro для работы',
          targetAmount: 2500,
          currentAmount: 1200,
          currency: 'USD',
          deadline: new Date('2024-12-31'),
          isActive: true,
          createdAt: new Date('2024-01-01')
        },
        {
          id: '2',
          title: 'Поездка в Европу',
          description: 'Путешествие по Европе',
          targetAmount: 5000,
          currentAmount: 800,
          currency: 'USD',
          deadline: new Date('2025-06-30'),
          isActive: true,
          createdAt: new Date('2024-02-01')
        }
      ])
    } catch (error) {
      console.error('Error loading goals:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateGoal = async () => {
    try {
      const newGoal: SavingsGoal = {
        id: Date.now().toString(),
        title: formData.title,
        description: formData.description,
        targetAmount: formData.targetAmount,
        currentAmount: 0,
        currency: formData.currency,
        deadline: formData.deadline ? new Date(formData.deadline) : undefined,
        isActive: true,
        createdAt: new Date()
      }
      
      setGoals(prev => [...prev, newGoal])
      setShowCreateDialog(false)
      setFormData({
        title: '',
        description: '',
        targetAmount: 0,
        currency: 'USD',
        deadline: ''
      })
    } catch (error) {
      console.error('Error creating goal:', error)
    }
  }

  const handleAddMoney = async () => {
    if (!selectedGoal || addMoneyAmount <= 0) return
    
    try {
      setGoals(prev => prev.map(goal => 
        goal.id === selectedGoal.id 
          ? { ...goal, currentAmount: goal.currentAmount + addMoneyAmount }
          : goal
      ))
      setShowAddMoneyDialog(false)
      setSelectedGoal(null)
      setAddMoneyAmount(0)
    } catch (error) {
      console.error('Error adding money:', error)
    }
  }

  const calculateProgress = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100)
  }

  const calculateDaysLeft = (deadline?: Date) => {
    if (!deadline) return null
    const now = new Date()
    const diff = deadline.getTime() - now.getTime()
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  }

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(amount)
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('savings.goals')}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {t('savings.goalsDescription')}
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {t('savings.createGoal')}
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-blue-500" />
              <span className="text-sm font-medium dark:text-white">Всего целей</span>
            </div>
            <p className="text-2xl font-bold dark:text-white mt-2">
              {goals.filter(g => g.isActive).length}
            </p>
          </CardContent>
        </Card>
        
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <PiggyBank className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium dark:text-white">Всего накоплено</span>
            </div>
            <p className="text-2xl font-bold dark:text-white mt-2">
              {formatAmount(
                goals.reduce((sum, g) => sum + g.currentAmount, 0),
                'USD'
              )}
            </p>
          </CardContent>
        </Card>
        
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-purple-500" />
              <span className="text-sm font-medium dark:text-white">Общий прогресс</span>
            </div>
            <p className="text-2xl font-bold dark:text-white mt-2">
              {Math.round(
                goals.length > 0 
                  ? goals.reduce((sum, g) => sum + calculateProgress(g.currentAmount, g.targetAmount), 0) / goals.length
                  : 0
              )}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Goals Grid */}
      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Загрузка целей...</p>
        </div>
      ) : goals.length === 0 ? (
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="p-8">
            <div className="text-center">
              <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Целей накопления пока нет
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                Создайте свою первую цель накопления
              </p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                {t('savings.createGoal')}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal) => (
            <Card key={goal.id} className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Target className="h-5 w-5 text-blue-500" />
                    <div>
                      <CardTitle className="text-lg dark:text-white">
                        {goal.title}
                      </CardTitle>
                      <CardDescription className="dark:text-gray-300">
                        {goal.description}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant={goal.isActive ? "default" : "secondary"}>
                    {goal.isActive ? 'Активна' : 'Неактивна'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-500 dark:text-gray-400">Прогресс</span>
                    <span className="font-medium dark:text-white">
                      {formatAmount(goal.currentAmount, goal.currency)} / {formatAmount(goal.targetAmount, goal.currency)}
                    </span>
                  </div>
                  <Progress 
                    value={calculateProgress(goal.currentAmount, goal.targetAmount)} 
                    className="h-2"
                  />
                </div>
                
                {goal.deadline && (
                  <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {calculateDaysLeft(goal.deadline)} дней осталось
                    </span>
                  </div>
                )}
                
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedGoal(goal)
                      setShowAddMoneyDialog(true)
                    }}
                    className="flex-1"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Добавить
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Goal Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{t('savings.createNewGoal')}</DialogTitle>
            <DialogDescription>
              {t('savings.createGoalDescription')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">{t('savings.title')}</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder={t('savings.titlePlaceholder')}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">{t('savings.description')}</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder={t('savings.descriptionPlaceholder')}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="targetAmount">{t('savings.targetAmount')}</Label>
              <Input
                id="targetAmount"
                type="number"
                step="0.01"
                min="0"
                value={formData.targetAmount}
                onChange={(e) => setFormData({ ...formData, targetAmount: parseFloat(e.target.value) || 0 })}
                placeholder="0.00"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="deadline">Дедлайн (необязательно)</Label>
              <Input
                id="deadline"
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="button" onClick={handleCreateGoal}>
              {t('savings.create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Money Dialog */}
      <Dialog open={showAddMoneyDialog} onOpenChange={setShowAddMoneyDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Добавить деньги</DialogTitle>
            <DialogDescription>
              Добавьте деньги к цели "{selectedGoal?.title}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Сумма</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0.01"
                value={addMoneyAmount}
                onChange={(e) => setAddMoneyAmount(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowAddMoneyDialog(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="button" onClick={handleAddMoney}>
              Добавить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}



