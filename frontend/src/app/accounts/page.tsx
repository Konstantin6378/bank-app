'use client'

import { AccountsManager } from '@/components/accounts/accounts-manager'
import { UserTransfer } from '@/components/transfers/user-transfer'
import { UniversalNavigation } from '@/components/layout/universal-navigation'

export default function AccountsPage() {
  return (
    <UniversalNavigation 
      currentPage="accounts" 
      pageTitle="Управление счетами"
      pageDescription="Создавайте счета, управляйте переводами и отслеживайте балансы"
    >
      <div className="grid gap-8">
        {/* Счета */}
        <div>
          <AccountsManager />
        </div>
        
        {/* Переводы между пользователями */}
        <div>
          <UserTransfer />
        </div>
      </div>
    </UniversalNavigation>
  )
}
