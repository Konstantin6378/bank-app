'use client'

import { useState, useEffect, useRef } from 'react'
import { Input } from './input'
import { Label } from './label'
import { cn } from '@/lib/utils'

interface PhoneInputProps {
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  label?: string
  error?: string
  disabled?: boolean
}

export function PhoneInput({
  value = '',
  onChange,
  placeholder = '+7 (___) ___-__-__',
  className,
  label,
  error,
  disabled = false
}: PhoneInputProps) {
  const [digits, setDigits] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // Инициализация при изменении value
  useEffect(() => {
    if (value && value.startsWith('+7') && value.length > 2) {
      const newDigits = value.slice(2).replace(/\D/g, '')
      setDigits(newDigits)
    } else {
      setDigits('')
    }
  }, [value])

  // Форматирование для отображения
  const formatDisplayValue = (digits: string): string => {
    if (digits.length === 0) return ''
    if (digits.length <= 3) return `+7 (${digits}`
    if (digits.length <= 6) return `+7 (${digits.slice(0, 3)}) ${digits.slice(3)}`
    if (digits.length <= 8) return `+7 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
    return `+7 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 10)}`
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Разрешаем только цифры, backspace, delete, стрелки, Tab и Enter
    if (!/[\d\b\ArrowLeft\ArrowRight\Delete\t\n]/.test(e.key) && !e.ctrlKey && !e.metaKey) {
      e.preventDefault()
    }

    // Обработка ввода цифр
    if (/^\d$/.test(e.key)) {
      e.preventDefault()
      if (digits.length < 10) {
        const newDigits = digits + e.key
        setDigits(newDigits)
        onChange(`+7${newDigits}`)
      }
    }

    // Обработка Backspace
    if (e.key === 'Backspace') {
      e.preventDefault()
      if (digits.length > 0) {
        const newDigits = digits.slice(0, -1)
        setDigits(newDigits)
        if (newDigits.length > 0) {
          onChange(`+7${newDigits}`)
        } else {
          onChange('+7')
        }
      }
    }

    // Обработка Delete
    if (e.key === 'Delete') {
      e.preventDefault()
      if (digits.length > 0) {
        const newDigits = digits.slice(0, -1)
        setDigits(newDigits)
        if (newDigits.length > 0) {
          onChange(`+7${newDigits}`)
        } else {
          onChange('+7')
        }
      }
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pastedText = e.clipboardData.getData('text')
    const newDigits = pastedText.replace(/\D/g, '')
    
    if (newDigits.length > 0 && newDigits.length <= 10) {
      setDigits(newDigits)
      onChange(`+7${newDigits}`)
    }
  }

  const handleFocus = () => {
    // При фокусе ничего не делаем, просто показываем текущее значение
  }

  const handleBlur = () => {
    // При потере фокуса, если номер неполный, очищаем поле
    if (digits.length < 3) {
      setDigits('')
      onChange('')
    }
  }

  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <Label htmlFor="phone-input" className="text-sm font-medium">
          {label}
        </Label>
      )}
      <Input
        ref={inputRef}
        id="phone-input"
        type="tel"
        value={formatDisplayValue(digits)}
        onChange={() => {}} // Отключаем onChange, используем только onKeyDown
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(
          'font-mono',
          error && 'border-red-500 focus:border-red-500 focus:ring-red-500'
        )}
        readOnly // Делаем поле только для чтения, управляем через клавиатуру
      />
      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  )
}
