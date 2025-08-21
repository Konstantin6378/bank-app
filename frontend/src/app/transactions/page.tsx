'use client'

import { useState, useEffect } from 'react'
import { TransactionHistory } from '@/components/dashboard/transaction-history'
import { Transaction } from '@/types'
import { transactionsAPI } from '@/lib/api'
import { PageNavigation } from '@/components/layout/page-navigation'

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const data = await transactionsAPI.getAll()
        setTransactions(data)
      } catch (error) {
        console.error('Error loading transactions:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadTransactions()
  }, [])

  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <PageNavigation
        title="История транзакций"
        description="Просматривайте и анализируйте все ваши финансовые операции"
        breadcrumbs={[
          { label: 'Транзакции', href: '/transactions' }
        ]}
      />
      
      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Загрузка транзакций...</p>
        </div>
      ) : (
        <TransactionHistory transactions={transactions} />
      )}
    </div>
  )
}
