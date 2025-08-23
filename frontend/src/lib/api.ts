import axios from 'axios'
import { 
  AuthResponse, 
  LoginRequest, 
  RegisterRequest, 
  User, 
  Transaction, 
  Card,
  CreateTransactionRequest,
  CreateCardRequest,
  ConvertCurrencyRequest,
  ConvertCurrencyResponse,
  ExchangeRate,
  SpendingInsight,
  FinancialAdvice,
  SpendingForecast,
  SavingsGoal,
  CreateSavingsGoalRequest,
  UpdateSavingsGoalRequest,
  SavingsGoalStats,
  Notification,
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
  Account,
  CreateAccountRequest,
  TransferRequest,
  TransferResponse
} from '@/types'

const API_BASE_URL = 'http://192.168.2.4:4000'

// Temporary debug log
console.log('API_BASE_URL:', API_BASE_URL)

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  console.log('🔑 API Request Interceptor:')
  console.log('  - URL:', config.url)
  console.log('  - Method:', config.method)
  console.log('  - Token exists:', !!token)
  console.log('  - Token preview:', token ? `${token.substring(0, 20)}...` : 'none')
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
    console.log('  - Authorization header set:', `Bearer ${token.substring(0, 20)}...`)
  } else {
    console.log('  - No token found in localStorage')
  }
  
  return config
})

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => {
    console.log('✅ API Response Success:', response.config.url, response.status)
    return response
  },
  (error) => {
    console.error('❌ API Response Error:')
    console.error('  - URL:', error.config?.url)
    console.error('  - Status:', error.response?.status)
    console.error('  - Message:', error.response?.data?.message || error.message)
    console.error('  - Headers:', error.config?.headers)
    
    // Не перенаправляем при ошибках входа/регистрации
    if (error.response?.status === 401 && 
        !error.config?.url?.includes('/auth/login') && 
        !error.config?.url?.includes('/auth/register')) {
      console.error('🔒 401 Unauthorized - Clearing auth data')
      localStorage.removeItem('accessToken')
      localStorage.removeItem('user')
              // Use window.location for API interceptor since we can't access Next.js router here
        if (typeof window !== 'undefined') {
          window.location.href = '/'
        }
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', data)
    return response.data
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', data)
    return response.data
  },
}

// Users API
export const usersAPI = {
  getProfile: async (): Promise<User> => {
    const response = await api.get('/users/profile')
    return response.data
  },

  updateProfile: async (data: { firstName?: string; lastName?: string; phoneNumber?: string }): Promise<User> => {
    const response = await api.put('/users/profile', data)
    return response.data
  },

  addPhoneNumber: async (data: { phoneNumber: string }): Promise<User> => {
    const response = await api.post('/users/add-phone-number', data)
    return response.data
  },

  changePassword: async (data: { currentPassword: string; newPassword: string }): Promise<{ message: string }> => {
    const response = await api.post('/users/change-password', data)
    return response.data
  },

  getBalance: async (): Promise<{ balance: number }> => {
    const response = await api.get('/users/balance')
    return response.data
  },

  getStats: async (): Promise<{ stats: { transactionCount: number; cardCount: number; savingsGoalsCount: number } }> => {
    const response = await api.get('/users/stats')
    return response.data
  },
}

// Transactions API
export const transactionsAPI = {
  create: async (data: CreateTransactionRequest): Promise<Transaction> => {
    const response = await api.post('/transactions', data)
    return response.data
  },

  getAll: async (): Promise<Transaction[]> => {
    const response = await api.get('/transactions')
    return response.data
  },

  getById: async (id: string): Promise<Transaction> => {
    const response = await api.get(`/transactions/${id}`)
    return response.data
  },
}

// Cards API
export const cardsAPI = {
  create: async (data: CreateCardRequest): Promise<Card> => {
    const response = await api.post('/cards', data)
    return response.data
  },

  getAll: async (): Promise<Card[]> => {
    const response = await api.get('/cards')
    return response.data
  },

  getById: async (id: string): Promise<Card> => {
    const response = await api.get(`/cards/${id}`)
    return response.data
  },

  deactivate: async (id: string): Promise<Card> => {
    const response = await api.delete(`/cards/${id}`)
    return response.data
  },
}

// Currency API
export const currencyAPI = {
  convert: async (data: ConvertCurrencyRequest): Promise<ConvertCurrencyResponse> => {
    const response = await api.post('/currency/convert', data)
    return response.data
  },

  getLatestRates: async (baseCurrency: string = 'USD'): Promise<ExchangeRate[]> => {
    const response = await api.get(`/currency/rates?base=${baseCurrency}`)
    return response.data
  },

  getSupportedCurrencies: async (): Promise<string[]> => {
    const response = await api.get('/currency/currencies')
    return response.data
  },
}

