'use client'

import { CategoriesManager } from '@/components/categories/categories-manager'
import { PageNavigation } from '@/components/layout/page-navigation'

export default function CategoriesPage() {
  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <PageNavigation
        title="Управление категориями"
        description="Создавайте и настраивайте категории для лучшего учета расходов"
        breadcrumbs={[
          { label: 'Категории', href: '/categories' }
        ]}
      />
      
      <CategoriesManager />
    </div>
  )
}
