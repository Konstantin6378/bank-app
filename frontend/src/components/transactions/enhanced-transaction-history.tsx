'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Transaction, TransactionType, Account } from '@/types'
import { format } from 'date-fns'
import { useTranslation } from '@/locales'
import { useLanguage } from '@/hooks/useLanguage'
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  TrendingUp, 
  TrendingDown, 
  ArrowRight,
  Wallet,
  CreditCard,
  PiggyBank,
  Building2,
  Calendar,
  Clock,
  MapPin,
  User,
  Hash
} from 'lucide-react'

interface EnhancedTransactionHistoryProps {
  transactions: Transaction[]
  accounts?: Account[]
}

type SortField = 'date' | 'amount' | 'category' | 'account'
type SortOrder = 'asc' | 'desc'

export function EnhancedTransactionHistory({ transactions, accounts = [] }: EnhancedTransactionHistoryProps) {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<TransactionType | 'ALL'>('ALL')
  const [filterCategory, setFilterCategory] = useState<string | 'ALL'>('ALL')
  const [filterAccount, setFilterAccount] = useState<string | 'ALL'>('ALL')
  const [sortField, setSortField] = useState<SortField>('date')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')
  const [activeTab, setActiveTab] = useState('all')

  const filteredAndSortedTransactions = useMemo(() => {
    let filtered = transactions.filter(transaction => {
      // Search filter
      const matchesSearch = searchTerm === '' || 
        transaction.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.id.toLowerCase().includes(searchTerm.toLowerCase())

      // Type filter
      const matchesType = filterType === 'ALL' || transaction.type === filterType

      // Category filter
      const matchesCategory = filterCategory === 'ALL' || transaction.category?.name === filterCategory

      // Account filter
      const matchesAccount = filterAccount === 'ALL' || 
        transaction.senderAccountId === filterAccount || 
        transaction.receiverAccountId === filterAccount

      return matchesSearch && matchesType && matchesCategory && matchesAccount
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
        case 'account':
          comparison = (a.senderAccountId || '').localeCompare(b.senderAccountId || '')
          break
      }

      return sortOrder === 'asc' ? comparison : -comparison
    })

    return filtered
  }, [transactions, searchTerm, filterType, filterCategory, filterAccount, sortField, sortOrder])

  // Группировка транзакций по типам
  const transactionsByType = useMemo(() => {
    const grouped = {
      INCOME: filteredAndSortedTransactions.filter(t => t.type === 'INCOME'),
      EXPENSE: filteredAndSortedTransactions.filter(t => t.type === 'EXPENSE'),
      TRANSFER: filteredAndSortedTransactions.filter(t => t.type === 'TRANSFER'),
      DEPOSIT: filteredAndSortedTransactions.filter(t => t.type === 'DEPOSIT'),
      WITHDRAWAL: filteredAndSortedTransactions.filter(t => t.type === 'WITHDRAWAL'),
    }
    return grouped
  }, [filteredAndSortedTransactions])

  // Статистика
  const statistics = useMemo(() => {
    const totalIncome = transactionsByType.INCOME.reduce((sum, t) => sum + Number(t.amount), 0)
    const totalExpense = transactionsByType.EXPENSE.reduce((sum, t) => sum + Number(t.amount), 0)
    const totalTransfer = transactionsByType.TRANSFER.reduce((sum, t) => sum + Number(t.amount), 0)
    
    return {
      totalIncome,
      totalExpense,
      totalTransfer,
      netAmount: totalIncome - totalExpense,
      transactionCount: filteredAndSortedTransactions.length
    }
  }, [transactionsByType, filteredAndSortedTransactions])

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
      case 'DEPOSIT':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
      case 'WITHDRAWAL':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    }
  }

  const getAccountName = (accountId?: string) => {
    if (!accountId) return 'Неизвестный счет'
    const account = accounts.find(a => a.id === accountId)
    return account ? `Счет ${account.accountNumber}` : 'Неизвестный счет'
  }

  const getTransactionIcon = (type: TransactionType) => {
    switch (type) {
      case 'INCOME':
        return <TrendingUp className="h-4 w-4 text-green-600" />
      case 'EXPENSE':
        return <TrendingDown className="h-4 w-4 text-red-600" />
      case 'TRANSFER':
        return <ArrowRight className="h-4 w-4 text-blue-600" />
      case 'DEPOSIT':
        return <PiggyBank className="h-4 w-4 text-purple-600" />
      case 'WITHDRAWAL':
        return <Wallet className="h-4 w-4 text-orange-600" />
      default:
        return <Hash className="h-4 w-4 text-gray-600" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Статистика */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600 dark:text-green-400">Доходы</p>
                <p className="text-lg font-bold text-green-700 dark:text-green-300">
                  +${statistics.totalIncome.toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm text-red-600 dark:text-red-400">Расходы</p>
                <p className="text-lg font-bold text-red-700 dark:text-red-300">
                  -${statistics.totalExpense.toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <ArrowRight className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-blue-600 dark:text-blue-400">Переводы</p>
                <p className="text-lg font-bold text-blue-700 dark:text-blue-300">
                  ${statistics.totalTransfer.toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Hash className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-purple-600 dark:text-purple-400">Баланс</p>
                <p className={`text-lg font-bold ${
                  statistics.netAmount >= 0 
                    ? 'text-green-700 dark:text-green-300' 
                    : 'text-red-700 dark:text-red-300'
                }`}>
                  {statistics.netAmount >= 0 ? '+' : ''}${statistics.netAmount.toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900/20 dark:to-gray-800/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-gray-600" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Операций</p>
                <p className="text-lg font-bold text-gray-700 dark:text-gray-300">
                  {statistics.transactionCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Фильтры и поиск */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Фильтры и поиск
          </CardTitle>
          
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Поиск по описанию или ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 text-sm sm:text-base"
              />
            </div>
            
            <Select value={filterType} onValueChange={(value: TransactionType | 'ALL') => setFilterType(value)}>
              <SelectTrigger className="text-sm sm:text-base">
                <SelectValue placeholder="Тип операции" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Все типы</SelectItem>
                <SelectItem value="INCOME">Доходы</SelectItem>
                <SelectItem value="EXPENSE">Расходы</SelectItem>
                <SelectItem value="TRANSFER">Переводы</SelectItem>
                <SelectItem value="DEPOSIT">Пополнения</SelectItem>
                <SelectItem value="WITHDRAWAL">Снятия</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterCategory} onValueChange={(value: string | 'ALL') => setFilterCategory(value)}>
              <SelectTrigger className="text-sm sm:text-base">
                <SelectValue placeholder="Категория" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Все категории</SelectItem>
                <SelectItem value="FOOD">Продукты</SelectItem>
                <SelectItem value="TRANSPORT">Транспорт</SelectItem>
                <SelectItem value="ENTERTAINMENT">Развлечения</SelectItem>
                <SelectItem value="UTILITIES">Коммунальные услуги</SelectItem>
                <SelectItem value="HEALTHCARE">Здравоохранение</SelectItem>
                <SelectItem value="OTHER">Другое</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterAccount} onValueChange={(value: string | 'ALL') => setFilterAccount(value)}>
              <SelectTrigger className="text-sm sm:text-base">
                <SelectValue placeholder="Счет" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Все счета</SelectItem>
                {accounts.map(account => (
                  <SelectItem key={account.id} value={account.id}>
                    Счет {account.accountNumber}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="text-xs sm:text-sm text-gray-500 flex items-center justify-center sm:justify-start">
              Показано {filteredAndSortedTransactions.length} из {transactions.length}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Табы для разных типов транзакций */}
      <Card>
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="all">Все ({filteredAndSortedTransactions.length})</TabsTrigger>
              <TabsTrigger value="income">Доходы ({transactionsByType.INCOME.length})</TabsTrigger>
              <TabsTrigger value="expense">Расходы ({transactionsByType.EXPENSE.length})</TabsTrigger>
              <TabsTrigger value="transfer">Переводы ({transactionsByType.TRANSFER.length})</TabsTrigger>
              <TabsTrigger value="deposit">Пополнения ({transactionsByType.DEPOSIT.length})</TabsTrigger>
              <TabsTrigger value="withdrawal">Снятия ({transactionsByType.WITHDRAWAL.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="p-6">
              <TransactionTable 
                transactions={filteredAndSortedTransactions}
                accounts={accounts}
                sortField={sortField}
                sortOrder={sortOrder}
                onSort={handleSort}
                getSortIcon={getSortIcon}
                getTransactionTypeColor={getTransactionTypeColor}
                getAccountName={getAccountName}
                getTransactionIcon={getTransactionIcon}
              />
            </TabsContent>

            <TabsContent value="income" className="p-6">
              <TransactionTable 
                transactions={transactionsByType.INCOME}
                accounts={accounts}
                sortField={sortField}
                sortOrder={sortOrder}
                onSort={handleSort}
                getSortIcon={getSortIcon}
                getTransactionTypeColor={getTransactionTypeColor}
                getAccountName={getAccountName}
                getTransactionIcon={getTransactionIcon}
              />
            </TabsContent>

            <TabsContent value="expense" className="p-6">
              <TransactionTable 
                transactions={transactionsByType.EXPENSE}
                accounts={accounts}
                sortField={sortField}
                sortOrder={sortOrder}
                onSort={handleSort}
                getSortIcon={getSortIcon}
                getTransactionTypeColor={getTransactionTypeColor}
                getAccountName={getAccountName}
                getTransactionIcon={getTransactionIcon}
              />
            </TabsContent>

            <TabsContent value="transfer" className="p-6">
              <TransactionTable 
                transactions={transactionsByType.TRANSFER}
                accounts={accounts}
                sortField={sortField}
                sortOrder={sortOrder}
                onSort={handleSort}
                getSortIcon={getSortIcon}
                getTransactionTypeColor={getTransactionTypeColor}
                getAccountName={getAccountName}
                getTransactionIcon={getTransactionIcon}
              />
            </TabsContent>

            <TabsContent value="deposit" className="p-6">
              <TransactionTable 
                transactions={transactionsByType.DEPOSIT}
                accounts={accounts}
                sortField={sortField}
                sortOrder={sortOrder}
                onSort={handleSort}
                getSortIcon={getSortIcon}
                getTransactionTypeColor={getTransactionTypeColor}
                getAccountName={getAccountName}
                getTransactionIcon={getTransactionIcon}
              />
            </TabsContent>

            <TabsContent value="withdrawal" className="p-6">
              <TransactionTable 
                transactions={transactionsByType.WITHDRAWAL}
                accounts={accounts}
                sortField={sortField}
                sortOrder={sortOrder}
                onSort={handleSort}
                getSortIcon={getSortIcon}
                getTransactionTypeColor={getTransactionTypeColor}
                getAccountName={getAccountName}
                getTransactionIcon={getTransactionIcon}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

// Компонент таблицы транзакций
interface TransactionTableProps {
  transactions: Transaction[]
  accounts: Account[]
  sortField: SortField
  sortOrder: SortOrder
  onSort: (field: SortField) => void
  getSortIcon: (field: SortField) => React.ReactNode
  getTransactionTypeColor: (type: TransactionType) => string
  getAccountName: (accountId?: string) => string
  getTransactionIcon: (type: TransactionType) => React.ReactNode
}

function TransactionTable({
  transactions,
  accounts,
  sortField,
  sortOrder,
  onSort,
  getSortIcon,
  getTransactionTypeColor,
  getAccountName,
  getTransactionIcon
}: TransactionTableProps) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        Нет транзакций для отображения
      </div>
    )
  }

  return (
    <div>
      {/* Заголовок таблицы */}
      <div className="hidden lg:grid grid-cols-7 gap-4 font-medium text-sm text-gray-500 dark:text-gray-400 pb-3 border-b">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onSort('date')}
          className="justify-start p-0 h-auto font-medium text-sm"
        >
          Дата и время {getSortIcon('date')}
        </Button>
        <div>Описание</div>
        <div>Тип</div>
        <div>Категория</div>
        <div>Откуда</div>
        <div>Куда</div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onSort('amount')}
          className="justify-end p-0 h-auto font-medium text-sm"
        >
          Сумма {getSortIcon('amount')}
        </Button>
      </div>

      {/* Список транзакций */}
      <div className="space-y-3 mt-4">
        {/* Desktop View */}
        <div className="hidden lg:block">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="grid grid-cols-7 gap-4 py-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-lg px-3 transition-colors"
            >
              <div className="text-sm">
                <div className="font-medium">
                  {format(new Date(transaction.createdAt), 'dd.MM.yyyy')}
                </div>
                <div className="text-xs text-gray-500 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {format(new Date(transaction.createdAt), 'HH:mm')}
                </div>
              </div>
              
              <div className="text-sm">
                <div className="font-medium">
                  {transaction.description || 'Без описания'}
                </div>
                <div className="text-xs text-gray-500 flex items-center gap-1">
                  <Hash className="h-3 w-3" />
                  {transaction.id.slice(0, 8)}...
                </div>
              </div>
              
              <div>
                <Badge className={`${getTransactionTypeColor(transaction.type)} text-xs flex items-center gap-1`}>
                  {getTransactionIcon(transaction.type)}
                  {transaction.type === 'INCOME' ? 'Доход' :
                   transaction.type === 'EXPENSE' ? 'Расход' :
                   transaction.type === 'TRANSFER' ? 'Перевод' :
                   transaction.type === 'DEPOSIT' ? 'Пополнение' :
                   transaction.type === 'WITHDRAWAL' ? 'Снятие' : 'Другое'}
                </Badge>
              </div>
              
              <div className="text-sm">
                {transaction.category && (
                  <Badge variant="outline" className="text-xs">
                    {transaction.category.name}
                  </Badge>
                )}
              </div>
              
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {transaction.senderAccountId ? (
                  <div className="flex items-center gap-1">
                    <CreditCard className="h-3 w-3" />
                    {getAccountName(transaction.senderAccountId)}
                  </div>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </div>
              
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {transaction.receiverAccountId ? (
                  <div className="flex items-center gap-1">
                    <CreditCard className="h-3 w-3" />
                    {getAccountName(transaction.receiverAccountId)}
                  </div>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </div>
              
              <div className={`text-sm font-medium text-right ${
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
        <div className="lg:hidden space-y-4">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-3"
            >
              <div className="flex justify-between items-start">
                <div className="text-xs text-gray-500">
                  <div className="flex items-center gap-1 mb-1">
                    <Calendar className="h-3 w-3" />
                    {format(new Date(transaction.createdAt), 'dd.MM.yyyy HH:mm')}
                  </div>
                  <div className="flex items-center gap-1">
                    <Hash className="h-3 w-3" />
                    {transaction.id.slice(0, 8)}...
                  </div>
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
                {transaction.description || 'Без описания'}
              </div>
              
              <div className="flex gap-2 flex-wrap">
                <Badge className={`${getTransactionTypeColor(transaction.type)} text-xs flex items-center gap-1`}>
                  {getTransactionIcon(transaction.type)}
                  {transaction.type === 'INCOME' ? 'Доход' :
                   transaction.type === 'EXPENSE' ? 'Расход' :
                   transaction.type === 'TRANSFER' ? 'Перевод' :
                   transaction.type === 'DEPOSIT' ? 'Пополнение' :
                   transaction.type === 'WITHDRAWAL' ? 'Снятие' : 'Другое'}
                </Badge>
                {transaction.category && (
                  <Badge variant="outline" className="text-xs">
                    {transaction.category.name}
                  </Badge>
                )}
              </div>

              {(transaction.senderAccountId || transaction.receiverAccountId) && (
                <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                  {transaction.senderAccountId && (
                    <div className="flex items-center gap-1">
                      <CreditCard className="h-3 w-3" />
                      <span>Откуда: {getAccountName(transaction.senderAccountId)}</span>
                    </div>
                  )}
                  {transaction.receiverAccountId && (
                    <div className="flex items-center gap-1">
                      <CreditCard className="h-3 w-3" />
                      <span>Куда: {getAccountName(transaction.receiverAccountId)}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
