'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from './useAuth'
import { usersAPI } from '@/lib/api'
import { isFeatureEnabled } from '@/config/features'

// Страницы, доступные без номера телефона
const ALLOWED_WITHOUT_PHONE = [
  '/',
  '/auth',
  '/add-phone-number'
]

// Страницы авторизации
const AUTH_PAGES = ['/auth']

export function usePhoneNumberGuard() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [isChecking, setIsChecking] = useState(true)
  const [hasPhoneNumber, setHasPhoneNumber] = useState(false)

  useEffect(() => {
    const checkPhoneNumber = async () => {
      // Если feature flag отключен, пропускаем проверку
      if (!isFeatureEnabled('FORCE_PHONE_NUMBER_REDIRECT')) {
        setHasPhoneNumber(true)
        setIsChecking(false)
        return
      }

      // Если пользователь не авторизован, пропускаем проверку
      if (!user) {
        setIsChecking(false)
        return
      }

      // Если страница разрешена без номера телефона, пропускаем проверку
      if (ALLOWED_WITHOUT_PHONE.some(path => pathname === path || pathname.startsWith(path))) {
        setIsChecking(false)
        return
      }

      try {
        // Проверяем профиль пользователя
        const profile = await usersAPI.getProfile()
        
        if (profile.phoneNumber) {
          setHasPhoneNumber(true)
          setIsChecking(false)
        } else {
          // У пользователя нет номера телефона - редиректим на страницу добавления
          setHasPhoneNumber(false)
          setIsChecking(false)
          
          // Если пользователь не на странице добавления номера, редиректим
          if (pathname !== '/add-phone-number') {
            router.push('/add-phone-number')
          }
        }
      } catch (error) {
        console.error('Error checking phone number:', error)
        // В случае ошибки разрешаем доступ (fallback)
        setHasPhoneNumber(true)
        setIsChecking(false)
      }
    }

    if (!authLoading) {
      checkPhoneNumber()
    }
  }, [user, authLoading, pathname, router])

  return {
    isChecking: authLoading || isChecking,
    hasPhoneNumber,
    user
  }
}
