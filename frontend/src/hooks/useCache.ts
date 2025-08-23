'use client'

import { useState, useEffect, useCallback } from 'react'

interface CacheEntry<T> {
  data: T
  timestamp: number
  expiry: number
}

interface CacheOptions {
  ttl?: number // Time to live in milliseconds (default: 5 minutes)
  staleWhileRevalidate?: boolean // Return stale data while fetching fresh (default: true)
}

class SimpleCache {
  private cache = new Map<string, CacheEntry<any>>()
  private maxSize = 50 // Maximum number of cache entries

  set<T>(key: string, data: T, ttl: number = 5 * 60 * 1000): void {
    // Remove oldest entries if cache is full
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value
      if (oldestKey) {
        this.cache.delete(oldestKey)
      }
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiry: Date.now() + ttl
    })
  }

  get<T>(key: string): { data: T | null; isStale: boolean } {
    const entry = this.cache.get(key)
    
    if (!entry) {
      return { data: null, isStale: false }
    }

    const now = Date.now()
    const isExpired = now > entry.expiry
    const isStale = now > entry.timestamp + (entry.expiry - entry.timestamp) / 2 // Считаем stale после половины TTL

    if (isExpired) {
      this.cache.delete(key)
      return { data: null, isStale: false }
    }

    return { data: entry.data, isStale }
  }

  has(key: string): boolean {
    const entry = this.cache.get(key)
    if (!entry) return false
    
    if (Date.now() > entry.expiry) {
      this.cache.delete(key)
      return false
    }
    
    return true
  }

  delete(key: string): void {
    this.cache.delete(key)
  }

  clear(): void {
    this.cache.clear()
  }

  // Получить все ключи для отладки
  keys(): string[] {
    return Array.from(this.cache.keys())
  }
}

// Глобальный экземпляр кеша
const globalCache = new SimpleCache()

export function useCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: CacheOptions = {}
) {
  const { ttl = 5 * 60 * 1000, staleWhileRevalidate = true } = options
  
  const [data, setData] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isStale, setIsStale] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const fetchData = useCallback(async (bypassCache = false) => {
    try {
      setError(null)
      
      if (!bypassCache) {
        const cached = globalCache.get<T>(key)
        if (cached.data) {
          setData(cached.data)
          setIsStale(cached.isStale)
          
          // Если данные не устарели или не используем SWR, возвращаем кешированные данные
          if (!cached.isStale || !staleWhileRevalidate) {
            setIsLoading(false)
            return cached.data
          }
        }
      }

      setIsLoading(true)
      const freshData = await fetcher()
      
      // Сохраняем в кеш
      globalCache.set(key, freshData, ttl)
      
      setData(freshData)
      setIsStale(false)
      setIsLoading(false)
      
      return freshData
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'))
      setIsLoading(false)
      throw err
    }
  }, [key, fetcher, ttl, staleWhileRevalidate])

  const mutate = useCallback(async (newData?: T) => {
    if (newData !== undefined) {
      // Оптимистичное обновление
      setData(newData)
      globalCache.set(key, newData, ttl)
    } else {
      // Перезагрузка данных
      await fetchData(true)
    }
  }, [key, ttl, fetchData])

  const invalidate = useCallback(() => {
    globalCache.delete(key)
    setData(null)
    setIsStale(false)
  }, [key])

  // Загружаем данные при монтировании или изменении ключа
  useEffect(() => {
    fetchData()
  }, [fetchData])

  return {
    data,
    isLoading,
    isStale,
    error,
    mutate,
    invalidate,
    refetch: () => fetchData(true)
  }
}

// Хук для предзагрузки данных
export function usePrefetch() {
  const prefetch = useCallback(<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = 5 * 60 * 1000
  ) => {
    // Проверяем, есть ли уже данные в кеше
    if (!globalCache.has(key)) {
      // Запускаем загрузку в фоне
      fetcher()
        .then(data => {
          globalCache.set(key, data, ttl)
        })
        .catch(err => {
          console.warn(`Prefetch failed for key "${key}":`, err)
        })
    }
  }, [])

  return { prefetch }
}

// Хук для управления глобальным кешем
export function useCacheManager() {
  const clearCache = useCallback(() => {
    globalCache.clear()
  }, [])

  const getCacheKeys = useCallback(() => {
    return globalCache.keys()
  }, [])

  const deleteCacheKey = useCallback((key: string) => {
    globalCache.delete(key)
  }, [])

  return {
    clearCache,
    getCacheKeys,
    deleteCacheKey
  }
}

export default globalCache
