'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { 
  Send, 
  Bot, 
  User, 
  Loader2,
  MessageCircle,
  Sparkles
} from 'lucide-react'
import { useTranslation } from '@/locales'
import { useLanguage } from '@/hooks/useLanguage'

interface ChatMessage {
  id: string
  type: 'user' | 'ai'
  content: string
  timestamp: Date
  isLoading?: boolean
}

export function AiChat() {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Привет! Я ваш финансовый AI ассистент. Я могу помочь вам с анализом расходов, дать советы по экономии и ответить на финансовые вопросы. О чем хотите поговорить?',
      timestamp: new Date()
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  // Автоскролл к последнему сообщению
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages])

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    }

    const aiMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      type: 'ai',
      content: '',
      timestamp: new Date(),
      isLoading: true
    }

    setMessages(prev => [...prev, userMessage, aiMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      // Имитация ответа AI (позже заменим на реальный API)
      const response = await generateAIResponse(inputMessage.trim())
      
      setMessages(prev => prev.map(msg => 
        msg.id === aiMessage.id 
          ? { ...msg, content: response, isLoading: false }
          : msg
      ))
    } catch (error) {
      console.error('Error generating AI response:', error)
      setMessages(prev => prev.map(msg => 
        msg.id === aiMessage.id 
          ? { ...msg, content: 'Извините, произошла ошибка. Попробуйте еще раз.', isLoading: false }
          : msg
      ))
    } finally {
      setIsLoading(false)
    }
  }

  const generateAIResponse = async (message: string): Promise<string> => {
    // Имитация задержки API
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))

    const lowerMessage = message.toLowerCase()
    
    // Простые правила для демонстрации
    if (lowerMessage.includes('экономи') || lowerMessage.includes('сэкономить')) {
      return 'Отличный вопрос! Вот несколько способов экономии:\n\n1. Ведите учет всех расходов\n2. Установите месячный бюджет\n3. Используйте правило 50/30/20 (50% на нужды, 30% на желания, 20% на сбережения)\n4. Ищите способы сократить регулярные платежи\n5. Планируйте покупки заранее'
    }
    
    if (lowerMessage.includes('бюджет') || lowerMessage.includes('планирование')) {
      return 'Планирование бюджета - ключ к финансовой стабильности! Рекомендую:\n\n• Отслеживать все доходы и расходы\n• Категоризировать траты\n• Устанавливать лимиты по категориям\n• Регулярно анализировать и корректировать план\n• Использовать приложения для учета финансов'
    }
    
    if (lowerMessage.includes('инвестиции') || lowerMessage.includes('вложить')) {
      return 'Инвестиции - важная часть финансового планирования. Начните с:\n\n1. Создания подушки безопасности (3-6 месячных расходов)\n2. Изучения основ инвестирования\n3. Диверсификации портфеля\n4. Долгосрочного планирования\n5. Консультации с финансовым советником'
    }
    
    if (lowerMessage.includes('кредит') || lowerMessage.includes('долг')) {
      return 'Управление долгами требует стратегического подхода:\n\n• Приоритизируйте долги с высокими процентами\n• Рассмотрите рефинансирование\n• Создайте план погашения\n• Избегайте новых долгов\n• Стройте кредитную историю ответственно'
    }
    
    if (lowerMessage.includes('сбережения') || lowerMessage.includes('накопить')) {
      return 'Стратегии сбережений:\n\n1. Автоматические переводы на сберегательный счет\n2. Установка конкретных финансовых целей\n3. Использование правил (например, 10% от дохода)\n4. Поиск дополнительных источников дохода\n5. Сокращение ненужных расходов'
    }

    // Общий ответ
    return 'Спасибо за ваш вопрос! Я специализируюсь на финансовых темах и могу помочь с:\n\n• Анализом расходов и доходов\n• Планированием бюджета\n• Стратегиями экономии\n• Инвестиционными решениями\n• Управлением долгами\n\nЗадайте более конкретный вопрос, и я дам детальный ответ!'
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center space-x-2 text-lg">
          <MessageCircle className="h-5 w-5 text-blue-600" />
          <span>{t('ai.chatTitle')}</span>
          <Badge variant="secondary" className="ml-2">
            <Sparkles className="h-3 w-3 mr-1" />
            AI
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        {/* Сообщения */}
        <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
          <div className="space-y-4 pb-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`flex max-w-[80%] space-x-2 ${
                    message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                  }`}
                >
                  {/* Аватар */}
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    message.type === 'user' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-purple-600 text-white'
                  }`}>
                    {message.type === 'user' ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </div>
                  
                  {/* Сообщение */}
                  <div
                    className={`px-4 py-2 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                    }`}
                  >
                    {message.isLoading ? (
                      <div className="flex items-center space-x-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{t('ai.aiTyping')}</span>
                      </div>
                    ) : (
                      <div className="whitespace-pre-line">{message.content}</div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Поле ввода */}
        <div className="border-t p-4">
          <div className="flex space-x-2">
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={t('ai.chatPlaceholder')}
              disabled={isLoading}
              className="flex-1"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              size="sm"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {t('ai.chatInstructions')}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
