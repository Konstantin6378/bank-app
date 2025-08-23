interface NotificationOptions {
  title: string
  body: string
  icon?: string
  badge?: string
  tag?: string
  data?: any
  actions?: Array<{
    action: string
    title: string
    icon?: string
  }>
  requireInteraction?: boolean
  silent?: boolean
}

interface NotificationPermission {
  granted: boolean
  denied: boolean
  default: boolean
}

class NotificationService {
  private isSupported: boolean
  private permission: NotificationPermission
  private isSubscribed: boolean = false
  private swRegistration: ServiceWorkerRegistration | null = null

  constructor() {
    this.isSupported = typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator
    this.permission = {
      granted: false,
      denied: false,
      default: false
    }
    
    if (this.isSupported) {
      this.updatePermissionStatus()
    }
  }

  private updatePermissionStatus() {
    if (!this.isSupported || typeof window === 'undefined') return

    switch (Notification.permission) {
      case 'granted':
        this.permission.granted = true
        this.permission.denied = false
        this.permission.default = false
        break
      case 'denied':
        this.permission.granted = false
        this.permission.denied = true
        this.permission.default = false
        break
      default:
        this.permission.granted = false
        this.permission.denied = false
        this.permission.default = true
        break
    }
  }

  async requestPermission(): Promise<boolean> {
    if (!this.isSupported) {
      console.warn('Push уведомления не поддерживаются в этом браузере')
      return false
    }

    try {
      const permission = await Notification.requestPermission()
      this.updatePermissionStatus()
      return permission === 'granted'
    } catch (error) {
      console.error('Ошибка при запросе разрешения на уведомления:', error)
      return false
    }
  }

  async registerServiceWorker(): Promise<boolean> {
    if (!this.isSupported) return false

    try {
      this.swRegistration = await navigator.serviceWorker.register('/sw.js')
      console.log('Service Worker зарегистрирован:', this.swRegistration)
      return true
    } catch (error) {
      console.error('Ошибка регистрации Service Worker:', error)
      return false
    }
  }

