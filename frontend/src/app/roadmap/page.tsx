'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Smartphone, 
  Laptop, 
  Shield, 
  CreditCard, 
  TrendingUp, 
  Users, 
  Globe, 
  Zap,
  CheckCircle,
  Clock,
  Star,
  ArrowRight,
  Download,
  SmartphoneIcon,
  Monitor,
  Tablet,
  ArrowLeft,
  Home
} from 'lucide-react'
import PWAIllustration from '@/components/roadmap/pwa-illustration'

const RoadMapPage = () => {
  const [activeCategory, setActiveCategory] = useState('all')

  const categories = [
    { id: 'all', label: 'Все функции', icon: Star },
    { id: 'mobile', label: 'Мобильные', icon: Smartphone },
    { id: 'desktop', label: 'Десктоп', icon: Laptop },
    { id: 'security', label: 'Безопасность', icon: Shield },
    { id: 'payments', label: 'Платежи', icon: CreditCard },
    { id: 'analytics', label: 'Аналитика', icon: TrendingUp }
  ]

  const features = [
    {
      id: 1,
      title: 'PWA Приложение',
      description: 'Установка банковского приложения прямо на рабочий стол ПК и мобильных устройств',
      category: 'desktop',
      status: 'in-progress',
      priority: 'high',
      icon: Download,
      progress: 75,
      eta: 'Q4 2024',
      features: [
        'Автоматические обновления',
        'Офлайн режим',
        'Push-уведомления',
        'Быстрый доступ к счетам'
      ]
    },
    {
      id: 2,
      title: 'Мобильное приложение iOS/Android',
      description: 'Нативные приложения для iPhone и Android с полным функционалом',
      category: 'mobile',
      status: 'planned',
      priority: 'high',
      icon: SmartphoneIcon,
      progress: 0,
      eta: 'Q1 2025',
      features: [
        'Биометрическая аутентификация',
        'Уведомления о транзакциях',
        'Быстрые переводы',
        'Сканирование QR-кодов'
      ]
    },
    {
      id: 3,
      title: 'Расширенная аналитика',
      description: 'Умные отчеты и прогнозирование финансового поведения',
      category: 'analytics',
      status: 'in-progress',
      priority: 'medium',
      icon: TrendingUp,
      progress: 60,
      eta: 'Q4 2024',
      features: [
        'AI-прогнозирование расходов',
        'Категоризация транзакций',
        'Сравнение с предыдущими периодами',
        'Персональные рекомендации'
      ]
    },
    {
      id: 4,
      title: 'Криптовалютные операции',
      description: 'Покупка, продажа и хранение криптовалют',
      category: 'payments',
      status: 'planned',
      priority: 'medium',
      icon: Globe,
      progress: 0,
      eta: 'Q2 2025',
      features: [
        'Поддержка Bitcoin, Ethereum',
        'Безопасное хранение',
        'Конвертация валют',
        'История операций'
      ]
    },
    {
      id: 5,
      title: 'Социальные функции',
      description: 'Переводы друзьям, общие счета и групповые платежи',
      category: 'mobile',
      status: 'planned',
      priority: 'low',
      icon: Users,
      progress: 0,
      eta: 'Q3 2025',
      features: [
        'Список контактов',
        'Быстрые переводы',
        'Общие счета',
        'История переводов'
      ]
    },
    {
      id: 6,
      title: 'Расширенная безопасность',
      description: 'Двухфакторная аутентификация и мониторинг подозрительной активности',
      category: 'security',
      status: 'in-progress',
      priority: 'high',
      icon: Shield,
      progress: 85,
      eta: 'Q4 2024',
      features: [
        '2FA через SMS/Email',
        'Биометрическая защита',
        'Мониторинг активности',
        'Автоматическая блокировка'
      ]
    },
    {
      id: 7,
      title: 'Инвестиционные инструменты',
      description: 'Покупка акций, облигаций и других ценных бумаг',
      category: 'payments',
      status: 'planned',
      priority: 'low',
      icon: TrendingUp,
      progress: 0,
      eta: 'Q4 2025',
      features: [
        'Торговля акциями',
        'Инвестиционные портфели',
        'Анализ рынка',
        'Консультации экспертов'
      ]
    },
    {
      id: 8,
      title: 'Интеграция с банками',
      description: 'Подключение внешних банковских счетов',
      category: 'desktop',
      status: 'planned',
      priority: 'medium',
      icon: CreditCard,
      progress: 0,
      eta: 'Q2 2025',
      features: [
        'Open Banking API',
        'Автоматическая синхронизация',
        'Единый дашборд',
        'Консолидированная отчетность'
      ]
    }
  ]

  const filteredFeatures = activeCategory === 'all' 
    ? features 
    : features.filter(feature => feature.category === activeCategory)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200'
      case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'planned': return 'bg-gray-100 text-gray-800 border-gray-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4" />
      case 'in-progress': return <Clock className="w-4 h-4" />
      case 'planned': return <Star className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          {/* Back Button */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-4 sm:mb-6"
          >
            <button
              onClick={() => window.location.href = '/'}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Вернуться на главную</span>
              <span className="sm:hidden">Назад</span>
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
              🚀 RoadMap развития
            </h1>
            <p className="text-base sm:text-xl text-gray-600 max-w-3xl mx-auto px-2">
              Познакомьтесь с планами развития нашего банковского приложения. 
              Мы постоянно работаем над улучшением и добавлением новых возможностей.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Categories Filter */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8 sm:mb-12"
        >
          {categories.map((category) => {
            const Icon = category.icon
            return (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 rounded-full border-2 transition-all duration-200 text-sm sm:text-base ${
                  activeCategory === category.id
                    ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-md'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:shadow-sm'
                }`}
              >
                <Icon className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">{category.label}</span>
                <span className="xs:hidden">{category.label.split(' ')[0]}</span>
              </button>
            )
          })}
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredFeatures.map((feature, index) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                {/* Feature Header */}
                <div className="p-4 sm:p-6 border-b border-gray-100">
                  <div className="flex items-start justify-between mb-3 sm:mb-4">
                    <div className="p-2 sm:p-3 bg-blue-50 rounded-lg">
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(feature.status)}`}>
                        {getStatusIcon(feature.status)}
                        <span className="ml-1 hidden sm:inline">
                          {feature.status === 'completed' ? 'Готово' : 
                           feature.status === 'in-progress' ? 'В работе' : 'Планируется'}
                        </span>
                        <span className="ml-1 sm:hidden">
                          {feature.status === 'completed' ? '✓' : 
                           feature.status === 'in-progress' ? '⏳' : '⭐'}
                        </span>
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPriorityColor(feature.priority)}`}>
                        <span className="hidden sm:inline">
                          {feature.priority === 'high' ? 'Высокий' : 
                           feature.priority === 'medium' ? 'Средний' : 'Низкий'}
                        </span>
                        <span className="sm:hidden">
                          {feature.priority === 'high' ? '🔴' : 
                           feature.priority === 'medium' ? '🟡' : '🟢'}
                        </span>
                      </span>
                    </div>
                  </div>
                  
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                {/* Progress Bar */}
                {feature.progress > 0 && (
                  <div className="px-4 sm:px-6 py-3 sm:py-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Прогресс</span>
                      <span className="text-sm text-gray-500">{feature.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <motion.div
                        className="bg-blue-600 h-2 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${feature.progress}%` }}
                        transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                      />
                    </div>
                  </div>
                )}

                {/* ETA */}
                <div className="px-4 sm:px-6 py-3 bg-gray-50 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Планируемый релиз:</span>
                    <span className="text-sm font-medium text-gray-700">{feature.eta}</span>
                  </div>
                </div>

                {/* Features List */}
                <div className="p-4 sm:p-6">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Основные возможности:</h4>
                  <ul className="space-y-2">
                    {feature.features.map((feat, featIndex) => (
                      <li key={featIndex} className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
                        <span className="text-sm text-gray-600">{feat}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {/* PWA Illustration for PWA feature */}
                  {feature.title === 'PWA Приложение' && (
                    <div className="mt-4">
                      <PWAIllustration />
                    </div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Timeline Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-12 sm:mt-16"
        >
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-8 sm:mb-12 px-2">
            📅 Временная шкала развития
          </h2>
          
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 bg-gradient-to-b from-blue-500 to-purple-500 h-full rounded-full" />
            
            <div className="space-y-8 sm:space-y-12">
              {[
                { quarter: 'Q4 2024', title: 'PWA & Безопасность', status: 'in-progress', color: 'blue' },
                { quarter: 'Q1 2025', title: 'Мобильные приложения', status: 'planned', color: 'purple' },
                { quarter: 'Q2 2025', title: 'Криптовалюты & API', status: 'planned', color: 'green' },
                { quarter: 'Q3 2025', title: 'Социальные функции', status: 'planned', color: 'orange' },
                { quarter: 'Q4 2025', title: 'Инвестиции & AI', status: 'planned', color: 'red' }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 1 + index * 0.2 }}
                  className={`flex items-center ${index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}
                >
                  {/* Content */}
                  <div className={`w-5/12 ${index % 2 === 0 ? 'text-right pr-4 sm:pr-8' : 'text-left pl-4 sm:pl-8'}`}>
                    <div className={`inline-block p-3 sm:p-4 rounded-lg bg-white shadow-lg border-l-4 border-${item.color}-500`}>
                      <h3 className="font-semibold text-gray-900 mb-1 text-sm sm:text-base">{item.title}</h3>
                      <p className="text-xs sm:text-sm text-gray-600">{item.quarter}</p>
                      <div className={`mt-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        item.status === 'in-progress' 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {item.status === 'in-progress' ? 'В работе' : 'Планируется'}
                      </div>
                    </div>
                  </div>
                  
                  {/* Timeline Dot */}
                  <div className="w-2/12 flex justify-center">
                    <div className={`w-3 h-3 sm:w-4 sm:h-4 bg-${item.color}-500 rounded-full border-4 border-white shadow-lg`} />
                  </div>
                  
                  {/* Empty Space */}
                  <div className="w-5/12" />
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.5 }}
          className="text-center mt-12 sm:mt-16 p-6 sm:p-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl text-white mx-2 sm:mx-0"
        >
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">
            🎯 Присоединяйтесь к развитию!
          </h2>
          <p className="text-lg sm:text-xl text-blue-100 mb-6 max-w-2xl mx-auto px-2">
            Мы постоянно работаем над улучшением нашего приложения. 
            Ваши отзывы и предложения помогают нам создавать лучший продукт.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="flex items-center gap-2 px-4 sm:px-6 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors duration-200">
              <Download className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-sm sm:text-base">Скачать текущую версию</span>
            </button>
            <button className="flex items-center gap-2 px-4 sm:px-6 py-3 border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors duration-200">
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-sm sm:text-base">Оставить отзыв</span>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default RoadMapPage
