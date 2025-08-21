'use client'

import { CardsManager } from '@/components/cards/cards-manager'
import { PageNavigation } from '@/components/layout/page-navigation'

export default function CardsPage() {
  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <PageNavigation
        title="Виртуальные карты"
        description="Создавайте и управляйте виртуальными картами для безопасных онлайн-покупок"
        breadcrumbs={[
          { label: 'Карты', href: '/cards' }
        ]}
      />
      
      <CardsManager />
    </div>
  )
}
