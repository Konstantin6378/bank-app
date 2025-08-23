'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function CategoriesManager() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Управление категориями</CardTitle>
          <CardDescription>
            Функционал управления категориями находится в разработке
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 dark:text-gray-400">
            В ближайшее время здесь появится возможность создавать и настраивать категории для лучшего учета расходов.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}


