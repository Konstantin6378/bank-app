'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { User, AuthResponse, AccountType } from '@/types'
import { authAPI, accountsAPI } from '@/lib/api'
import { useRouter } from 'next/navigation'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, phoneNumber: string, firstName?: string, lastName?: string) => Promise<void>
  logout: () => void
  updateUser: (userData: Partial<User>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check if user is logged in on mount
    const token = localStorage.getItem('accessToken')
    const userData = localStorage.getItem('user')
    
    console.log('🔐 AuthProvider useEffect:')
    console.log('  - Token exists:', !!token)
    console.log('  - User data exists:', !!userData)
    console.log('  - Token preview:', token ? `${token.substring(0, 20)}...` : 'none')
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData)
        console.log('  - User parsed successfully:', parsedUser.email)
        setUser(parsedUser)
      } catch (error) {
        console.error('Error parsing user data:', error)
        localStorage.removeItem('accessToken')
        localStorage.removeItem('user')
        // Redirect to home if user data is corrupted
        router.push('/')
      }
    } else {
      console.log('  - No auth data found, user not logged in')
    }
    
    setIsLoading(false)
  }, [router])

  const login = async (email: string, password: string) => {
    try {
      console.log('🔐 Login attempt for:', email)
      const response: AuthResponse = await authAPI.login({ email, password })
      
      console.log('🔐 Login successful:')
      console.log('  - Access token received:', !!response.access_token)
      console.log('  - User data received:', !!response.user)
      
      localStorage.setItem('accessToken', response.access_token)
      localStorage.setItem('user', JSON.stringify(response.user))
      
      setUser(response.user)
      console.log('  - Auth data saved to localStorage')
      
    } catch (error: any) {
      console.error('Login error:', error)
      
      // Логируем детали ошибки для отладки
      if (error.response) {
        console.error('  - Status:', error.response.status)
        console.error('  - Data:', error.response.data)
        console.error('  - Headers:', error.response.headers)
        
        // Возвращаем детали ошибки для обработки в форме
        throw {
          status: error.response.status,
          message: error.response.data?.message || 'Ошибка входа',
          data: error.response.data
        }
      } else if (error.request) {
        console.error('  - Request made but no response received')
        throw { message: 'Сервер не отвечает. Проверьте подключение к интернету.' }
      } else {
        console.error('  - Error setting up request:', error.message)
        throw { message: 'Ошибка при отправке запроса.' }
      }
    }
  }

  const register = async (email: string, password: string, phoneNumber: string, firstName?: string, lastName?: string) => {
    try {
      console.log('🔐 Registration attempt for:', email)
      
      // 1. Регистрируем пользователя
      const response: AuthResponse = await authAPI.register({ 
        email, 
        password, 
        phoneNumber,
        firstName, 
        lastName
      })
      
      console.log('🔐 Registration successful:')
      console.log('  - Access token received:', !!response.access_token)
      console.log('  - User data received:', !!response.user)
      
      // Сохраняем токен и данные пользователя
      localStorage.setItem('accessToken', response.access_token)
      localStorage.setItem('user', JSON.stringify(response.user))
      
      setUser(response.user)
      
      // 2. Автоматически создаем банковский счет для нового пользователя
      try {
        console.log('🏦 Creating default bank account for new user')
        const accountResponse = await accountsAPI.create({
          accountType: AccountType.CURRENT,
          currency: 'USD',
          initialBalance: 0
        })
        
        console.log('🏦 Default account created successfully:', accountResponse)
        
        // Обновляем пользователя с информацией о счете
        const updatedUser = { ...response.user, hasAccount: true }
        setUser(updatedUser)
        localStorage.setItem('user', JSON.stringify(updatedUser))
        
      } catch (accountError) {
        console.error('🏦 Failed to create default account:', accountError)
        // Не прерываем регистрацию, если не удалось создать счет
        // Пользователь сможет создать его позже вручную
      }
      
    } catch (error) {
      console.error('Register error:', error)
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('user')
    setUser(null)
    // Redirect to home page after logout using Next.js router
    router.push('/')
  }

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData }
      setUser(updatedUser)
      localStorage.setItem('user', JSON.stringify(updatedUser))
    }
  }

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
