'use client'

import { NotificationsManager } from '@/components/notifications/notifications-manager'
import { PageNavigation } from '@/components/layout/page-navigation'

export default function NotificationsPage() {
  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <PageNavigation
        title="Уведомления"
        description="Управляйте настройками уведомлений и просматривайте их историю"
        breadcrumbs={[
          { label: 'Уведомления', href: '/notifications' }
        ]}
      />
      
      <NotificationsManager />
    </div>
  )
}
