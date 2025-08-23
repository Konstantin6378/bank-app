'use client'

import { CardStyle } from '@/types'
import { Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import '@/styles/cards.css'

interface VirtualCardDisplayProps {
  card: {
    cardNumber: string
    cvv: string
    expiryDate: string
    cardType: string
    name?: string
    cardStyle?: CardStyle
    balance?: number
  }
  onClick?: () => void
  showBalance?: boolean
  showDetails?: boolean
  onCopyNumber?: () => void
  onCopyCVV?: () => void
  isProfile?: boolean
}

const getCardStyleConfig = (style: CardStyle = CardStyle.MINIMAL) => {
  // Оптимальный размер изображений: 1280x851 пикселей (соотношение 1.5:1)
  switch (style) {
    case CardStyle.MINIMAL:
      return {
        background: 'bg-gray-200',
        textColor: 'text-gray-800',
        chipColor: 'bg-gray-400',
        image: '/images/cards/minimal.png',
        fallbackBg: 'bg-gray-200'
      }
    case CardStyle.PREMIUM:
      return {
        background: 'bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600',
        textColor: 'text-white',
        chipColor: 'bg-gradient-to-r from-yellow-200 to-yellow-300',
        image: '/images/cards/premium.png',
        fallbackBg: 'bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600'
      }
    case CardStyle.NATURE:
      return {
        background: 'bg-gradient-to-br from-green-400 via-green-500 to-green-600',
        textColor: 'text-white',
        chipColor: 'bg-white/20',
        image: '/images/cards/nature.png',
        fallbackBg: 'bg-gradient-to-br from-green-400 via-green-500 to-green-600'
      }
    case CardStyle.GAMER:
      return {
        background: 'bg-gradient-to-br from-purple-500 via-pink-500 to-red-500',
        textColor: 'text-white',
        chipColor: 'bg-white/20',
        image: '/images/cards/gamer.png',
        fallbackBg: 'bg-gradient-to-br from-purple-500 via-pink-500 to-red-500'
      }
    case CardStyle.AI:
      return {
        background: 'bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600',
        textColor: 'text-white',
        chipColor: 'bg-gradient-to-r from-cyan-200 to-purple-300',
        image: '/images/cards/ai.png',
        fallbackBg: 'bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600'
      }
    default:
      return {
        background: 'bg-gray-200',
        textColor: 'text-gray-800',
        chipColor: 'bg-gray-400',
        image: '/images/cards/minimal.png',
        fallbackBg: 'bg-gray-200'
      }
  }
}

export function VirtualCardDisplay({ 
  card, 
  onClick, 
  showBalance = true, 
  showDetails = false,
  onCopyNumber,
  onCopyCVV,
  isProfile = false
}: VirtualCardDisplayProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const styleConfig = getCardStyleConfig(card.cardStyle)
  
  // Отладочная информация (временно для проверки)
  console.log('🎴 Card style:', card.cardStyle)
  console.log('🖼️ Image path:', styleConfig.image)
  console.log('🎨 Style config:', styleConfig)

  const handleCopy = async (text: string, field: string, callback?: () => void) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
      callback?.()
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const formatCardNumber = (number: string) => {
    // Формат: 16 цифр, 4 группы по 4 с пробелами
    const cleaned = number.replace(/\D/g, '').slice(0, 16)
    return cleaned.replace(/(\d{4})(?=\d)/g, '$1 ').trim()
  }

  const formatExpiryDate = (date: string) => {
    const d = new Date(date)
    return `${d.getMonth() + 1}/${d.getFullYear().toString().slice(-2)}`
  }

  return (
    <div className="space-y-4">
      {/* Card Preview */}
      <div 
        className={`bank-card ${isProfile ? 'bank-card-profile' : (onClick ? 'bank-card-profile' : 'bank-card-list')} ${card.cardStyle?.toLowerCase() || 'minimal'} ${
          onClick ? 'cursor-pointer' : ''
        } relative overflow-hidden`}
        onClick={onClick}
      >
        {/* Background Image or Fallback */}
        <img 
          src={styleConfig.image} 
          alt={`${card.cardStyle} card background`}
          className="absolute inset-0 w-full h-full object-cover object-center"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 2
          }}
          onError={(e) => {
            console.error('❌ Image failed to load:', styleConfig.image)
            console.error('Error details:', e)
            // Hide image and show fallback background
            e.currentTarget.style.display = 'none'
            const parent = e.currentTarget.parentElement
            if (parent) {
              // Находим fallback элемент и показываем его
              const fallback = parent.querySelector('.fallback-bg')
              if (fallback) {
                fallback.classList.add('show')
                console.log('✅ Fallback background activated for:', styleConfig.image)
              }
            }
          }}
          onLoad={(e) => {
            console.log('✅ Image loaded successfully:', styleConfig.image)
            // Убеждаемся, что fallback background скрыт когда изображение загрузилось
            const parent = e.currentTarget.parentElement
            if (parent) {
              const fallback = parent.querySelector('.fallback-bg')
              if (fallback) {
                fallback.classList.remove('show')
                console.log('🔹 Fallback background hidden for:', styleConfig.image)
              }
            }
            // Убеждаемся, что изображение видимо
            e.currentTarget.style.display = 'block'
            e.currentTarget.style.opacity = '1'
          }}
        />
        
        {/* Fallback background (скрыт по умолчанию, показывается только при ошибке загрузки) */}
        <div className={`absolute inset-0 ${styleConfig.background} hidden fallback-bg`} style={{ zIndex: 0 }}></div>

        {/* Card Type */}
        <div className="absolute top-6 right-6 z-10">
          <span className="text-xs font-medium text-white/80 drop-shadow-sm">
            {card.cardType}
          </span>
        </div>

        {/* Card Name - прижат к левому краю с равным удалением от Type Card */}
        {card.name && (
          <div className="absolute top-6 left-6 z-10">
            <span className="text-sm font-medium text-white/90 drop-shadow-sm">
              {card.name}
            </span>
          </div>
        )}

        {/* Chip - убран по требованию пользователя */}

        {/* Card Number - растянут по всей длине карты с правильными отступами и размером, смещен на 26px ниже */}
        <div className="card-number-container">
          <span className="card-number text-white/80 block text-center drop-shadow-sm">
            {formatCardNumber(card.cardNumber)}
          </span>
        </div>

        {/* Expiry Date - с увеличенными отступами */}
        <div className="absolute bottom-10 left-6 z-10">
          <div className="space-y-1">
            <span className="text-xs text-white/70 drop-shadow-sm">
              Действует до
            </span>
            <div className="text-sm font-mono font-medium text-white/80 drop-shadow-sm">
              {formatExpiryDate(card.expiryDate)}
            </div>
          </div>
        </div>

        {/* Balance - убран с карты, будет отображаться только в профиле */}

        {/* Decorative Elements - убраны по требованию пользователя */}
      </div>

      {/* Card Details - показываем только если showDetails = true */}
      {showDetails && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card Number */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Номер карты
            </Label>
            <div className="flex items-center space-x-2">
              <div className="flex-1 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border">
                <span className="font-mono text-gray-900 dark:text-white">
                  {formatCardNumber(card.cardNumber)}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(card.cardNumber, 'number', onCopyNumber)}
                className="flex-shrink-0"
              >
                {copiedField === 'number' ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {/* CVV */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              CVV
            </Label>
            <div className="flex items-center space-x-2">
              <div className="flex-1 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border">
                <span className="font-mono text-gray-900 dark:text-white">
                  {card.cvv}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(card.cvv, 'cvv', onCopyCVV)}
                className="flex-shrink-0"
              >
                {copiedField === 'cvv' ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Expiry Date */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Дата окончания
            </Label>
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border">
              <span className="font-mono text-gray-900 dark:text-white">
                {formatExpiryDate(card.expiryDate)}
              </span>
            </div>
          </div>

          {/* Card Type */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Тип карты
            </Label>
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border">
              <span className="text-gray-900 dark:text-white">
                {card.cardType}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Добавляем Label компонент, если его нет
const Label = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <label className={className}>{children}</label>
)