  async subscribeToPush(): Promise<boolean> {
    if (!this.isSupported || !this.swRegistration) {
      console.warn('Service Worker не зарегистрирован')
      return false
    }

    try {
      const subscription = await this.swRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '')
      })

      this.isSubscribed = true
      console.log('Подписка на Push уведомления создана:', subscription)
      
      // В реальном приложении здесь нужно отправить subscription на сервер
      // await this.sendSubscriptionToServer(subscription)
      
      return true
    } catch (error) {
      console.error('Ошибка подписки на Push уведомления:', error)
      return false
    }
  }

  async unsubscribeFromPush(): Promise<boolean> {
    if (!this.isSupported || !this.swRegistration) return false

    try {
      const subscription = await this.swRegistration.pushManager.getSubscription()
      if (subscription) {
        await subscription.unsubscribe()
        this.isSubscribed = false
        console.log('Подписка на Push уведомления удалена')
        return true
      }
      return false
    } catch (error) {
      console.error('Ошибка отписки от Push уведомлений:', error)
      return false
    }
  }

  async showNotification(options: NotificationOptions): Promise<Notification | null> {
    if (!this.isSupported || !this.permission.granted) {
      console.warn('Нет разрешения на показ уведомлений')
      return null
    }

    try {
      const notification = new Notification(options.title, {
        body: options.body,
        icon: options.icon || '/favicon.ico',
        badge: options.badge || '/favicon.ico',
        tag: options.tag,
        data: options.data,
        requireInteraction: options.requireInteraction || false,
        silent: options.silent || false
      })

      // Автоматически закрываем уведомление через 5 секунд (если не requireInteraction)
      if (!options.requireInteraction) {
        setTimeout(() => {
          notification.close()
        }, 5000)
      }

      return notification
    } catch (error) {
      console.error('Ошибка показа уведомления:', error)
      return null
    }
  }

  // Уведомления для AI ассистента
  async showAIRecommendation(title: string, message: string, priority: 'low' | 'medium' | 'high' = 'medium'): Promise<Notification | null> {
    const icon = priority === 'high' ? '/icons/ai-high.svg' : 
                 priority === 'medium' ? '/icons/ai-medium.svg' : '/icons/ai-low.svg'

    return this.showNotification({
      title: `🤖 ${title}`,
      body: message,
      icon,
      tag: 'ai-recommendation',
      requireInteraction: priority === 'high',
      data: { type: 'ai-recommendation', priority }
    })
  }

  // Уведомления о достижении целей
  async showGoalAchievement(goalTitle: string, progress: number, targetAmount: number): Promise<Notification | null> {
    return this.showNotification({
      title: '🎯 Цель достигнута!',
      body: `Поздравляем! Вы достигли ${progress}% к цели "${goalTitle}" (${targetAmount}₽)`,
      icon: '/icons/goal.svg',
      tag: 'goal-achievement',
      requireInteraction: true,
      data: { type: 'goal-achievement', goalTitle, progress, targetAmount }
    })
  }

  // Уведомления о превышении бюджета
  async showBudgetAlert(category: string, currentSpending: number, budgetLimit: number): Promise<Notification | null> {
    const percentage = Math.round((currentSpending / budgetLimit) * 100)
    
    return this.showNotification({
      title: '⚠️ Превышение бюджета',
      body: `Категория "${category}": ${percentage}% от лимита (${currentSpending}₽ из ${budgetLimit}₽)`,
      icon: '/icons/budget-warning.svg',
      tag: 'budget-alert',
      requireInteraction: true,
      data: { type: 'budget-alert', category, currentSpending, budgetLimit }
    })
  }

  // Уведомления о новых транзакциях
  async showTransactionNotification(amount: number, category: string, type: 'income' | 'expense'): Promise<Notification | null> {
    const icon = type === 'income' ? '/icons/income.svg' : '/icons/expense.svg'
    const title = type === 'income' ? '💰 Новый доход' : '💸 Новый расход'
    
    return this.showNotification({
      title,
      body: `${category}: ${amount}₽`,
      icon,
      tag: 'transaction',
      requireInteraction: false,
      data: { type: 'transaction', amount, category, transactionType: type }
    })
  }

  // Уведомления о важных событиях
  async showImportantEvent(title: string, message: string): Promise<Notification | null> {
    return this.showNotification({
      title: `🔔 ${title}`,
      body: message,
      icon: '/icons/important.svg',
      tag: 'important-event',
      requireInteraction: true,
      data: { type: 'important-event' }
    })
  }

  // Уведомления о напоминаниях
  async showReminder(title: string, message: string, dueDate?: Date): Promise<Notification | null> {
    const body = dueDate 
      ? `${message}\nСрок: ${dueDate.toLocaleDateString('ru-RU')}`
      : message

    return this.showNotification({
      title: `⏰ ${title}`,
      body,
      icon: '/icons/reminder.svg',
      tag: 'reminder',
      requireInteraction: false,
      data: { type: 'reminder', dueDate: dueDate?.toISOString() }
    })
  }

  // Проверка статуса подписки
  async checkSubscriptionStatus(): Promise<boolean> {
    if (!this.isSupported || !this.swRegistration) return false

    try {
      const subscription = await this.swRegistration.pushManager.getSubscription()
      this.isSubscribed = !!subscription
      return this.isSubscribed
    } catch (error) {
      console.error('Ошибка проверки статуса подписки:', error)
      return false
    }
  }

  // Получение информации о подписке
  async getSubscriptionInfo(): Promise<{
    isSubscribed: boolean
    isSupported: boolean
    permission: NotificationPermission
    swRegistered: boolean
  }> {
    return {
      isSubscribed: this.isSubscribed,
      isSupported: this.isSupported,
      permission: this.permission,
      swRegistered: !!this.swRegistration
    }
  }

  // Утилита для конвертации VAPID ключа
  private urlBase64ToUint8Array(base64String: string): ArrayBuffer {
    if (typeof window === 'undefined') {
      throw new Error('Метод доступен только в браузере')
    }

    const padding = '='.repeat((4 - base64String.length % 4) % 4)
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/')

    const rawData = window.atob(base64)
    const outputArray = new Uint8Array(rawData.length)

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i)
    }
    return outputArray.buffer
  }

  // Очистка всех уведомлений
  async clearAllNotifications(): Promise<void> {
    if (!this.isSupported) return

    try {
      const notifications = await navigator.serviceWorker.getRegistrations()
      notifications.forEach(registration => {
        registration.active?.postMessage({ type: 'CLEAR_NOTIFICATIONS' })
      })
    } catch (error) {
      console.error('Ошибка очистки уведомлений:', error)
    }
  }
}

// Создаем единственный экземпляр сервиса
export const notificationService = new NotificationService()

// Экспортируем типы для использования в других компонентах
export type { NotificationOptions, NotificationPermission }
