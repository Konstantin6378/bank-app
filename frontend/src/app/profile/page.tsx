'use client'

import { UserProfile } from '@/components/profile/user-profile'
import { UniversalNavigation } from '@/components/layout/universal-navigation'

export default function ProfilePage() {
  return (
    <UniversalNavigation 
      currentPage="profile"
      pageTitle="Личный профиль"
      pageDescription="Управляйте личными данными, паролем и настройками аккаунта"
    >
      <UserProfile />
    </UniversalNavigation>
  )
}
