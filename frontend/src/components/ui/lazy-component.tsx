'use client'

import { lazy, Suspense, ComponentType, useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface LazyComponentProps {
  fallback?: React.ReactNode
  delay?: number
  className?: string
}

// Упрощенная обертка для ленивой загрузки компонентов
export function createLazyComponent<T>(
  importFn: () => Promise<{ default: ComponentType<T> }>,
  fallback?: React.ReactNode
) {
  const LazyComponent = lazy(importFn)

  return function LazyWrapper(props: any) {
    const { fallback: customFallback, delay = 0, className, ...componentProps } = props

    const defaultFallback = (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`flex items-center justify-center p-8 ${className || ''}`}
      >
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      </motion.div>
    )

    return (
      <Suspense fallback={customFallback || fallback || defaultFallback}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: delay / 1000 }}
        >
          <LazyComponent {...componentProps} />
        </motion.div>
      </Suspense>
    )
  }
}

// Компонент для отложенной загрузки с пересечением viewport
export function LazyIntersectionComponent({
  children,
  fallback,
  rootMargin = '50px',
  threshold = 0.1,
  className
}: {
  children: React.ReactNode
  fallback?: React.ReactNode
  rootMargin?: string
  threshold?: number
  className?: string
}) {
  const [isVisible, setIsVisible] = useState(false)
  const [hasLoaded, setHasLoaded] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasLoaded) {
          setIsVisible(true)
          setHasLoaded(true)
        }
      },
      {
        rootMargin,
        threshold
      }
    )

    const currentRef = ref.current
    if (currentRef) {
      observer.observe(currentRef)
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef)
      }
    }
  }, [rootMargin, threshold, hasLoaded])

  return (
    <div ref={ref} className={className}>
      {isVisible ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      ) : (
        fallback || (
          <div className="flex items-center justify-center p-8">
            <div className="animate-pulse bg-muted rounded h-32 w-full" />
          </div>
        )
      )}
    </div>
  )
}

// Хук для отложенной загрузки
export function useLazyLoad(threshold = 0.1, rootMargin = '50px') {
  const [isVisible, setIsVisible] = useState(false)
  const [hasLoaded, setHasLoaded] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasLoaded) {
          setIsVisible(true)
          setHasLoaded(true)
        }
      },
      {
        rootMargin,
        threshold
      }
    )

    const currentRef = ref.current
    if (currentRef) {
      observer.observe(currentRef)
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef)
      }
    }
  }, [rootMargin, threshold, hasLoaded])

  return { ref, isVisible, hasLoaded }
}

// Компонент для предзагрузки при hover
export function PreloadOnHover({
  children,
  preloadFn,
  delay = 300
}: {
  children: React.ReactNode
  preloadFn: () => void
  delay?: number
}) {
  const timeoutRef = useRef<NodeJS.Timeout>()

  const handleMouseEnter = () => {
    timeoutRef.current = setTimeout(preloadFn, delay)
  }

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
  }

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return (
    <div onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      {children}
    </div>
  )
}
