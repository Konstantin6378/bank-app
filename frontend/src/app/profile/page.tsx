'use client'

import { UserProfile } from '@/components/profile/user-profile'
import { PageNavigation } from '@/components/layout/page-navigation'

export default function ProfilePage() {
  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <PageNavigation
        title="Личный профиль"
        description="Управляйте личными данными, паролем и настройками аккаунта"
        breadcrumbs={[
          { label: 'Профиль', href: '/profile' }
        ]}
      />
      
      <UserProfile />
    </div>
  )
}
