'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Bell, 
  BellOff, 
  CheckCircle, 
  AlertTriangle, 
  Info,
  TrendingUp,
  Target,
  DollarSign,
  Settings,
  RefreshCw,
  Trash2,
  Eye,
  EyeOff,
  Filter,
  Search,
  X
} from 'lucide-react'
import { smartNotificationsService, SmartNotification } from '@/services/smart-notifications-service'
import { useToast } from '@/components/ui/toast'

type NotificationFilter = 'all' | 'unread' | 'alerts' | 'insights' | 'recommendations'
type PriorityFilter = 'all' | 'low' | 'medium' | 'high' | 'critical'

export function SmartNotifications() {
  const { addToast } = useToast()
  const [notifications, setNotifications] = useState<SmartNotification[]>([])
  const [filteredNotifications, setFilteredNotifications] = useState<SmartNotification[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [activeFilter, setActiveFilter] = useState<NotificationFilter>('all')
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    loadNotifications()
    loadStats()
    
    // Обновляем каждые 30 секунд
    const interval = setInterval(() => {
      loadNotifications()
      loadStats()
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    applyFilters()
  }, [notifications, activeFilter, priorityFilter, searchQuery])

  const loadNotifications = () => {
    const allNotifications = smartNotificationsService.getNotifications()
    setNotifications(allNotifications)
  }

  const loadStats = () => {
    const notificationStats = smartNotificationsService.getNotificationStats()
    setStats(notificationStats)
  }

  const applyFilters = () => {
    let filtered = [...notifications]

    // Фильтр по типу
    if (activeFilter !== 'all') {
      switch (activeFilter) {
        case 'unread':
          filtered = filtered.filter(n => !n.isRead)
          break
        case 'alerts':
          filtered = filtered.filter(n => n.type === 'alert')
          break
        case 'insights':
          filtered = filtered.filter(n => n.type === 'insight')
          break
        case 'recommendations':
          filtered = filtered.filter(n => n.type === 'recommendation')
          break
      }
    }

    // Фильтр по приоритету
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(n => n.priority === priorityFilter)
    }

    // Поиск по тексту
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(n => 
        n.title.toLowerCase().includes(query) || 
        n.message.toLowerCase().includes(query) ||
        n.category.toLowerCase().includes(query)
      )
    }

    setFilteredNotifications(filtered)
  }

  const handleMarkAsRead = (id: string) => {
    smartNotificationsService.markAsRead(id)
    loadNotifications()
    loadStats()
    
    addToast('success', 'Уведомление прочитано', 'Уведомление отмечено как прочитанное')
  }

  const handleMarkAllAsRead = () => {
    smartNotificationsService.markAllAsRead()
    loadNotifications()
    loadStats()
    
    addToast('success', 'Все уведомления прочитаны', 'Все уведомления отмечены как прочитанные')
  }

  const handleDeleteNotification = (id: string) => {
    smartNotificationsService.deleteNotification(id)
    loadNotifications()
    loadStats()
    
          addToast('success', 'Уведомление удалено', 'Уведомление успешно удалено')
  }

  const handleForceAnalysis = async () => {
    setIsAnalyzing(true)
    try {
      await smartNotificationsService.forceAnalysis()
      loadNotifications()
      loadStats()
      
      addToast('success', 'Анализ завершен', 'Новые умные уведомления сгенерированы')
    } catch (error) {
      addToast('error', 'Ошибка анализа', 'Не удалось выполнить анализ')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleClearOldNotifications = () => {
    smartNotificationsService.clearOldNotifications()
    loadNotifications()
    loadStats()
    
    addToast('success', 'Очистка завершена', 'Старые уведомления удалены')
  }

  const getNotificationIcon = (type: SmartNotification['type']) => {
    switch (type) {
      case 'alert':
        return <AlertTriangle className="w-5 h-5 text-red-600" />
      case 'insight':
        return <Info className="w-5 h-5 text-blue-600" />
      case 'recommendation':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'milestone':
        return <Target className="w-5 h-5 text-purple-600" />
      case 'trend':
        return <TrendingUp className="w-5 h-5 text-orange-600" />
      default:
        return <Bell className="w-5 h-5 text-gray-600" />
    }
  }

  const getPriorityColor = (priority: SmartNotification['priority']) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'high':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const getCategoryColor = (category: SmartNotification['category']) => {
    switch (category) {
      case 'spending':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'savings':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'budget':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
      case 'investment':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200'
      case 'security':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date()
    const diff = now.getTime() - timestamp.getTime()
    const minutes = Math.floor(diff / (1000 * 60))
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (minutes < 1) return 'Только что'
    if (minutes < 60) return `${minutes} мин назад`
    if (hours < 24) return `${hours} ч назад`
    if (days < 7) return `${days} дн назад`
    return timestamp.toLocaleDateString('ru-RU')
  }

  const handleActionClick = (notification: SmartNotification) => {
    if (notification.actionUrl) {
      // В реальном приложении здесь будет навигация
      console.log('Переход к:', notification.actionUrl)
      addToast('success', 'Переход', `Переход к: ${notification.actionText}`)
    }
  }

  return (
    <div className="space-y-6">
      {/* Заголовок и статистика */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            🔔 Умные уведомления
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            AI-анализ ваших финансов с персонализированными уведомлениями
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            onClick={handleForceAnalysis}
            disabled={isAnalyzing}
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isAnalyzing ? 'animate-spin' : ''}`} />
            {isAnalyzing ? 'Анализ...' : 'Обновить'}
          </Button>
          
          <Button
            onClick={handleMarkAllAsRead}
            variant="outline"
            size="sm"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Все прочитаны
          </Button>
        </div>
      </div>

      {/* Статистика */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Всего</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">{stats.unread}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Непрочитано</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{stats.byPriority.high + stats.byPriority.critical}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Важные</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.byCategory.spending}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Расходы</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Фильтры и поиск */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Поиск */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Поиск по уведомлениям..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-transparent dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>

            {/* Кнопка фильтров */}
            <Button
              onClick={() => setShowFilters(!showFilters)}
              variant="outline"
              size="sm"
            >
              <Filter className="w-4 h-4 mr-2" />
              Фильтры
            </Button>

            {/* Очистка старых */}
            <Button
              onClick={handleClearOldNotifications}
              variant="outline"
              size="sm"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Очистить
            </Button>
          </div>

          {/* Расширенные фильтры */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* Фильтр по типу */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Тип уведомления
                  </label>
                  <select
                    value={activeFilter}
                    onChange={(e) => setActiveFilter(e.target.value as NotificationFilter)}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-transparent dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                    <option value="all">Все типы</option>
                    <option value="unread">Непрочитанные</option>
                    <option value="alerts">Предупреждения</option>
                    <option value="insights">Инсайты</option>
                    <option value="recommendations">Рекомендации</option>
                  </select>
                </div>

                {/* Фильтр по приоритету */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Приоритет
                  </label>
                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value as PriorityFilter)}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-transparent dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                    <option value="all">Все приоритеты</option>
                    <option value="low">Низкий</option>
                    <option value="medium">Средний</option>
                    <option value="high">Высокий</option>
                    <option value="critical">Критический</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Список уведомлений */}
      <div className="space-y-4">
        {filteredNotifications.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <BellOff className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Уведомлений нет
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {searchQuery || activeFilter !== 'all' || priorityFilter !== 'all'
                  ? 'Попробуйте изменить фильтры или поиск'
                  : 'AI пока не нашел важных событий для уведомлений'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredNotifications.map((notification) => (
            <Card key={notification.id} className={`${!notification.isRead ? 'ring-2 ring-blue-500' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  {/* Иконка */}
                  <div className="flex-shrink-0 mt-1">
                    {getNotificationIcon(notification.type)}
                  </div>

                  {/* Содержимое */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className={`text-sm font-medium ${notification.isRead ? 'text-gray-600 dark:text-gray-400' : 'text-gray-900 dark:text-white'}`}>
                        {notification.title}
                      </h4>
                      
                      <div className="flex items-center space-x-2">
                        <Badge className={getPriorityColor(notification.priority)}>
                          {notification.priority}
                        </Badge>
                        <Badge className={getCategoryColor(notification.category)}>
                          {notification.category}
                        </Badge>
                      </div>
                    </div>

                    <p className={`text-sm mb-3 ${notification.isRead ? 'text-gray-500 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}>
                      {notification.message}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                        <span>{formatTimestamp(notification.timestamp)}</span>
                        {notification.type === 'trend' && (
                          <span className="flex items-center">
                            <TrendingUp className="w-3 h-3 mr-1" />
                            Тренд
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-2">
                        {notification.actionUrl && notification.actionText && (
                          <Button
                            onClick={() => handleActionClick(notification)}
                            variant="outline"
                            size="sm"
                          >
                            {notification.actionText}
                          </Button>
                        )}

                        {!notification.isRead ? (
                          <Button
                            onClick={() => handleMarkAsRead(notification.id)}
                            variant="ghost"
                            size="sm"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        ) : (
                          <Button
                            onClick={() => handleMarkAsRead(notification.id)}
                            variant="ghost"
                            size="sm"
                          >
                            <EyeOff className="w-4 h-4" />
                          </Button>
                        )}

                        <Button
                          onClick={() => handleDeleteNotification(notification.id)}
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Информация об AI-анализе */}
      <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-700 dark:text-blue-300">
              <p className="font-medium mb-1">Как работают умные уведомления</p>
              <p className="mb-2">
                AI анализирует ваши финансовые данные каждые 6 часов и генерирует персонализированные уведомления на основе:
              </p>
              <ul className="space-y-1 text-xs">
                <li>• Анализа бюджета и превышения лимитов</li>
                <li>• Трендов расходов и необычных трат</li>
                <li>• Прогресса целей сбережений</li>
                <li>• Рекомендаций по оптимизации финансов</li>
                <li>• Мониторинга баланса счетов</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


