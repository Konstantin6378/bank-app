'use client'

import { useState } from 'react'
import { CardStyle } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { 
  Minus, 
  Sparkles, 
  Leaf, 
  Gamepad2, 
  Brain 
} from 'lucide-react'

interface CardStyleSelectorProps {
  selectedStyle: CardStyle
  onStyleChange: (style: CardStyle) => void
}

const cardStyles = [
  {
    id: CardStyle.MINIMAL,
    name: 'Минимализм',
    description: 'Простой и элегантный дизайн',
    icon: Minus,
    image: '/images/cards/minimal.png',
    preview: (
              <div className="w-full h-24 rounded-lg relative overflow-hidden bg-gray-100 card-style-preview">
        <img 
          src="/images/cards/minimal.png" 
          alt="Минимализм"
          className="w-full h-full object-cover rounded-lg"
          onError={(e) => {
            // Fallback to gradient if image not found
            e.currentTarget.style.display = 'none'
            if (e.currentTarget.parentElement) {
              e.currentTarget.parentElement.classList.add('bg-gray-200')
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300 rounded-lg opacity-0 fallback-bg"></div>
      </div>
    )
  },
  {
    id: CardStyle.PREMIUM,
    name: 'Премиум',
    description: 'Элегантный золотой дизайн',
    icon: Sparkles,
    image: '/images/cards/premium.png',
    preview: (
              <div className="w-full h-24 rounded-lg relative overflow-hidden bg-yellow-100 card-style-preview">
        <img 
          src="/images/cards/premium.png" 
          alt="Премиум"
          className="w-full h-full object-cover rounded-lg"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
            if (e.currentTarget.parentElement) {
              e.currentTarget.parentElement.classList.add('bg-gradient-to-br', 'from-yellow-400', 'via-yellow-500', 'to-yellow-600')
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 rounded-lg opacity-0 fallback-bg"></div>
      </div>
    )
  },
  {
    id: CardStyle.NATURE,
    name: 'Природа',
    description: 'Свежий зеленый градиент',
    icon: Leaf,
    image: '/images/cards/nature.png',
    preview: (
              <div className="w-full h-24 rounded-lg relative overflow-hidden bg-green-100 card-style-preview">
        <img 
          src="/images/cards/nature.png" 
          alt="Природа"
          className="w-full h-full object-cover rounded-lg"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
            if (e.currentTarget.parentElement) {
              e.currentTarget.parentElement.classList.add('bg-gradient-to-br', 'from-green-400', 'via-green-500', 'to-green-600')
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-green-400 via-green-500 to-green-600 rounded-lg opacity-0 fallback-bg"></div>
      </div>
    )
  },
  {
    id: CardStyle.GAMER,
    name: 'Геймерский',
    description: 'Яркий неоновый дизайн',
    icon: Gamepad2,
    image: '/images/cards/gamer.png',
    preview: (
              <div className="w-full h-24 rounded-lg relative overflow-hidden bg-purple-100 card-style-preview">
        <img 
          src="/images/cards/gamer.png" 
          alt="Геймерский"
          className="w-full h-full object-cover rounded-lg"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
            if (e.currentTarget.parentElement) {
              e.currentTarget.parentElement.classList.add('bg-gradient-to-br', 'from-purple-500', 'via-pink-500', 'to-red-500')
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 rounded-lg opacity-0 fallback-bg"></div>
      </div>
    )
  },
  {
    id: CardStyle.AI,
    name: 'AI',
    description: 'Футуристический дизайн с эффектами',
    icon: Brain,
    image: '/images/cards/ai.png',
    preview: (
              <div className="w-full h-24 rounded-lg relative overflow-hidden bg-cyan-100 card-style-preview">
        <img 
          src="/images/cards/ai.png" 
          alt="AI"
          className="w-full h-full object-cover rounded-lg"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
            if (e.currentTarget.parentElement) {
              e.currentTarget.parentElement.classList.add('bg-gradient-to-br', 'from-cyan-400', 'via-blue-500', 'to-purple-600')
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-lg opacity-0 fallback-bg"></div>
      </div>
    )
  }
]

export function CardStyleSelector({ selectedStyle, onStyleChange }: CardStyleSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-2 sm:gap-3 md:gap-4">
        {cardStyles.map((style) => {
          const IconComponent = style.icon
          const isSelected = selectedStyle === style.id
          
          return (
            <Card
              key={style.id}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                isSelected 
                  ? 'border-2 border-blue-500 shadow-lg bg-blue-50 dark:bg-blue-900/20' 
                  : 'border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600'
              }`}
              onClick={() => {
                console.log('CardStyleSelector: Selected style:', style.id) // Debug log
                onStyleChange(style.id)
              }}
            >
              <CardContent className="p-3 sm:p-4">
                {/* Мобильная версия: только карта */}
                <div className="block sm:hidden">
                  <div className="flex justify-center">
                    <div className="w-full max-w-[280px]">
                      {style.preview}
                    </div>
                  </div>
                </div>
                
                {/* Планшеты и выше: полная версия с иконкой, названием и описанием */}
                <div className="hidden sm:flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    {style.preview}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <IconComponent className={`h-4 w-4 ${
                        isSelected ? 'text-blue-600' : 'text-gray-600'
                      }`} />
                      <h3 className={`font-medium ${
                        isSelected 
                          ? 'text-blue-900 dark:text-blue-100' 
                          : 'text-gray-900 dark:text-white'
                      }`}>
                        {style.name}
                      </h3>
                    </div>
                    <p className={`text-sm ${
                      isSelected 
                        ? 'text-blue-700 dark:text-blue-300' 
                        : 'text-gray-600 dark:text-gray-400'
                    }`}>
                      {style.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
