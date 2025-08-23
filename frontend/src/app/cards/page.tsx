'use client'

import { CardsManager } from '@/components/cards/cards-manager'
import { UniversalNavigation } from '@/components/layout/universal-navigation'

export default function CardsPage() {
  return (
    <UniversalNavigation 
      currentPage="cards"
      pageTitle="Виртуальные карты"
      pageDescription="Создавайте и управляйте виртуальными картами для безопасных онлайн-покупок"
    >
      <CardsManager />
    </UniversalNavigation>
  )
}
