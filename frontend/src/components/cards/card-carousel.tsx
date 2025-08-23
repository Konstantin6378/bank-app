'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Card as CardType } from '@/types'
import { VirtualCardDisplay } from './virtual-card-display'
import { useRouter } from 'next/navigation'

interface CardCarouselProps {
  cards: CardType[]
  title: string
  emptyMessage: string
}

export function CardCarousel({ cards, title, emptyMessage }: CardCarouselProps) {
  const router = useRouter()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)
  
  // Touch events для свайпов
  const [touchStart, setTouchStart] = useState<{ x: number; y: number; time: number } | null>(null)
  const [touchEnd, setTouchEnd] = useState<{ x: number; y: number; time: number } | null>(null)
  const [isSwipeInProgress, setIsSwipeInProgress] = useState(false)

  // Позиционируем первую карту с показом части следующей
  useEffect(() => {
    if (scrollRef.current && cards.length > 0) {
      // Начинаем с позиции 0, чтобы первая карта была слева, но видна часть следующей
      scrollRef.current.scrollLeft = 0
      checkScrollButtons()
    }
  }, [cards])

  const checkScrollButtons = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
      setCanScrollLeft(scrollLeft > 0)
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1)
    }
  }

  const scrollLeft = () => {
    if (scrollRef.current) {
      const containerWidth = scrollRef.current.clientWidth
      scrollRef.current.scrollBy({ left: -containerWidth, behavior: 'smooth' })
      setTimeout(checkScrollButtons, 300)
    }
  }

  const scrollRight = () => {
    if (scrollRef.current) {
      const containerWidth = scrollRef.current.clientWidth
      scrollRef.current.scrollBy({ left: containerWidth, behavior: 'smooth' })
      setTimeout(checkScrollButtons, 300)
    }
  }

  // Touch handlers для свайпов
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsSwipeInProgress(false)
    setTouchEnd(null)
    setTouchStart({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
      time: Date.now()
    })
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStart) return
    
    const currentTouch = {
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
      time: Date.now()
    }
    
    setTouchEnd(currentTouch)
    
    // Определяем, начался ли свайп
    const distanceX = Math.abs(touchStart.x - currentTouch.x)
    const distanceY = Math.abs(touchStart.y - currentTouch.y)
    
    if (distanceX > 10 && distanceX > distanceY) {
      setIsSwipeInProgress(true)
    }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart || !touchEnd) {
      setIsSwipeInProgress(false)
      return
    }

    const distanceX = touchStart.x - touchEnd.x
    const distanceY = touchStart.y - touchEnd.y
    const timeDiff = touchEnd.time - touchStart.time
    
    // Определяем, это свайп или тап
    const isSwipe = Math.abs(distanceX) > 50 && Math.abs(distanceX) > Math.abs(distanceY) && timeDiff < 500
    
    if (isSwipe) {
      setIsSwipeInProgress(true)
      
      if (distanceX > 0 && canScrollRight) {
        // Свайп влево - прокрутка вправо
        scrollRight()
      } else if (distanceX < 0 && canScrollLeft) {
        // Свайп вправо - прокрутка влево
        scrollLeft()
      }
    }
    
    // Сбрасываем состояние через небольшую задержку для предотвращения клика
    setTimeout(() => {
      setIsSwipeInProgress(false)
      setTouchStart(null)
      setTouchEnd(null)
    }, 100)
  }

  // Обработчик клика по карте с проверкой свайпа
  const handleCardClick = (cardId: string) => {
    if (!isSwipeInProgress) {
      router.push(`/cards/${cardId}`)
    }
  }

  if (cards.length === 0) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          {emptyMessage}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
        <div className="flex space-x-2">
          <button
            onClick={scrollLeft}
            disabled={!canScrollLeft}
            className={`p-2 rounded-full border transition-colors flex items-center justify-center ${
              canScrollLeft
                ? 'border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                : 'border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={scrollRight}
            disabled={!canScrollRight}
            className={`p-2 rounded-full border transition-colors flex items-center justify-center ${
              canScrollRight
                ? 'border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                : 'border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
            }`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      
             <div className="relative">
         {/* Центрирующий контейнер */}
         <div
           ref={scrollRef}
           className="flex overflow-x-auto scrollbar-hide pb-4"
           style={{ 
             scrollbarWidth: 'none', 
             msOverflowStyle: 'none',
             scrollSnapType: 'x mandatory'
           }}
           onScroll={checkScrollButtons}
           onTouchStart={handleTouchStart}
           onTouchMove={handleTouchMove}
           onTouchEnd={handleTouchEnd}
         >
           {cards.map((card, index) => (
             <div 
               key={card.id} 
               className="flex-shrink-0"
               style={{ 
                 scrollSnapAlign: 'center',
                 minWidth: '100%',
                 display: 'flex',
                 justifyContent: 'center'
               }}
             >
               <div className="w-full max-w-[280px] sm:max-w-[320px] md:max-w-[360px]">
               <VirtualCardDisplay
                 card={{
                   cardNumber: card.cardNumber,
                   cvv: card.cvv,
                   expiryDate: card.expiryDate,
                   cardType: card.cardType,
                   name: card.name,
                   cardStyle: card.cardStyle,
                   balance: card.balance || Math.floor(Math.random() * 10000) + 1000
                 }}
                 onClick={() => handleCardClick(card.id)}
               />
               </div>
             </div>
           ))}
         </div>
       </div>
    </div>
  )
}
