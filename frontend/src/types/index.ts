// User types
export interface User {
  id: string
  email: string
  firstName?: string
  lastName?: string
  phoneNumber?: string
  balance: number
  totalBalance?: number // Общий баланс всех счетов
  createdAt: string
  updatedAt: string
}

// Transaction types
export interface Transaction {
  id: string
  userId: string
  type: TransactionType
  amount: number
  description?: string
  categoryId?: string
  category?: Category
  currency: string
  senderAccountId?: string
  receiverAccountId?: string
  createdAt: string
  updatedAt: string
}

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
  TRANSFER = 'TRANSFER',
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
}

// Category types
export interface Category {
  id: string
  name: string
  description?: string
  color: string
  icon?: string
  isSystem: boolean
  transactionCount: number
  createdAt: string
  updatedAt: string
}

export interface CreateCategoryRequest {
  name: string
  description?: string
  color?: string
  icon?: string
}

export interface UpdateCategoryRequest {
  name?: string
  description?: string
  color?: string
  icon?: string
}

// Card types
export interface Card {
  id: string
  userId: string
  cardNumber: string
  cvv: string
  expiryDate: string
  cardType: CardType
  isVirtual: boolean
  name?: string
  spendingLimit?: number
  cardStyle?: CardStyle
  balance?: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export enum CardType {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT',
  VIRTUAL = 'VIRTUAL',
}

// Auth types
export interface AuthResponse {
  access_token: string
  user: User
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  phoneNumber: string
  firstName?: string
  lastName?: string
}

// Transaction request types
export interface CreateTransactionRequest {
  type: TransactionType
  amount: number
  description?: string
  categoryId?: string
  currency?: string
}

export interface CreateCardRequest {
  cardType: CardType
  name?: string
  spendingLimit?: number
  cardStyle?: CardStyle
}

export enum CardStyle {
  MINIMAL = 'MINIMAL',
  PREMIUM = 'PREMIUM',
  NATURE = 'NATURE',
  GAMER = 'GAMER',
  AI = 'AI'
}

// Currency conversion types
export interface ConvertCurrencyRequest {
  fromCurrency: string
  toCurrency: string
  amount: number
}

export interface ConvertCurrencyResponse {
  fromCurrency: string
  toCurrency: string
  originalAmount: number
  convertedAmount: number
  exchangeRate: number
  lastUpdated: string
}

export interface ExchangeRate {
  currency: string
  rate: number
  lastUpdated: string
}

// Account types
export enum AccountType {
  CURRENT = 'CURRENT',
  SAVINGS = 'SAVINGS',
  BUSINESS = 'BUSINESS',
}

export interface Account {
  id: string
  accountNumber: string
  accountType: AccountType
  balance: number
  currency: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  user: {
    id: string
    email: string
    firstName?: string
    lastName?: string
  }
}

export interface CreateAccountRequest {
  accountType: AccountType
  initialBalance?: number
  currency?: string
}

export interface TransferRequest {
  senderAccountId: string
  receiverAccountNumber: string
  amount: number
  description?: string
  currency?: string
}

export interface TransferResponse {
  id: string
  amount: number
  currency: string
  status: string
  senderAccountId: string
  receiverAccountId: string
  description?: string
  createdAt: string
  updatedAt: string
}

// AI Assistant types
export interface SpendingInsight {
  category: string
  currentAmount: number
  previousAmount: number
  change: number
  changePercentage: number
  trend: 'increasing' | 'decreasing' | 'stable'
  avgAmount?: number
  volatility?: number
  spendingPattern?: string
  seasonalFactor?: number
  riskLevel?: 'low' | 'medium' | 'high'
  recommendations?: string[]
}

export interface FinancialAdvice {
  type: 'spending' | 'saving' | 'investment' | 'general' | 'planning' | 'seasonal' | 'emergency'
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  actionable: boolean
  action?: string
  impact?: 'high' | 'medium' | 'low'
  timeframe?: 'immediate' | 'short' | 'medium' | 'long'
  category?: string
}

export interface SpendingForecast {
  category: string
  predictedAmount: number
  confidence: number
  factors: string[]
}

// Savings Goals types
export interface SavingsGoal {
  id: string
  title: string
  description?: string
  targetAmount: number
  currentAmount: number
  currency: string
  deadline?: string
  isActive: boolean
  progress: number
  daysRemaining?: number
  createdAt: string
  updatedAt: string
}

export interface CreateSavingsGoalRequest {
  title: string
  description?: string
  targetAmount: number
  currency?: string
  deadline?: string
}

export interface UpdateSavingsGoalRequest {
  title?: string
  description?: string
  targetAmount?: number
  currency?: string
  deadline?: string
  isActive?: boolean
}

export interface SavingsGoalStats {
  totalGoals: number
  activeGoals: number
  totalSaved: number
  totalTarget: number
  overallProgress: number
}

// Notification types
export interface Notification {
  id: string
  type: 'transaction' | 'balance' | 'card' | 'savings_goal' | 'system' | 'reminder'
  title: string
  message: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  timestamp: string
  read: boolean
  data?: any
}

export interface UserProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  phoneNumber: string
  balance: number
  createdAt: string
  updatedAt: string
}
