'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { 
  SavingsGoal, 
  CreateSavingsGoalRequest, 
  UpdateSavingsGoalRequest,
  SavingsGoalStats 
} from '@/types'
import { savingsAPI } from '@/lib/api'
import { useTranslation } from '@/locales'
import { useLanguage } from '@/hooks/useLanguage'
import { 
  Target, 
  Plus, 
  Edit, 
  Trash2, 
  PlusCircle, 
  MinusCircle,
  Calendar,
  DollarSign,
  TrendingUp
} from 'lucide-react'

export function SavingsGoals() {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const [goals, setGoals] = useState<SavingsGoal[]>([])
  const [stats, setStats] = useState<SavingsGoalStats | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isAddMoneyDialogOpen, setIsAddMoneyDialogOpen] = useState(false)
  const [isWithdrawMoneyDialogOpen, setIsWithdrawMoneyDialogOpen] = useState(false)
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null)
  const [formData, setFormData] = useState<CreateSavingsGoalRequest>({
    title: '',
    description: '',
    targetAmount: 0,
    currency: 'USD',
    deadline: '',
  })
  const [moneyAmount, setMoneyAmount] = useState(0)

  useEffect(() => {
    loadGoals()
  }, [])

  const loadGoals = async () => {
    setIsLoading(true)
    try {
      const [goalsData, statsData] = await Promise.all([
        savingsAPI.getAll(),
        savingsAPI.getStats(),
      ])
      setGoals(goalsData)
      setStats(statsData)
    } catch (error) {
      console.error('Error loading savings goals:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateGoal = async () => {
    try {
      // Prepare data with proper date handling
      const goalData = { ...formData }
      if (!goalData.deadline || goalData.deadline === '') {
        delete goalData.deadline
      }
      
      await savingsAPI.create(goalData)
      setIsCreateDialogOpen(false)
      setFormData({ title: '', description: '', targetAmount: 0, currency: 'USD', deadline: '' })
      loadGoals()
    } catch (error) {
      console.error('Error creating goal:', error)
    }
  }

  const handleUpdateGoal = async () => {
    if (!selectedGoal) return
    try {
      // Prepare data with proper date handling
      const goalData = { ...formData }
      if (!goalData.deadline || goalData.deadline === '') {
        delete goalData.deadline
      }
      
      await savingsAPI.update(selectedGoal.id, goalData)
      setIsEditDialogOpen(false)
      setSelectedGoal(null)
      setFormData({ title: '', description: '', targetAmount: 0, currency: 'USD', deadline: '' })
      loadGoals()
    } catch (error) {
      console.error('Error updating goal:', error)
    }
  }

  const handleDeleteGoal = async (goalId: string) => {
    if (!confirm(t('savings.confirmDelete'))) return
    try {
      await savingsAPI.delete(goalId)
      loadGoals()
    } catch (error) {
      console.error('Error deleting goal:', error)
    }
  }

  const handleAddMoney = async () => {
    if (!selectedGoal || moneyAmount <= 0) return
    try {
      await savingsAPI.addMoney(selectedGoal.id, moneyAmount)
      setIsAddMoneyDialogOpen(false)
      setSelectedGoal(null)
      setMoneyAmount(0)
      loadGoals()
    } catch (error) {
      console.error('Error adding money:', error)
    }
  }

  const handleWithdrawMoney = async () => {
    if (!selectedGoal || moneyAmount <= 0) return
    try {
      await savingsAPI.withdrawMoney(selectedGoal.id, moneyAmount)
      setIsWithdrawMoneyDialogOpen(false)
      setSelectedGoal(null)
      setMoneyAmount(0)
      loadGoals()
    } catch (error) {
      console.error('Error withdrawing money:', error)
    }
  }

  const openEditDialog = (goal: SavingsGoal) => {
    setSelectedGoal(goal)
    setFormData({
      title: goal.title,
      description: goal.description || '',
      targetAmount: goal.targetAmount,
      currency: goal.currency,
      deadline: goal.deadline || '',
    })
    setIsEditDialogOpen(true)
  }

  const openAddMoneyDialog = (goal: SavingsGoal) => {
    setSelectedGoal(goal)
    setMoneyAmount(0)
    setIsAddMoneyDialogOpen(true)
  }

  const openWithdrawMoneyDialog = (goal: SavingsGoal) => {
    setSelectedGoal(goal)
    setMoneyAmount(0)
    setIsWithdrawMoneyDialogOpen(true)
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-6 w-6 text-green-600" />
            <span>{t('savings.goals')}</span>
          </CardTitle>
          <CardDescription>
            {t('savings.goalsDescription')}
          </CardDescription>
        </CardHeader>
        {stats && (
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{stats.totalGoals}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300">{t('savings.totalGoals')}</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{stats.activeGoals}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300">{t('savings.activeGoals')}</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {formatCurrency(stats.totalSaved, 'USD')}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300">{t('savings.totalSaved')}</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {Math.round(stats.overallProgress)}%
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300">{t('savings.overallProgress')}</div>
              </div>
            </div>
            <div className="mt-4">
              <Progress value={stats.overallProgress} className="h-2" />
            </div>
          </CardContent>
        )}
      </Card>

      {/* Create Goal Button */}
      <div className="flex justify-end">
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              {t('savings.createGoal')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('savings.createNewGoal')}</DialogTitle>
              <DialogDescription>
                {t('savings.createGoalDescription')}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="create-title">{t('savings.title')}</Label>
                <Input
                  id="create-title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder={t('savings.titlePlaceholder')}
                />
              </div>
              <div>
                <Label htmlFor="create-description">{t('savings.description')}</Label>
                <Textarea
                  id="create-description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder={t('savings.descriptionPlaceholder')}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="create-targetAmount">{t('savings.targetAmount')}</Label>
                  <Input
                    id="create-targetAmount"
                    type="number"
                    value={formData.targetAmount}
                    onChange={(e) => setFormData({ ...formData, targetAmount: parseFloat(e.target.value) || 0 })}
                    min="0.01"
                    step="0.01"
                  />
                </div>
                <div>
                  <Label htmlFor="create-currency">{t('savings.currency')}</Label>
                  <Input
                    id="create-currency"
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="create-deadline">{t('savings.deadline')}</Label>
                <Input
                  id="create-deadline"
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button onClick={handleCreateGoal}>
                {t('savings.create')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Goals List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => (
            <Card key={goal.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{goal.title}</CardTitle>
                    {goal.description && (
                      <CardDescription className="mt-1">{goal.description}</CardDescription>
                    )}
                  </div>
                  <div className="flex items-center space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(goal)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteGoal(goal.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{t('savings.progress')}</span>
                    <span>{Math.round(goal.progress)}%</span>
                  </div>
                  <Progress value={goal.progress} className="h-2" />
                </div>

                {/* Amounts */}
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                      {t('savings.current')}
                    </div>
                    <div className="text-lg font-bold text-green-600">
                      {formatCurrency(goal.currentAmount, goal.currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                      {t('savings.target')}
                    </div>
                    <div className="text-lg font-bold text-blue-600">
                      {formatCurrency(goal.targetAmount, goal.currency)}
                    </div>
                  </div>
                </div>

                {/* Deadline */}
                {goal.deadline && (
                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(goal.deadline)}</span>
                    {goal.daysRemaining && (
                      <Badge variant="outline">
                        {goal.daysRemaining} {t('savings.daysLeft')}
                      </Badge>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => openAddMoneyDialog(goal)}
                  >
                    <PlusCircle className="h-4 w-4 mr-1" />
                    {t('savings.add')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => openWithdrawMoneyDialog(goal)}
                    disabled={goal.currentAmount <= 0}
                  >
                    <MinusCircle className="h-4 w-4 mr-1" />
                    {t('savings.withdraw')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('savings.editGoal')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-title">{t('savings.title')}</Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="edit-description">{t('savings.description')}</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-targetAmount">{t('savings.targetAmount')}</Label>
                <Input
                  id="edit-targetAmount"
                  type="number"
                  value={formData.targetAmount}
                  onChange={(e) => setFormData({ ...formData, targetAmount: parseFloat(e.target.value) || 0 })}
                  min="0.01"
                  step="0.01"
                />
              </div>
              <div>
                <Label htmlFor="edit-currency">{t('savings.currency')}</Label>
                <Input
                  id="edit-currency"
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-deadline">{t('savings.deadline')}</Label>
              <Input
                id="edit-deadline"
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleUpdateGoal}>
              {t('common.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Money Dialog */}
      <Dialog open={isAddMoneyDialogOpen} onOpenChange={setIsAddMoneyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('savings.addMoney')}</DialogTitle>
            <DialogDescription>
              {t('savings.addMoneyDescription')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="add-money-amount">{t('savings.amount')}</Label>
              <Input
                id="add-money-amount"
                type="number"
                value={moneyAmount}
                onChange={(e) => setMoneyAmount(parseFloat(e.target.value) || 0)}
                min="0.01"
                step="0.01"
                placeholder="0.00"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddMoneyDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleAddMoney}>
              {t('savings.add')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Withdraw Money Dialog */}
      <Dialog open={isWithdrawMoneyDialogOpen} onOpenChange={setIsWithdrawMoneyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('savings.withdrawMoney')}</DialogTitle>
            <DialogDescription>
              {t('savings.withdrawMoneyDescription')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="withdraw-money-amount">{t('savings.amount')}</Label>
              <Input
                id="withdraw-money-amount"
                type="number"
                value={moneyAmount}
                onChange={(e) => setMoneyAmount(parseFloat(e.target.value) || 0)}
                min="0.01"
                step="0.01"
                placeholder="0.00"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsWithdrawMoneyDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleWithdrawMoney}>
              {t('savings.withdraw')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
