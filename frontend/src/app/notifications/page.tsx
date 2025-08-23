'use client'

import { NotificationsManager } from '@/components/notifications/notifications-manager'
import { UniversalNavigation } from '@/components/layout/universal-navigation'

export default function NotificationsPage() {
  return (
    <UniversalNavigation 
      currentPage="notifications"
      pageTitle="Уведомления"
      pageDescription="Управляйте настройками уведомлений и просматривайте их историю"
    >
      <NotificationsManager />
    </UniversalNavigation>
  )
}
