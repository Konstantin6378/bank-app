'use client'

import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  )
}

// Скелетон для карточки
function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-lg border bg-card text-card-foreground shadow-sm", className)}>
      <div className="p-6 space-y-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  )
}

// Скелетон для графика
function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-lg border bg-card text-card-foreground shadow-sm", className)}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-8 w-24" />
        </div>
        <Skeleton className="h-3 w-2/3 mb-6" />
        <div className="space-y-2">
          <div className="flex justify-between">
            <Skeleton className="h-2 w-8" />
            <Skeleton className="h-2 w-8" />
            <Skeleton className="h-2 w-8" />
            <Skeleton className="h-2 w-8" />
            <Skeleton className="h-2 w-8" />
          </div>
          <div className="relative h-[200px] bg-muted/20 rounded">
            <div className="absolute inset-4">
              {/* Имитация столбчатого графика */}
              <div className="flex items-end justify-between h-full">
                <Skeleton className="h-3/4 w-8" />
                <Skeleton className="h-1/2 w-8" />
                <Skeleton className="h-full w-8" />
                <Skeleton className="h-2/3 w-8" />
                <Skeleton className="h-1/3 w-8" />
                <Skeleton className="h-4/5 w-8" />
                <Skeleton className="h-1/2 w-8" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Скелетон для списка транзакций
function TransactionListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center space-x-3 p-3 rounded-lg border bg-card">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-5 w-20" />
        </div>
      ))}
    </div>
  )
}

// Скелетон для AI чата
function AiChatSkeleton() {
  return (
    <div className="space-y-4">
      {/* Сообщения */}
      <div className="space-y-3">
        {/* Сообщение пользователя */}
        <div className="flex justify-end">
          <div className="max-w-xs lg:max-w-md">
            <Skeleton className="h-12 w-full rounded-2xl" />
          </div>
        </div>
        
        {/* Сообщение AI */}
        <div className="flex justify-start">
          <div className="flex space-x-2">
            <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />
            <div className="max-w-xs lg:max-w-md space-y-2">
              <Skeleton className="h-16 w-full rounded-2xl" />
              <div className="flex space-x-1">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-12 rounded-full" />
              </div>
            </div>
          </div>
        </div>
        
        {/* Еще одно сообщение AI */}
        <div className="flex justify-start">
          <div className="flex space-x-2">
            <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />
            <div className="max-w-xs lg:max-w-md">
              <Skeleton className="h-20 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
      
      {/* Поле ввода */}
      <div className="flex space-x-2">
        <Skeleton className="flex-1 h-12 rounded-2xl" />
        <Skeleton className="h-12 w-12 rounded-full" />
      </div>
    </div>
  )
}

// Скелетон для AI Assistant табов
function AiAssistantSkeleton() {
  return (
    <div className="space-y-6">
      {/* Навигация табов */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-24 rounded-lg border bg-card p-4">
            <div className="flex flex-col items-center justify-center space-y-2 h-full">
              <Skeleton className="h-6 w-6 rounded" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
        ))}
      </div>
      
      {/* Контент */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        
        <ChartSkeleton />
      </div>
    </div>
  )
}

// Скелетон для страницы Dashboard
function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      {/* Финансовые карточки */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
      
      {/* Быстрые действия */}
      <CardSkeleton />
      
      {/* Графики */}
      <div className="grid lg:grid-cols-2 gap-8">
        <ChartSkeleton />
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-8 w-24" />
          </div>
          <TransactionListSkeleton />
        </div>
      </div>
      
      {/* Советы */}
      <CardSkeleton />
    </div>
  )
}

export { 
  Skeleton, 
  CardSkeleton, 
  ChartSkeleton, 
  TransactionListSkeleton, 
  AiChatSkeleton,
  AiAssistantSkeleton,
  DashboardSkeleton
}
