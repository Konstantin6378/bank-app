interface SmartNotification {
  id: string
  type: 'insight' | 'alert' | 'recommendation' | 'milestone' | 'trend'
  title: string
  message: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  category: 'spending' | 'savings' | 'budget' | 'investment' | 'security'
  data: any
  timestamp: Date
  isRead: boolean
  actionUrl?: string
  actionText?: string
}

interface FinancialData {
  transactions: Array<{
    id: string
    amount: number
    category: string
    date: string
    type: 'income' | 'expense'
  }>
  accounts: Array<{
    id: string
    balance: number
    type: string
    currency: string
  }>
  savingsGoals: Array<{
    id: string
    title: string
    targetAmount: number
    currentAmount: number
    deadline: string
    progress: number
  }>
  budget: {
    monthly: number
    spent: number
    remaining: number
    categories: Record<string, { limit: number; spent: number }>
  }
  spendingPatterns: {
    daily: number
    weekly: number
    monthly: number
    topCategories: Array<{ category: string; amount: number; percentage: number }>
  }
}

class SmartNotificationsService {
  private notifications: SmartNotification[] = []
  private isAnalyzing: boolean = false
  private analysisInterval: NodeJS.Timeout | null = null

  constructor() {
    this.loadNotifications()
    this.startPeriodicAnalysis()
  }

