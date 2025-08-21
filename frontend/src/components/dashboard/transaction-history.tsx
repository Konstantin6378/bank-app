'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Transaction, TransactionType } from '@/types'
import { format } from 'date-fns'
import { useTranslation } from '@/locales'
import { useLanguage } from '@/hooks/useLanguage'
import { Search, Filter, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'

interface TransactionHistoryProps {
  transactions: Transaction[]
}

type SortField = 'date' | 'amount' | 'category'
type SortOrder = 'asc' | 'desc'

export function TransactionHistory({ transactions }: TransactionHistoryProps) {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<TransactionType | 'ALL'>('ALL')
  const [filterCategory, setFilterCategory] = useState<string | 'ALL'>('ALL')
  const [sortField, setSortField] = useState<SortField>('date')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')

  const filteredAndSortedTransactions = useMemo(() => {
    let filtered = transactions.filter(transaction => {
      // Search filter
      const matchesSearch = searchTerm === '' || 
        transaction.description?.toLowerCase().includes(searchTerm.toLowerCase())

      // Type filter
      const matchesType = filterType === 'ALL' || transaction.type === filterType

      // Category filter
      const matchesCategory = filterCategory === 'ALL' || transaction.category?.name === filterCategory

      return matchesSearch && matchesType && matchesCategory
    })

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0
      
      switch (sortField) {
        case 'date':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          break
        case 'amount':
          comparison = Number(a.amount) - Number(b.amount)
          break
        case 'category':
          comparison = (a.category?.name || '').localeCompare(b.category?.name || '')
          break
      }

      return sortOrder === 'asc' ? comparison : -comparison
    })

    return filtered
  }, [transactions, searchTerm, filterType, filterCategory, sortField, sortOrder])

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortOrder('desc')
    }
  }

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-4 w-4" />
    }
    return sortOrder === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
  }

  const getTransactionTypeColor = (type: TransactionType) => {
    switch (type) {
      case 'INCOME':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case 'EXPENSE':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
      case 'TRANSFER':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Filter className="h-5 w-5" />
          {t('dashboard.transactionHistory')}
        </CardTitle>
        
        {/* Filters */}
        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder={t('dashboard.searchTransactions')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 text-sm sm:text-base"
            />
          </div>
          
          <Select value={filterType} onValueChange={(value: TransactionType | 'ALL') => setFilterType(value)}>
            <SelectTrigger className="text-sm sm:text-base">
              <SelectValue placeholder={t('dashboard.filterByType')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{t('dashboard.allTypes')}</SelectItem>
              <SelectItem value="INCOME">{t('transaction.types.income')}</SelectItem>
              <SelectItem value="EXPENSE">{t('transaction.types.expense')}</SelectItem>
              <SelectItem value="TRANSFER">{t('transaction.types.transfer')}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterCategory} onValueChange={(value: string | 'ALL') => setFilterCategory(value)}>
            <SelectTrigger className="text-sm sm:text-base">
              <SelectValue placeholder={t('dashboard.filterByCategory')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{t('dashboard.allCategories')}</SelectItem>
              <SelectItem value="FOOD">{t('transaction.categories.food')}</SelectItem>
              <SelectItem value="TRANSPORT">{t('transaction.categories.transport')}</SelectItem>
              <SelectItem value="ENTERTAINMENT">{t('transaction.categories.entertainment')}</SelectItem>
              <SelectItem value="UTILITIES">{t('transaction.categories.utilities')}</SelectItem>
              <SelectItem value="HEALTHCARE">{t('transaction.categories.healthcare')}</SelectItem>
              <SelectItem value="OTHER">{t('transaction.categories.other')}</SelectItem>
            </SelectContent>
          </Select>

          <div className="text-xs sm:text-sm text-gray-500 flex items-center justify-center sm:justify-start">
            {t('dashboard.showing')} {filteredAndSortedTransactions.length} {t('dashboard.of')} {transactions.length}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Table Header */}
        <div className="hidden sm:grid grid-cols-5 gap-2 sm:gap-4 font-medium text-xs sm:text-sm text-gray-500 dark:text-gray-400 pb-2 border-b">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSort('date')}
            className="justify-start p-0 h-auto font-medium text-xs sm:text-sm"
          >
            {t('dashboard.date')} {getSortIcon('date')}
          </Button>
          <div className="text-xs sm:text-sm">{t('dashboard.description')}</div>
          <div className="text-xs sm:text-sm">{t('dashboard.type')}</div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSort('category')}
            className="justify-start p-0 h-auto font-medium text-xs sm:text-sm"
          >
            {t('dashboard.category')} {getSortIcon('category')}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSort('amount')}
            className="justify-end p-0 h-auto font-medium text-xs sm:text-sm"
          >
            {t('dashboard.amount')} {getSortIcon('amount')}
          </Button>
        </div>

        {/* Transaction List */}
        <div className="space-y-2 mt-4">
          {filteredAndSortedTransactions.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              {t('dashboard.noTransactions')}
            </div>
          ) : (
            <>
              {/* Desktop View */}
              <div className="hidden sm:block">
                {filteredAndSortedTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="grid grid-cols-5 gap-2 sm:gap-4 py-3 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-lg px-2"
                  >
                    <div className="text-xs sm:text-sm">
                      {format(new Date(transaction.createdAt), 'MMM dd, yyyy')}
                      <div className="text-xs text-gray-500">
                        {format(new Date(transaction.createdAt), 'HH:mm')}
                      </div>
                    </div>
                    
                    <div className="text-xs sm:text-sm">
                      <div className="font-medium">
                        {transaction.description || t('dashboard.noDescription')}
                      </div>

                    </div>
                    
                    <div>
                      <Badge className={`${getTransactionTypeColor(transaction.type)} text-xs`}>
                        {t(`transaction.types.${transaction.type.toLowerCase()}`)}
                      </Badge>
                    </div>
                    
                    <div className="text-xs sm:text-sm">
                      {transaction.category && (
                        <Badge variant="outline" className="text-xs">
                          {transaction.category.name}
                        </Badge>
                      )}
                    </div>
                    
                    <div className={`text-xs sm:text-sm font-medium text-right ${
                      transaction.type === 'INCOME' 
                        ? 'text-green-600 dark:text-green-400' 
                        : transaction.type === 'EXPENSE'
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-blue-600 dark:text-blue-400'
                    }`}>
                      {transaction.type === 'INCOME' ? '+' : transaction.type === 'EXPENSE' ? '-' : ''}
                      ${Number(transaction.amount).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Mobile View */}
              <div className="sm:hidden space-y-3">
                {filteredAndSortedTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 space-y-2"
                  >
                    <div className="flex justify-between items-start">
                      <div className="text-xs text-gray-500">
                        {format(new Date(transaction.createdAt), 'MMM dd, yyyy HH:mm')}
                      </div>
                      <div className={`text-sm font-medium ${
                        transaction.type === 'INCOME' 
                          ? 'text-green-600 dark:text-green-400' 
                          : transaction.type === 'EXPENSE'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-blue-600 dark:text-blue-400'
                      }`}>
                        {transaction.type === 'INCOME' ? '+' : transaction.type === 'EXPENSE' ? '-' : ''}
                        ${Number(transaction.amount).toFixed(2)}
                      </div>
                    </div>
                    
                    <div className="text-sm font-medium">
                      {transaction.description || t('dashboard.noDescription')}
                    </div>
                    

                    
                    <div className="flex gap-2 flex-wrap">
                      <Badge className={`${getTransactionTypeColor(transaction.type)} text-xs`}>
                        {t(`transaction.types.${transaction.type.toLowerCase()}`)}
                      </Badge>
                      {transaction.category && (
                        <Badge variant="outline" className="text-xs">
                          {transaction.category.name}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

