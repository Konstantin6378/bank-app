'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, Zap } from 'lucide-react'

interface PageLoaderProps {
  isLoading: boolean
  title?: string
  description?: string
  children: React.ReactNode
  skeleton?: React.ReactNode
  showInstantly?: boolean
}

export function PageLoader({ 
  isLoading, 
  title, 
  description, 
  children, 
  skeleton,
  showInstantly = true 
}: PageLoaderProps) {
  const [showContent, setShowContent] = useState(!isLoading)
  const [showSkeleton, setShowSkeleton] = useState(isLoading)

  useEffect(() => {
    if (!isLoading) {
      // Плавный переход от скелетона к контенту
      const timer = setTimeout(() => {
        setShowContent(true)
        setShowSkeleton(false)
      }, 100)
      return () => clearTimeout(timer)
    } else {
      setShowContent(false)
      setShowSkeleton(true)
    }
  }, [isLoading])

  // Если нужно показать страницу мгновенно
  if (showInstantly && isLoading) {
    return (
      <div className="min-h-screen">
        {/* Заголовок страницы показываем сразу */}
        {(title || description) && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            {title && (
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {title}
              </h1>
            )}
            {description && (
              <p className="text-gray-600 dark:text-gray-400">
                {description}
              </p>
            )}
          </motion.div>
        )}

        {/* Показываем скелетон или контент */}
        <AnimatePresence mode="wait">
          {showSkeleton && skeleton ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {skeleton}
            </motion.div>
          ) : showContent ? (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              {children}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    )
  }

  // Обычная загрузка с полноэкранным лоадером
  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <motion.div
          key="loader"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="min-h-screen flex items-center justify-center"
        >
          <div className="text-center space-y-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Loader2 className="h-8 w-8 text-blue-600 mx-auto" />
            </motion.div>
            
            {title && (
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Загрузка {title}...
              </h2>
            )}
            
            {description && (
              <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md">
                {description}
              </p>
            )}
            
            <div className="flex items-center justify-center space-x-2 text-xs text-gray-500">
              <Zap className="h-3 w-3" />
              <span>Подготавливаем данные...</span>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Компонент для прогрессивной загрузки секций
interface ProgressiveLoaderProps {
  isLoading: boolean
  children: React.ReactNode
  skeleton?: React.ReactNode
  delay?: number
}

export function ProgressiveLoader({ 
  isLoading, 
  children, 
  skeleton, 
  delay = 0 
}: ProgressiveLoaderProps) {
  const [showContent, setShowContent] = useState(!isLoading)

  useEffect(() => {
    if (!isLoading) {
      const timer = setTimeout(() => {
        setShowContent(true)
      }, delay)
      return () => clearTimeout(timer)
    } else {
      setShowContent(false)
    }
  }, [isLoading, delay])

  return (
    <AnimatePresence mode="wait">
      {!showContent && skeleton ? (
        <motion.div
          key="skeleton"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {skeleton}
        </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: delay / 1000 }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Мини-лоадер для кнопок и небольших элементов
export function MiniLoader({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
    >
      <Loader2 className={className} />
    </motion.div>
  )
}
