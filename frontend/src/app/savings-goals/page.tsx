'use client'

import { SavingsGoalsManager } from '@/components/savings-goals/savings-goals-manager'
import { PageNavigation } from '@/components/layout/page-navigation'

export default function SavingsGoalsPage() {
  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <PageNavigation
        title="Цели накопления"
        description="Ставьте финансовые цели и отслеживайте прогресс их достижения"
        breadcrumbs={[
          { label: 'Цели накопления', href: '/savings-goals' }
        ]}
      />
      
      <SavingsGoalsManager />
    </div>
  )
}
