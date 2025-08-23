'use client'

import { CategoriesManager } from '@/components/categories/categories-manager'
import { UniversalNavigation } from '@/components/layout/universal-navigation'

export default function CategoriesPage() {
  return (
    <UniversalNavigation 
      currentPage="categories"
      pageTitle="Управление категориями"
      pageDescription="Создавайте и настраивайте категории для лучшего учета расходов"
    >
      <CategoriesManager />
    </UniversalNavigation>
  )
}
