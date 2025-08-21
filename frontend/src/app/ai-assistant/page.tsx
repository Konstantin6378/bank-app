'use client'

import { AiAssistant } from '@/components/ai/ai-assistant'
import { PageNavigation } from '@/components/layout/page-navigation'

export default function AiAssistantPage() {
  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <PageNavigation
        title="AI Финансовый ассистент"
        description="Получайте персональные финансовые советы, аналитику и прогнозы"
        breadcrumbs={[
          { label: 'AI Ассистент', href: '/ai-assistant' }
        ]}
      />
      
      <AiAssistant />
    </div>
  )
}
