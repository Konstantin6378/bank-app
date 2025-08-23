'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

interface UseOptimizedAPIOptions<T> {
  initialData?: T
  cacheTime?: number
  debounceTime?: number
  retryCount?: number
  retryDelay?: number
}

interface CacheItem<T> {
  data: T
  timestamp: number
  expiresAt: number
}

export function useOptimizedAPI<T>(
  apiCall: () => Promise<T>,
  options: UseOptimizedAPIOptions<T> = {}
) {
  const {
    initialData,
    cacheTime = 5 * 60 * 1000, // 5 минут
    debounceTime = 300,
    retryCount = 3,
    retryDelay = 1000
  } = options

  const [data, setData] = useState<T | undefined>(initialData)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [retryAttempts, setRetryAttempts] = useState(0)
  
  const cacheRef = useRef<Map<string, CacheItem<T>>>(new Map())
  const debounceTimerRef = useRef<NodeJS.Timeout>()
  const abortControllerRef = useRef<AbortController>()

  // Генерация ключа кеша
  const getCacheKey = useCallback(() => {
    return apiCall.toString()
  }, [apiCall])

  // Проверка кеша
  const getCachedData = useCallback((key: string): T | null => {
    const cached = cacheRef.current.get(key)
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data
    }
    if (cached) {
      cacheRef.current.delete(key)
    }
    return null
  }, [])

  // Сохранение в кеш
  const setCachedData = useCallback((key: string, data: T) => {
    cacheRef.current.set(key, {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + cacheTime
    })
  }, [cacheTime])

  // Очистка устаревшего кеша
  const cleanupCache = useCallback(() => {
    const now = Date.now()
    cacheRef.current.forEach((item, key) => {
      if (now > item.expiresAt) {
        cacheRef.current.delete(key)
      }
    })
  }, [])

  // Основная функция загрузки данных
  const fetchData = useCallback(async (forceRefresh = false) => {
    const cacheKey = getCacheKey()
    
    // Проверяем кеш если не принудительное обновление
    if (!forceRefresh) {
      const cached = getCachedData(cacheKey)
      if (cached) {
        setData(cached)
        return
      }
    }

    // Отменяем предыдущий запрос
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    // Создаем новый AbortController
    abortControllerRef.current = new AbortController()

    setIsLoading(true)
    setError(null)

    try {
      const result = await apiCall()
      
      // Проверяем что запрос не был отменен
      if (!abortControllerRef.current.signal.aborted) {
        setData(result)
        setCachedData(cacheKey, result)
        setRetryAttempts(0)
      }
    } catch (err: any) {
      if (!abortControllerRef.current.signal.aborted) {
        const errorMessage = err.message || 'Произошла ошибка при загрузке данных'
        setError(errorMessage)
        
        // Попытка повтора при ошибке
        if (retryAttempts < retryCount) {
          setTimeout(() => {
            setRetryAttempts(prev => prev + 1)
            fetchData(forceRefresh)
          }, retryDelay)
        }
      }
    } finally {
      if (!abortControllerRef.current.signal.aborted) {
        setIsLoading(false)
      }
    }
  }, [apiCall, getCacheKey, getCachedData, setCachedData, retryAttempts, retryCount, retryDelay])

  // Debounced версия fetchData
  const debouncedFetch = useCallback((forceRefresh = false) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }
    
    debounceTimerRef.current = setTimeout(() => {
      fetchData(forceRefresh)
    }, debounceTime)
  }, [fetchData, debounceTime])

  // Принудительное обновление
  const refresh = useCallback(() => {
    fetchData(true)
  }, [fetchData])

  // Очистка при размонтировании
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  // Периодическая очистка кеша
  useEffect(() => {
    const interval = setInterval(cleanupCache, cacheTime)
    return () => clearInterval(interval)
  }, [cleanupCache, cacheTime])

  return {
    data,
    isLoading,
    error,
    retryAttempts,
    fetchData: debouncedFetch,
    refresh,
    clearCache: () => cacheRef.current.clear()
  }
}