  // Загрузка уведомлений из localStorage
  private loadNotifications() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('smart_notifications')
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          this.notifications = parsed.map((n: any) => ({
            ...n,
            timestamp: new Date(n.timestamp)
          }))
        } catch (error) {
          console.error('Ошибка загрузки умных уведомлений:', error)
        }
      }
    }
  }

  // Сохранение уведомлений в localStorage
  private saveNotifications() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('smart_notifications', JSON.stringify(this.notifications))
    }
  }

  // Запуск периодического анализа
  private startPeriodicAnalysis() {
    // Анализируем каждые 6 часов
    this.analysisInterval = setInterval(() => {
      this.analyzeAndGenerateNotifications()
    }, 6 * 60 * 60 * 1000)

    // Первый анализ при запуске
    setTimeout(() => {
      this.analyzeAndGenerateNotifications()
    }, 5000)
  }

  // Основной метод анализа и генерации уведомлений
  async analyzeAndGenerateNotifications() {
    if (this.isAnalyzing) return

    this.isAnalyzing = true
    try {
      // Получаем финансовые данные (в реальном приложении - с сервера)
      const financialData = await this.getFinancialData()
      
      // Анализируем данные и генерируем уведомления
      const newNotifications = await this.generateSmartNotifications(financialData)
      
      // Добавляем новые уведомления
      newNotifications.forEach(notification => {
        this.addNotification(notification)
      })

      // Отправляем push-уведомления для важных событий
      await this.sendPushNotifications(newNotifications.filter(n => n.priority === 'high' || n.priority === 'critical'))

    } catch (error) {
      console.error('Ошибка анализа финансовых данных:', error)
    } finally {
      this.isAnalyzing = false
    }
  }

  // Получение финансовых данных (мок)
  private async getFinancialData(): Promise<FinancialData> {
    // В реальном приложении здесь будет API запрос
    return {
      transactions: [
        { id: '1', amount: 5000, category: 'Продукты', date: '2025-08-21', type: 'expense' },
        { id: '2', amount: 15000, category: 'Зарплата', date: '2025-08-20', type: 'income' },
        { id: '3', amount: 3000, category: 'Транспорт', date: '2025-08-19', type: 'expense' },
        { id: '4', amount: 8000, category: 'Развлечения', date: '2025-08-18', type: 'expense' },
        { id: '5', amount: 12000, category: 'Покупки', date: '2025-08-17', type: 'expense' }
      ],
      accounts: [
        { id: '1', balance: 150000, type: 'Основной', currency: 'RUB' },
        { id: '2', balance: 50000, type: 'Сбережения', currency: 'RUB' }
      ],
      savingsGoals: [
        { id: '1', title: 'Отпуск', targetAmount: 100000, currentAmount: 75000, deadline: '2025-12-31', progress: 75 },
        { id: '2', title: 'Новый телефон', targetAmount: 80000, currentAmount: 40000, deadline: '2025-10-31', progress: 50 }
      ],
      budget: {
        monthly: 100000,
        spent: 85000,
        remaining: 15000,
        categories: {
          'Продукты': { limit: 20000, spent: 18000 },
          'Транспорт': { limit: 15000, spent: 12000 },
          'Развлечения': { limit: 25000, spent: 28000 },
          'Покупки': { limit: 30000, spent: 25000 }
        }
      },
      spendingPatterns: {
        daily: 2833,
        weekly: 19833,
        monthly: 85000,
        topCategories: [
          { category: 'Развлечения', amount: 28000, percentage: 33 },
          { category: 'Покупки', amount: 25000, percentage: 29 },
          { category: 'Продукты', amount: 18000, percentage: 21 },
          { category: 'Транспорт', amount: 12000, percentage: 14 }
        ]
      }
    }
  }

  // Генерация умных уведомлений на основе AI-анализа
  private async generateSmartNotifications(data: FinancialData): Promise<SmartNotification[]> {
    const notifications: SmartNotification[] = []
    const now = new Date()

    // 1. Анализ превышения бюджета
    if (data.budget.spent > data.budget.monthly * 0.8) {
      notifications.push({
        id: `budget_${now.getTime()}`,
        type: 'alert',
        title: '⚠️ Бюджет почти исчерпан',
        message: `Вы потратили ${data.budget.spent.toLocaleString()}₽ из ${data.budget.monthly.toLocaleString()}₽. Осталось ${data.budget.remaining.toLocaleString()}₽ до конца месяца.`,
        priority: 'high',
        category: 'budget',
        data: { spent: data.budget.spent, limit: data.budget.monthly, remaining: data.budget.remaining },
        timestamp: now,
        isRead: false,
        actionUrl: '/budget',
        actionText: 'Просмотреть бюджет'
      })
    }

    // 2. Анализ категорий с превышением лимита
    Object.entries(data.budget.categories).forEach(([category, info]) => {
      if (info.spent > info.limit) {
        const percentage = Math.round((info.spent / info.limit) * 100)
        notifications.push({
          id: `category_${category}_${now.getTime()}`,
          type: 'alert',
          title: `🚨 Превышение лимита: ${category}`,
          message: `Категория "${category}" превышена на ${percentage}%. Потрачено: ${info.spent.toLocaleString()}₽, лимит: ${info.limit.toLocaleString()}₽.`,
          priority: 'medium',
          category: 'budget',
          data: { category, spent: info.spent, limit: info.limit, percentage },
          timestamp: now,
          isRead: false,
          actionUrl: '/budget',
          actionText: 'Управление бюджетом'
        })
      }
    })

    // 3. Анализ трендов расходов
    const weeklyAverage = data.spendingPatterns.weekly
    const monthlyAverage = data.spendingPatterns.monthly
    const weeklyTrend = (weeklyAverage * 4) / monthlyAverage

    if (weeklyTrend > 1.1) {
      notifications.push({
        id: `trend_${now.getTime()}`,
        type: 'trend',
        title: '📈 Рост расходов',
        message: `Ваши недельные расходы выросли на ${Math.round((weeklyTrend - 1) * 100)}% по сравнению с месячным средним. Рекомендуем пересмотреть траты.`,
        priority: 'medium',
        category: 'spending',
        data: { weeklyAverage, monthlyAverage, trend: weeklyTrend },
        timestamp: now,
        isRead: false,
        actionUrl: '/analytics',
        actionText: 'Анализ расходов'
      })
    }

    // 4. Анализ целей сбережений
    data.savingsGoals.forEach(goal => {
      const daysLeft = Math.ceil((new Date(goal.deadline).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      const monthlyRequired = (goal.targetAmount - goal.currentAmount) / Math.max(daysLeft / 30, 1)

      if (goal.progress < 50 && daysLeft < 90) {
        notifications.push({
          id: `goal_${goal.id}_${now.getTime()}`,
          type: 'milestone',
          title: `🎯 Цель "${goal.title}" требует внимания`,
          message: `Для достижения цели нужно откладывать ${monthlyRequired.toLocaleString()}₽ в месяц. Прогресс: ${goal.progress}%.`,
          priority: 'medium',
          category: 'savings',
          data: { goal, daysLeft, monthlyRequired },
          timestamp: now,
          isRead: false,
          actionUrl: `/savings/${goal.id}`,
          actionText: 'Управление целью'
        })
      } else if (goal.progress >= 100) {
        notifications.push({
          id: `goal_complete_${goal.id}_${now.getTime()}`,
          type: 'milestone',
          title: `🎉 Цель "${goal.title}" достигнута!`,
          message: `Поздравляем! Вы достигли цели "${goal.title}" на ${goal.progress}%.`,
          priority: 'low',
          category: 'savings',
          data: { goal },
          timestamp: now,
          isRead: false,
          actionUrl: `/savings/${goal.id}`,
          actionText: 'Просмотреть цель'
        })
      }
    })

    // 5. Анализ необычных трат
    const averageTransaction = data.transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0) / data.transactions.filter(t => t.type === 'expense').length

    const unusualTransactions = data.transactions.filter(t => 
      t.type === 'expense' && t.amount > averageTransaction * 2
    )

    unusualTransactions.forEach(transaction => {
      notifications.push({
        id: `unusual_${transaction.id}_${now.getTime()}`,
        type: 'insight',
        title: '💡 Необычная трата',
        message: `Трата ${transaction.amount.toLocaleString()}₽ в категории "${transaction.category}" значительно выше среднего (${Math.round(averageTransaction).toLocaleString()}₽).`,
        priority: 'low',
        category: 'spending',
        data: { transaction, averageTransaction },
        timestamp: now,
        isRead: false,
        actionUrl: '/transactions',
        actionText: 'Просмотр транзакций'
      })
    })

    // 6. Рекомендации по экономии
    const topSpendingCategory = data.spendingPatterns.topCategories[0]
    if (topSpendingCategory.percentage > 30) {
      notifications.push({
        id: `recommendation_${now.getTime()}`,
        type: 'recommendation',
        title: '💡 Рекомендация по экономии',
        message: `Категория "${topSpendingCategory.category}" составляет ${topSpendingCategory.percentage}% ваших расходов. Рассмотрите возможность оптимизации трат в этой области.`,
        priority: 'low',
        category: 'spending',
        data: { category: topSpendingCategory.category, percentage: topSpendingCategory.percentage },
        timestamp: now,
        isRead: false,
        actionUrl: '/analytics',
        actionText: 'Анализ категорий'
      })
    }

    // 7. Анализ баланса счетов
    data.accounts.forEach(account => {
      if (account.balance < 10000 && account.type === 'Основной') {
        notifications.push({
          id: `balance_${account.id}_${now.getTime()}`,
          type: 'alert',
          title: '💰 Низкий баланс основного счета',
          message: `Баланс основного счета: ${account.balance.toLocaleString()}₽. Рекомендуем пополнить счет для комфортного использования.`,
          priority: 'medium',
          category: 'budget',
          data: { account, balance: account.balance },
          timestamp: now,
          isRead: false,
          actionUrl: '/accounts',
          actionText: 'Управление счетами'
        })
      }
    })

    return notifications
  }

  // Добавление уведомления
  addNotification(notification: SmartNotification) {
    // Проверяем, нет ли уже такого уведомления
    const exists = this.notifications.some(n => 
      n.type === notification.type && 
      n.category === notification.category &&
      n.title === notification.title
    )

    if (!exists) {
      this.notifications.unshift(notification)
      this.saveNotifications()
    }
  }

  // Получение всех уведомлений
  getNotifications(): SmartNotification[] {
    return [...this.notifications]
  }

  // Получение непрочитанных уведомлений
  getUnreadNotifications(): SmartNotification[] {
    return this.notifications.filter(n => !n.isRead)
  }

  // Получение уведомлений по приоритету
  getNotificationsByPriority(priority: SmartNotification['priority']): SmartNotification[] {
    return this.notifications.filter(n => n.priority === priority)
  }

  // Получение уведомлений по категории
  getNotificationsByCategory(category: SmartNotification['category']): SmartNotification[] {
    return this.notifications.filter(n => n.category === category)
  }

  // Отметить уведомление как прочитанное
  markAsRead(id: string) {
    const notification = this.notifications.find(n => n.id === id)
    if (notification) {
      notification.isRead = true
      this.saveNotifications()
    }
  }

  // Отметить все уведомления как прочитанные
  markAllAsRead() {
    this.notifications.forEach(n => n.isRead = true)
    this.saveNotifications()
  }

  // Удаление уведомления
  deleteNotification(id: string) {
    this.notifications = this.notifications.filter(n => n.id !== id)
    this.saveNotifications()
  }

  // Очистка старых уведомлений (старше 30 дней)
  clearOldNotifications() {
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    
    this.notifications = this.notifications.filter(n => n.timestamp > thirtyDaysAgo)
    this.saveNotifications()
  }

  // Отправка push-уведомлений
  private async sendPushNotifications(notifications: SmartNotification[]) {
    if (!('serviceWorker' in navigator) || !('showNotification' in ServiceWorkerRegistration.prototype)) {
      return
    }

    try {
      const registration = await navigator.serviceWorker.ready
      
      notifications.forEach(notification => {
        registration.showNotification(notification.title, {
          body: notification.message,
          icon: '/icons/icon-192x192.png',
          badge: '/icons/icon-72x72.png',
          tag: notification.id,
          data: notification,
          requireInteraction: notification.priority === 'critical'
        })
      })
    } catch (error) {
      console.error('Ошибка отправки push-уведомлений:', error)
    }
  }

  // Принудительный анализ и генерация уведомлений
  async forceAnalysis() {
    await this.analyzeAndGenerateNotifications()
  }

  // Остановка сервиса
  destroy() {
    if (this.analysisInterval) {
      clearInterval(this.analysisInterval)
    }
  }

  // Получение статистики уведомлений
  getNotificationStats() {
    const total = this.notifications.length
    const unread = this.notifications.filter(n => !n.isRead).length
    const byPriority = {
      low: this.notifications.filter(n => n.priority === 'low').length,
      medium: this.notifications.filter(n => n.priority === 'medium').length,
      high: this.notifications.filter(n => n.priority === 'high').length,
      critical: this.notifications.filter(n => n.priority === 'critical').length
    }
    const byCategory = {
      spending: this.notifications.filter(n => n.category === 'spending').length,
      savings: this.notifications.filter(n => n.category === 'savings').length,
      budget: this.notifications.filter(n => n.category === 'budget').length,
      investment: this.notifications.filter(n => n.category === 'investment').length,
      security: this.notifications.filter(n => n.category === 'security').length
    }

    return { total, unread, byPriority, byCategory }
  }
}

// Создаем единственный экземпляр сервиса
export const smartNotificationsService = new SmartNotificationsService()

// Экспортируем типы для использования в других компонентах
export type { SmartNotification, FinancialData }
