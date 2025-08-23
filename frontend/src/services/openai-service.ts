interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string
    }
  }>
  usage: {
    total_tokens: number
    prompt_tokens: number
    completion_tokens: number
  }
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface FinancialContext {
  totalSavings: number
  monthlyIncome: number
  monthlyExpenses: number
  savingsGoals: Array<{
    title: string
    progress: number
    targetAmount: number
    deadline: string
  }>
  recentTransactions: Array<{
    amount: number
    category: string
    date: string
  }>
}

class OpenAIService {
  private apiKey: string | null = null
  private baseURL: string = 'https://api.openai.com/v1'
  private model: string = 'gpt-3.5-turbo'
  private maxTokens: number = 1000
  private temperature: number = 0.7

  constructor() {
    // Получаем API ключ из переменных окружения или localStorage
    this.apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || 
                  (typeof window !== 'undefined' ? localStorage.getItem('openai_api_key') : null) || 
                  null
  }

  setApiKey(apiKey: string) {
    this.apiKey = apiKey
    if (typeof window !== 'undefined') {
      localStorage.setItem('openai_api_key', apiKey)
    }
  }

  getApiKey(): string | null {
    return this.apiKey
  }

  isConfigured(): boolean {
    return !!this.apiKey
  }

  private async makeRequest(endpoint: string, data: any): Promise<OpenAIResponse> {
    if (!this.apiKey) {
      throw new Error('OpenAI API ключ не настроен')
    }

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify(data)
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(`OpenAI API ошибка: ${response.status} - ${errorData.error?.message || response.statusText}`)
    }

    return response.json()
  }

  async generateFinancialAdvice(context: FinancialContext): Promise<string> {
    const systemPrompt = `Ты - финансовый консультант-эксперт. Анализируй финансовую ситуацию пользователя и давай конкретные, практичные советы на русском языке.

Контекст пользователя:
- Общие сбережения: ${context.totalSavings}₽
- Месячный доход: ${context.monthlyIncome}₽
- Месячные расходы: ${context.monthlyExpenses}₽
- Цели сбережений: ${context.savingsGoals.map(g => `${g.title} (${g.progress}% к ${g.targetAmount}₽ до ${g.deadline})`).join(', ')}
- Последние транзакции: ${context.recentTransactions.map(t => `${t.category}: ${t.amount}₽ (${t.date})`).join(', ')}

Давай конкретные рекомендации по:
1. Оптимизации расходов
2. Увеличению сбережений
3. Достижению финансовых целей
4. Инвестиционным возможностям

Используй простой, понятный язык. Структурируй ответ по пунктам.`

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Проанализируй мою финансовую ситуацию и дай рекомендации' }
    ]

    try {
      const response = await this.makeRequest('/chat/completions', {
        model: this.model,
        messages,
        max_tokens: this.maxTokens,
        temperature: this.temperature
      })

      return response.choices[0]?.message?.content || 'Не удалось получить ответ от AI'
    } catch (error) {
      console.error('Ошибка OpenAI API:', error)
      throw error
    }
  }

  async generateSpendingInsights(transactions: Array<{ amount: number; category: string; date: string }>): Promise<string> {
    const systemPrompt = `Ты - эксперт по анализу расходов. Проанализируй транзакции пользователя и дай инсайты на русском языке.

Транзакции:
${transactions.map(t => `- ${t.category}: ${t.amount}₽ (${t.date})`).join('\n')}

Проанализируй:
1. Паттерны расходов
2. Категории с высокими тратами
3. Возможности экономии
4. Рекомендации по оптимизации

Используй простой язык, структурируй по пунктам.`

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Проанализируй мои расходы и дай рекомендации' }
    ]

    try {
      const response = await this.makeRequest('/chat/completions', {
        model: this.model,
        messages,
        max_tokens: this.maxTokens,
        temperature: this.temperature
      })

      return response.choices[0]?.message?.content || 'Не удалось получить ответ от AI'
    } catch (error) {
      console.error('Ошибка OpenAI API:', error)
      throw error
    }
  }

  async generateSavingsRecommendations(goals: Array<{ title: string; progress: number; targetAmount: number; deadline: string }>): Promise<string> {
    const systemPrompt = `Ты - эксперт по сбережениям и финансовому планированию. Анализируй цели пользователя и дай рекомендации на русском языке.

Цели сбережений:
${goals.map(g => `- ${g.title}: ${g.progress}% к ${g.targetAmount}₽ до ${g.deadline}`).join('\n')}

Дай рекомендации по:
1. Ускорению достижения целей
2. Оптимизации распределения средств
3. Стратегиям сбережений
4. Дополнительным источникам дохода

Используй простой язык, структурируй по пунктам.`

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Помоги мне достичь моих финансовых целей' }
    ]

    try {
      const response = await this.makeRequest('/chat/completions', {
        model: this.model,
        messages,
        max_tokens: this.maxTokens,
        temperature: this.temperature
      })

      return response.choices[0]?.message?.content || 'Не удалось получить ответ от AI'
    } catch (error) {
      console.error('Ошибка OpenAI API:', error)
      throw error
    }
  }

  async chatCompletion(messages: ChatMessage[]): Promise<string> {
    try {
      const response = await this.makeRequest('/chat/completions', {
        model: this.model,
        messages,
        max_tokens: this.maxTokens,
        temperature: this.temperature
      })

      return response.choices[0]?.message?.content || 'Не удалось получить ответ от AI'
    } catch (error) {
      console.error('Ошибка OpenAI API:', error)
      throw error
    }
  }

  async generateInvestmentAdvice(riskProfile: string, investmentAmount: number, timeHorizon: string): Promise<string> {
    const systemPrompt = `Ты - финансовый консультант по инвестициям. Дай рекомендации на русском языке.

Профиль пользователя:
- Отношение к риску: ${riskProfile}
- Сумма для инвестиций: ${investmentAmount}₽
- Временной горизонт: ${timeHorizon}

Дай рекомендации по:
1. Подходящим инвестиционным инструментам
2. Диверсификации портфеля
3. Управлению рисками
4. Долгосрочной стратегии

Используй простой язык, структурируй по пунктам.`

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Помоги мне с инвестиционными решениями' }
    ]

    try {
      const response = await this.makeRequest('/chat/completions', {
        model: this.model,
        messages,
        max_tokens: this.maxTokens,
        temperature: this.temperature
      })

      return response.choices[0]?.message?.content || 'Не удалось получить ответ от AI'
    } catch (error) {
      console.error('Ошибка OpenAI API:', error)
      throw error
    }
  }

  // Метод для получения информации об использовании API
  async getUsageInfo(): Promise<{ totalTokens: number; cost: number }> {
    // Примерная стоимость для GPT-3.5-turbo
    const costPer1kTokens = 0.002 // $0.002 за 1000 токенов
    
    return {
      totalTokens: 0, // В реальном приложении нужно отслеживать
      cost: 0
    }
  }

  // Метод для проверки доступности API
  async testConnection(): Promise<boolean> {
    try {
      await this.makeRequest('/chat/completions', {
        model: this.model,
        messages: [{ role: 'user', content: 'Тест' }],
        max_tokens: 10
      })
      return true
    } catch (error) {
      console.error('Ошибка подключения к OpenAI:', error)
      return false
    }
  }
}

// Создаем единственный экземпляр сервиса
export const openAIService = new OpenAIService()

// Экспортируем типы для использования в других компонентах
export type { OpenAIResponse, ChatMessage, FinancialContext }
