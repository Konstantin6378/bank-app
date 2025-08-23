'use client'

import { SavingsGoalsManager } from '@/components/savings-goals/savings-goals-manager'
import { UniversalNavigation } from '@/components/layout/universal-navigation'

export default function SavingsGoalsPage() {
  return (
    <UniversalNavigation 
      currentPage="savings-goals"
      pageTitle="Цели накопления"
      pageDescription="Ставьте финансовые цели и отслеживайте прогресс их достижения"
    >
      <SavingsGoalsManager />
    </UniversalNavigation>
  )
}
