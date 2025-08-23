'use client'

import { PhoneNumberRequired } from '@/components/profile/phone-number-required'
import { usePhoneNumberGuard } from '@/hooks/usePhoneNumberGuard'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function AddPhoneNumberPage() {
  const { isChecking, hasPhoneNumber, user } = usePhoneNumberGuard()
  const router = useRouter()

  useEffect(() => {
    // Если у пользователя уже есть номер телефона, редиректим на главную
    if (!isChecking && hasPhoneNumber) {
      router.push('/')
    }
  }, [isChecking, hasPhoneNumber, router])

  // Если пользователь не авторизован, редиректим на главную
  if (!isChecking && !user) {
    router.push('/')
    return null
  }

  // Если проверяем или у пользователя уже есть номер, показываем загрузку
  if (isChecking || hasPhoneNumber) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <PhoneNumberRequired onPhoneNumberAdded={() => router.push('/')} />
    </div>
  )
}




