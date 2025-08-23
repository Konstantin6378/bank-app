'use client'

import { Suspense } from 'react'
import { AiAssistant } from '@/components/ai/ai-assistant'
import { UniversalNavigation } from '@/components/layout/universal-navigation'
import { AiAssistantSkeleton } from '@/components/ui/skeleton'

// Компонент-обертка для AI Assistant с обработкой ошибок
function AiAssistantWrapper() {
  return (
    <Suspense fallback={<AiAssistantSkeleton />}>
      <AiAssistant />
    </Suspense>
  )
}

export default function AiAssistantPage() {
  return (
    <UniversalNavigation 
      currentPage="ai-assistant"
      pageTitle="AI Финансовый ассистент"
      pageDescription="Получайте персональные финансовые советы, аналитику и прогнозы"
    >
      <AiAssistantWrapper />
    </UniversalNavigation>
  )
}