// AI Assistant API
export const aiAPI = {
  getSpendingInsights: async (): Promise<SpendingInsight[]> => {
    const response = await api.get('/ai/insights')
    return response.data
  },

  getFinancialAdvice: async (): Promise<FinancialAdvice[]> => {
    const response = await api.get('/ai/advice')
    return response.data
  },

  getSpendingForecast: async (): Promise<SpendingForecast[]> => {
    const response = await api.get('/ai/forecast')
    return response.data
  },

  getSavingsTips: async (): Promise<FinancialAdvice[]> => {
    const response = await api.get('/ai/savings-tips')
    return response.data
  },
}

// Accounts API
export const accountsAPI = {
  create: async (data: CreateAccountRequest): Promise<Account> => {
    const response = await api.post('/accounts', data)
    return response.data
  },

  getAll: async (): Promise<Account[]> => {
    console.log('API: Getting all accounts')
    try {
      const response = await api.get('/accounts')
      console.log('API: Get all accounts response:', response.data)
      return response.data
    } catch (error) {
      console.error('API: Get all accounts error:', error)
      throw error
    }
  },

  getById: async (id: string): Promise<Account> => {
    const response = await api.get(`/accounts/${id}`)
    return response.data
  },

  getByNumber: async (accountNumber: string): Promise<Account> => {
    const response = await api.get(`/accounts/number/${accountNumber}`)
    return response.data
  },

  update: async (id: string, data: Partial<Account>): Promise<Account> => {
    const response = await api.put(`/accounts/${id}`, data)
    return response.data
  },

  deactivate: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/accounts/${id}`)
    return response.data
  },

  getBalance: async (id: string): Promise<{ balance: number; currency: string }> => {
    const response = await api.get(`/accounts/${id}/balance`)
    return response.data
  },

  // Получение общего баланса всех счетов пользователя
  getTotalBalance: async (): Promise<{ totalBalance: number; currency: string; accounts: Account[] }> => {
    const response = await api.get('/accounts/total-balance')
    return response.data
  },

  transfer: async (data: TransferRequest): Promise<TransferResponse> => {
    console.log('Making transfer request to:', '/transactions/transfer')
    console.log('Full URL:', `${API_BASE_URL}/transactions/transfer`)
    console.log('Transfer data:', data)
    
    try {
      const response = await api.post('/transactions/transfer', data)
      console.log('Transfer response:', response.data)
      return response.data
    } catch (error: any) {
      console.error('Transfer API error:', error)
      console.error('Error response:', error.response)
      throw error
    }
  },

  getTransferHistory: async (): Promise<any[]> => {
    const response = await api.get('/accounts/transfer/history')
    return response.data
  },

  searchByEmail: async (email: string): Promise<Account[]> => {
    console.log('API: Searching accounts by email:', email)
    try {
      const response = await api.get(`/accounts/search/email/${email}`)
      console.log('API: Email search response:', response.data)
      return response.data
    } catch (error) {
      console.error('API: Email search error:', error)
      throw error
    }
  },

  searchByPhone: async (phoneNumber: string): Promise<Account[]> => {
    console.log('API: Searching accounts by phone:', phoneNumber)
    try {
      const response = await api.get(`/accounts/search/phone/${phoneNumber}`)
      console.log('API: Phone search response:', response.data)
      return response.data
    } catch (error) {
      console.error('API: Phone search error:', error)
      throw error
    }
  },


}

// Savings Goals API
export const savingsAPI = {
  create: async (data: CreateSavingsGoalRequest): Promise<SavingsGoal> => {
    const response = await api.post('/savings', data)
    return response.data
  },

  getAll: async (): Promise<SavingsGoal[]> => {
    const response = await api.get('/savings')
    return response.data
  },

  getById: async (id: string): Promise<SavingsGoal> => {
    const response = await api.get(`/savings/${id}`)
    return response.data
  },

  update: async (id: string, data: UpdateSavingsGoalRequest): Promise<SavingsGoal> => {
    const response = await api.put(`/savings/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    const response = await api.delete(`/savings/${id}`)
    return response.data
  },

  addMoney: async (id: string, amount: number): Promise<SavingsGoal> => {
    const response = await api.post(`/savings/${id}/add`, { amount })
    return response.data
  },

  withdrawMoney: async (id: string, amount: number): Promise<SavingsGoal> => {
    const response = await api.post(`/savings/${id}/withdraw`, { amount })
    return response.data
  },

  getStats: async (): Promise<SavingsGoalStats> => {
    const response = await api.get('/savings/stats')
    return response.data
  },
}

// Categories API
export const categoriesAPI = {
  create: async (data: CreateCategoryRequest): Promise<Category> => {
    const response = await api.post('/categories', data)
    return response.data
  },

  getAll: async (): Promise<Category[]> => {
    const response = await api.get('/categories')
    return response.data
  },

  getById: async (id: string): Promise<Category> => {
    const response = await api.get(`/categories/${id}`)
    return response.data
  },

  update: async (id: string, data: UpdateCategoryRequest): Promise<Category> => {
    const response = await api.put(`/categories/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/categories/${id}`)
  },

  getStats: async () => {
    const response = await api.get('/categories/stats')
    return response.data
  },

  seedSystem: async (): Promise<void> => {
    await api.post('/categories/seed/system')
  },
}

export default api
