'use client'

import { useState, useEffect } from 'react'
import { EnhancedTransactionHistory } from '@/components/transactions/enhanced-transaction-history'
import { Transaction, Account } from '@/types'
import { transactionsAPI, accountsAPI } from '@/lib/api'
import { UniversalNavigation } from '@/components/layout/universal-navigation'

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [accounts, setAccounts] = useState<Account[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)
        setError(null)
        
        // Загружаем транзакции и счета параллельно
        const [transactionsData, accountsData] = await Promise.all([
          transactionsAPI.getAll(),
          accountsAPI.getAll()
        ])
        
        setTransactions(transactionsData)
        setAccounts(accountsData)
      } catch (error) {
        console.error('Error loading data:', error)
        setError('Ошибка при загрузке данных. Попробуйте обновить страницу.')
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  if (error) {
    return (
      <UniversalNavigation 
        currentPage="transactions"
        pageTitle="История транзакций"
        pageDescription="Просматривайте и анализируйте все ваши финансовые операции"
      >
        <div className="text-center py-8">
          <div className="text-red-600 dark:text-red-400 mb-4">
            <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Произошла ошибка
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Обновить страницу
          </button>
        </div>
      </UniversalNavigation>
    )
  }

  return (
    <UniversalNavigation 
      currentPage="transactions"
      pageTitle="История транзакций"
      pageDescription="Просматривайте и анализируйте все ваши финансовые операции, переводы между счетами и движение средств"
    >
      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Загрузка данных...</p>
        </div>
      ) : (
        <EnhancedTransactionHistory 
          transactions={transactions} 
          accounts={accounts}
        />
      )}
    </UniversalNavigation>
  )
}
