'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PhoneInput } from '@/components/ui/phone-input'
import { AlertCircle, Phone } from 'lucide-react'
import { useTranslation } from '@/locales'
import { useLanguage } from '@/hooks/useLanguage'
import { usersAPI } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/components/ui/toast'

interface PhoneNumberRequiredProps {
  onPhoneNumberAdded: () => void
}

export function PhoneNumberRequired({ onPhoneNumberAdded }: PhoneNumberRequiredProps) {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const { updateUser } = useAuth()
  const { addToast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!phoneNumber) {
      setError(t('profile.phoneNumberRequired'))
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const updatedUser = await usersAPI.addPhoneNumber({ phoneNumber })
      updateUser(updatedUser)
      
      // Показываем уведомление об успехе
      addToast('success', 'Номер телефона добавлен', 'Номер телефона успешно добавлен в ваш профиль', 3000)
      
      // Небольшая задержка для обновления состояния
      setTimeout(() => {
        onPhoneNumberAdded()
      }, 1000)
    } catch (error: any) {
      let errorMessage = t('common.error')
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.response?.status === 409) {
        errorMessage = t('profile.phoneNumberAlreadyExists')
      }
      
      setError(errorMessage)
      // Показываем уведомление об ошибке
      addToast('error', 'Ошибка', errorMessage, 5000)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-200 dark:border-yellow-700 shadow-lg">
      <CardHeader className="text-center">
        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-yellow-100 to-orange-100 dark:from-yellow-800 to-orange-800 rounded-full flex items-center justify-center mb-4">
          <Phone className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
        </div>
        <CardTitle className="text-xl text-yellow-800 dark:text-yellow-200 font-bold">
          {t('profile.phoneNumberRequired')}
        </CardTitle>
        <CardDescription className="text-yellow-600 dark:text-yellow-400 text-sm leading-relaxed">
          {t('profile.phoneNumberDescription')}
        </CardDescription>
        
        {/* Дополнительная информация */}
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-md">
          <div className="flex items-start space-x-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
            <div className="text-left">
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                Зачем нужен номер телефона?
              </p>
              <ul className="text-xs text-blue-600 dark:text-blue-400 mt-1 space-y-1">
                <li>• Безопасность аккаунта</li>
                <li>• Восстановление доступа</li>
                <li>• Уведомления о транзакциях</li>
                <li>• Подтверждение операций</li>
              </ul>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <PhoneInput
              value={phoneNumber}
              onChange={setPhoneNumber}
              placeholder="+7 (___) ___-__-__"
              label=""
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
              Введите номер в российском формате: +7XXXXXXXXXX
            </p>
          </div>

          {error && (
            <div className="flex items-center space-x-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-md">
              <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <Button 
            type="submit" 
            className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white font-medium py-3 transition-all duration-200 transform hover:scale-105"
            disabled={isSubmitting || !phoneNumber || phoneNumber.length < 12 || phoneNumber === '+7'}
          >
            {isSubmitting ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>{t('common.updating')}</span>
              </div>
            ) : (
              <span>Добавить номер телефона</span>
            )}
          </Button>
          
          {phoneNumber && (phoneNumber.length < 12 || phoneNumber === '+7') && (
            <p className="text-xs text-yellow-400 text-center">
              Номер должен содержать 10 цифр после +7
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
