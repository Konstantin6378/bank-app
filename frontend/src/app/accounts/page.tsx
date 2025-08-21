'use client'

import { AccountsManager } from '@/components/accounts/accounts-manager'
import { UserTransfer } from '@/components/transfers/user-transfer'
import { PageNavigation } from '@/components/layout/page-navigation'

export default function AccountsPage() {
  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <PageNavigation
        title="Управление счетами"
        description="Создавайте счета, управляйте переводами и отслеживайте балансы"
        breadcrumbs={[
          { label: 'Счета', href: '/accounts' }
        ]}
      />
      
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
    </div>
  )
}
