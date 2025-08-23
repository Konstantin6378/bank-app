'use client'

import { Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PasswordStrengthProps {
  password: string
  className?: string
}

interface PasswordRequirement {
  label: string
  test: (password: string) => boolean
}

const requirements: PasswordRequirement[] = [
  {
    label: 'Минимум 8 символов',
    test: (password: string) => password.length >= 8
  },
  {
    label: 'Содержит заглавную букву (A-Z)',
    test: (password: string) => /[A-Z]/.test(password)
  },
  {
    label: 'Содержит строчную букву (a-z)',
    test: (password: string) => /[a-z]/.test(password)
  },
  {
    label: 'Содержит цифру (0-9)',
    test: (password: string) => /[0-9]/.test(password)
  },
  {
    label: 'Содержит специальный символ (!@#$%^&*)',
    test: (password: string) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
  }
]

export function PasswordStrength({ password, className }: PasswordStrengthProps) {
  const getStrengthLevel = () => {
    const passedRequirements = requirements.filter(req => req.test(password)).length
    if (passedRequirements <= 1) return 'weak'
    if (passedRequirements <= 3) return 'medium'
    if (passedRequirements <= 4) return 'strong'
    return 'very-strong'
  }

  const getStrengthColor = (level: string) => {
    switch (level) {
      case 'weak': return 'bg-red-500'
      case 'medium': return 'bg-yellow-500'
      case 'strong': return 'bg-blue-500'
      case 'very-strong': return 'bg-green-500'
      default: return 'bg-gray-300'
    }
  }

  const getStrengthText = (level: string) => {
    switch (level) {
      case 'weak': return 'Слабый'
      case 'medium': return 'Средний'
      case 'strong': return 'Сильный'
      case 'very-strong': return 'Очень сильный'
      default: return 'Очень слабый'
    }
  }

  const strengthLevel = getStrengthLevel()
  const passedCount = requirements.filter(req => req.test(password)).length

  return (
    <div className={cn('space-y-3', className)}>
      {/* Индикатор силы пароля */}
      {password && (
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Сила пароля:
            </span>
            <span className={cn(
              'text-sm font-medium',
              strengthLevel === 'weak' && 'text-red-600',
              strengthLevel === 'medium' && 'text-yellow-600',
              strengthLevel === 'strong' && 'text-blue-600',
              strengthLevel === 'very-strong' && 'text-green-600'
            )}>
              {getStrengthText(strengthLevel)}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={cn(
                'h-2 rounded-full transition-all duration-300',
                getStrengthColor(strengthLevel)
              )}
              style={{ width: `${(passedCount / requirements.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Требования к паролю */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Требования к паролю:
        </p>
        <div className="space-y-1">
          {requirements.map((requirement, index) => {
            const isPassed = requirement.test(password)
            return (
              <div key={index} className="flex items-center space-x-2">
                <div className={cn(
                  'flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center',
                  isPassed 
                    ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400' 
                    : 'bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500'
                )}>
                  {isPassed ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <X className="w-3 h-3" />
                  )}
                </div>
                <span className={cn(
                  'text-xs',
                  isPassed 
                    ? 'text-green-600 dark:text-green-400' 
                    : 'text-gray-500 dark:text-gray-400'
                )}>
                  {requirement.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// Функция для проверки силы пароля
export function validatePasswordStrength(password: string): { isValid: boolean; message?: string } {
  if (!password) {
    return { isValid: false, message: 'Пароль не может быть пустым' }
  }

  const passedRequirements = requirements.filter(req => req.test(password))
  
  if (passedRequirements.length < requirements.length) {
    return { 
      isValid: false, 
      message: `Пароль должен соответствовать всем требованиям (выполнено ${passedRequirements.length} из ${requirements.length})` 
    }
  }

  return { isValid: true }
}

