'use client'

import { useState, useEffect, useRef } from 'react'
import { Input } from './input'
import { Label } from './label'
import { cn } from '@/lib/utils'

interface PhoneInputProps {
  id?: string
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
  disabled = false,
  id
}: PhoneInputProps) {
  const [digits, setDigits] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // Инициализация при изменении value
  useEffect(() => {
    if (value && value.startsWith('+7') && value.length > 2) {
      const newDigits = value.slice(2).replace(/\D/g, '')
      setDigits(newDigits)
    } else if (value === '+7' || value === '') {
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    
    // Если пользователь вводит номер, начинающийся с +7, убираем его
    let cleanValue = inputValue
    if (inputValue.startsWith('+7')) {
      cleanValue = inputValue.slice(2)
    }
    
    // Извлекаем только цифры из очищенного значения
    const newDigits = cleanValue.replace(/\D/g, '')
    
    // Ограничиваем до 10 цифр (российский номер без +7)
    const limitedDigits = newDigits.slice(0, 10)
    
    setDigits(limitedDigits)
    
    if (limitedDigits.length > 0) {
      onChange(`+7${limitedDigits}`)
    } else {
      onChange('+7')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Разрешаем навигационные клавиши
    const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter']
    
    // Разрешаем цифры и специальные клавиши
    if (!/^\d$/.test(e.key) && !allowedKeys.includes(e.key) && !e.ctrlKey && !e.metaKey) {
      e.preventDefault()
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
    // При фокусе устанавливаем курсор в конец номера
    if (inputRef.current) {
      const length = inputRef.current.value.length
      inputRef.current.setSelectionRange(length, length)
    }
  }

  const handleBlur = () => {
    // При потере фокуса, если номер неполный, очищаем поле
    if (digits.length < 3) {
      setDigits('')
      onChange('+7')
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
        id={id || "phone-input"}
        name="phone"
        type="tel"
        inputMode="numeric"
        pattern="[0-9+\-\(\)\s]*"
        value={formatDisplayValue(digits)}
        onChange={handleInputChange}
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
        autoComplete="tel"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        data-form-type="phone"
      />
      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  )
}
