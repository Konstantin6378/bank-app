'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { 
  Banknote, 
  Plus, 
  CreditCard, 
  PiggyBank, 
  Building2,
  ArrowUpRight,
  ArrowDownLeft,
  Copy,
  Check,
  Trash2
} from 'lucide-react'
import { Account, AccountType, CreateAccountRequest, TransferRequest } from '@/types'
import { accountsAPI } from '@/lib/api'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/locales'
import { useAuth } from '@/hooks/useAuth'

export function AccountsManager() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState<Account[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreatingAccount, setIsCreatingAccount] = useState(false)
  const [isTransferring, setIsTransferring] = useState(false)
  const [isDeletingAccount, setIsDeletingAccount] = useState(false)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showTransferDialog, setShowTransferDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [accountToDelete, setAccountToDelete] = useState<Account | null>(null)
  const [copiedAccountNumber, setCopiedAccountNumber] = useState<string | null>(null)
  
  const { language } = useLanguage()
  const { t } = useTranslation(language)

  useEffect(() => {
    loadAccounts()
  }, [])

  const loadAccounts = async () => {
    try {
      const data = await accountsAPI.getAll()
      setAccounts(data)
    } catch (error) {
      console.error('Error loading accounts:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateAccount = async (formData: CreateAccountRequest) => {
    setIsCreatingAccount(true)
    try {
      await accountsAPI.create(formData)
      setShowCreateDialog(false)
      loadAccounts()
      alert(t('accounts.createSuccess'))
    } catch (error: any) {
      console.error('Error creating account:', error)
      
      // Обрабатываем конкретные ошибки
      let errorMessage = t('accounts.createError')
      
      if (error.response?.data?.message) {
        const serverMessage = error.response.data.message
        if (serverMessage.includes('already has a current account')) {
          errorMessage = 'У вас уже есть текущий счет. Попробуйте создать сберегательный или бизнес-счет.'
        } else if (serverMessage.includes('already has a savings account')) {
          errorMessage = 'У вас уже есть сберегательный счет. Попробуйте создать текущий или бизнес-счет.'
        } else if (serverMessage.includes('already has a business account')) {
          errorMessage = 'У вас уже есть бизнес-счет. Попробуйте создать текущий или сберегательный счет.'
        } else {
          errorMessage = serverMessage
        }
      }
      
      alert(errorMessage)
    } finally {
      setIsCreatingAccount(false)
    }
  }

  const handleTransfer = async (formData: TransferRequest) => {
    setIsTransferring(true)
    try {
      const result = await accountsAPI.transfer(formData)
      setShowTransferDialog(false)
      loadAccounts()
      
      if (result.status === 'COMPLETED') {
        alert(t('accounts.transferSuccess'))
      } else {
        alert(`Transfer ${result.status.toLowerCase()}. Please check the status.`)
      }
    } catch (error: any) {
      console.error('Error transferring money:', error)
      const errorMessage = error.response?.data?.message || t('accounts.transferError')
      alert(errorMessage)
    } finally {
      setIsTransferring(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (!accountToDelete) return
    
    setIsDeletingAccount(true)
    try {
      await accountsAPI.deactivate(accountToDelete.id)
      setShowDeleteDialog(false)
      setAccountToDelete(null)
      loadAccounts()
      alert(t('accounts.deleteSuccess'))
    } catch (error: any) {
      console.error('Error deleting account:', error)
      
      // Check if it's a balance-related error
      if (error.response?.status === 400 && error.response?.data?.message?.includes('balance')) {
        alert(t('accounts.deleteWithBalanceError'))
      } else {
        alert(t('accounts.deleteError'))
      }
    } finally {
      setIsDeletingAccount(false)
    }
  }

  const openDeleteDialog = (account: Account) => {
    setAccountToDelete(account)
    setShowDeleteDialog(true)
  }

  const copyAccountNumber = async (accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber)
      setCopiedAccountNumber(accountNumber)
      setTimeout(() => setCopiedAccountNumber(null), 2000)
    } catch (error) {
      console.error('Failed to copy account number:', error)
    }
  }

  const getAccountIcon = (type: AccountType) => {
    switch (type) {
      case AccountType.CURRENT:
        return <Banknote className="h-5 w-5" />
      case AccountType.SAVINGS:
        return <PiggyBank className="h-5 w-5" />
      case AccountType.BUSINESS:
        return <Building2 className="h-5 w-5" />
      default:
        return <CreditCard className="h-5 w-5" />
    }
  }

  const getAccountTypeLabel = (type: AccountType) => {
    switch (type) {
      case AccountType.CURRENT:
        return t('accounts.types.current')
      case AccountType.SAVINGS:
        return t('accounts.types.savings')
      case AccountType.BUSINESS:
        return t('accounts.types.business')
      default:
        return type
    }
  }

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(amount)
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
            {t('accounts.title')}
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">
            {t('accounts.description')}
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)} className="min-w-0 px-4 sm:px-6 self-start sm:self-center">
          <Plus className="h-4 w-4 mr-1.5 flex-shrink-0" />
          <span className="truncate text-sm sm:text-base">
            {t('accounts.create')}
          </span>
        </Button>
      </div>

      {/* Accounts Grid */}
      {isLoading ? (
        <div className="text-center py-6 sm:py-8">
          <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm sm:text-base text-gray-500 dark:text-gray-400">{t('accounts.loading')}</p>
        </div>
      ) : accounts.length === 0 ? (
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="p-6 sm:p-8">
            <div className="text-center">
              <Banknote className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
              <h3 className="text-base sm:text-lg font-medium text-gray-900 dark:text-white mb-2">
                {t('accounts.noAccounts')}
              </h3>
              <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mb-4">
                {t('accounts.noAccountsDescription')}
              </p>
              <Button onClick={() => setShowCreateDialog(true)} className="min-w-0 px-4 sm:px-6">
                <Plus className="h-4 w-4 mr-1.5 flex-shrink-0" />
                <span className="truncate text-sm sm:text-base">
                  {t('accounts.createFirst')}
                </span>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {accounts.map((account) => (
            <Card key={account.id} className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 min-w-0 flex-1">
                    {getAccountIcon(account.accountType)}
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-base sm:text-lg dark:text-white truncate">
                        {getAccountTypeLabel(account.accountType)}
                      </CardTitle>
                      <CardDescription className="dark:text-gray-300 text-xs sm:text-sm truncate">
                        {account.accountNumber}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant={account.isActive ? "default" : "secondary"} className="flex-shrink-0 ml-2">
                    {account.isActive ? t('accounts.active') : t('accounts.inactive')}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0">
                <div className="space-y-3 sm:space-y-4">
                  <div>
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                      {t('accounts.balance')}
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                      {formatAmount(account.balance, account.currency)}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 min-w-0 flex-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyAccountNumber(account.accountNumber)}
                      className="w-full min-w-0 px-2 sm:px-3"
                    >
                      {copiedAccountNumber === account.accountNumber ? (
                        <Check className="h-4 w-4 mr-1.5 flex-shrink-0" />
                      ) : (
                        <Copy className="h-4 w-4 mr-1.5 flex-shrink-0" />
                      )}
                      <span className="truncate text-xs sm:text-sm">
                        {copiedAccountNumber === account.accountNumber 
                          ? t('accounts.copied') 
                          : t('accounts.copyNumber')
                        }
                      </span>
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        // Set sender account for transfer
                        setShowTransferDialog(true)
                      }}
                      className="w-full min-w-0 px-2 sm:px-3"
                    >
                      <ArrowUpRight className="h-4 w-4 mr-1.5 flex-shrink-0" />
                      <span className="truncate text-xs sm:text-sm">
                        {t('accounts.transfer')}
                      </span>
                    </Button>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => openDeleteDialog(account)}
                      className="w-full min-w-0 px-2 sm:px-3"
                      disabled={!account.isActive || account.balance > 0}
                      title={account.balance > 0 ? t('accounts.deleteWithBalanceWarning') : ''}
                    >
                      <Trash2 className="h-4 w-4 mr-1.5 flex-shrink-0" />
                      <span className="truncate text-xs sm:text-sm">
                        {t('accounts.delete')}
                      </span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Account Dialog */}
      <CreateAccountDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSubmit={handleCreateAccount}
        isLoading={isCreatingAccount}
        existingAccounts={accounts}
      />

      {/* Transfer Dialog */}
      <TransferDialog
        open={showTransferDialog}
        onOpenChange={setShowTransferDialog}
        onSubmit={handleTransfer}
        isLoading={isTransferring}
        accounts={accounts}
      />

      {/* Delete Account Dialog */}
      <DeleteAccountDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDeleteAccount}
        isLoading={isDeletingAccount}
        account={accountToDelete}
      />
    </div>
  )
}

// Create Account Dialog Component
function CreateAccountDialog({ 
  open, 
  onOpenChange, 
  onSubmit, 
  isLoading,
  existingAccounts
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: CreateAccountRequest) => void
  isLoading: boolean
  existingAccounts: Account[]
}) {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  
  // Проверяем, какие типы счетов уже существуют
  const existingAccountTypes = existingAccounts.map(account => account.accountType)
  const hasCurrentAccount = existingAccountTypes.includes(AccountType.CURRENT)
  const hasSavingsAccount = existingAccountTypes.includes(AccountType.SAVINGS)
  const hasBusinessAccount = existingAccountTypes.includes(AccountType.BUSINESS)

  // Функция для проверки, доступен ли тип счета
  const isAccountTypeAvailable = (type: AccountType) => {
    switch (type) {
      case AccountType.CURRENT:
        return !hasCurrentAccount
      case AccountType.SAVINGS:
        return !hasSavingsAccount
      case AccountType.BUSINESS:
        return !hasBusinessAccount
      default:
        return true
    }
  }

  // Определяем тип счета по умолчанию - выбираем первый доступный
  const getDefaultAccountType = () => {
    if (isAccountTypeAvailable(AccountType.CURRENT)) return AccountType.CURRENT
    if (isAccountTypeAvailable(AccountType.SAVINGS)) return AccountType.SAVINGS
    if (isAccountTypeAvailable(AccountType.BUSINESS)) return AccountType.BUSINESS
    return AccountType.CURRENT // fallback
  }

  const [formData, setFormData] = useState<CreateAccountRequest>({
    accountType: getDefaultAccountType(),
    initialBalance: 0,
    currency: 'USD',
  })

  // Получаем предупреждающее сообщение для типа счета
  const getAccountTypeWarning = (type: AccountType) => {
    if (isAccountTypeAvailable(type)) return null
    
    switch (type) {
      case AccountType.CURRENT:
        return 'У вас уже есть текущий счет'
      case AccountType.SAVINGS:
        return 'У вас уже есть сберегательный счет'
      case AccountType.BUSINESS:
        return 'У вас уже есть бизнес-счет'
      default:
        return null
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t('accounts.create')}</DialogTitle>
          <DialogDescription>
            {t('accounts.createDescription')}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="accountType">{t('accounts.type')}</Label>
            <Select
              value={formData.accountType}
              onValueChange={(value) => setFormData({ ...formData, accountType: value as AccountType })}
            >
              <SelectTrigger id="accountType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem 
                  value={AccountType.CURRENT}
                  disabled={!isAccountTypeAvailable(AccountType.CURRENT)}
                >
                  <div className="flex items-center justify-between w-full">
                    <span>{t('accounts.types.current')}</span>
                    {!isAccountTypeAvailable(AccountType.CURRENT) && (
                      <Badge variant="secondary" className="ml-2 text-xs">
                        Уже есть
                      </Badge>
                    )}
                  </div>
                </SelectItem>
                <SelectItem 
                  value={AccountType.SAVINGS}
                  disabled={!isAccountTypeAvailable(AccountType.SAVINGS)}
                >
                  <div className="flex items-center justify-between w-full">
                    <span>{t('accounts.types.savings')}</span>
                    {!isAccountTypeAvailable(AccountType.SAVINGS) && (
                      <Badge variant="secondary" className="ml-2 text-xs">
                        Уже есть
                      </Badge>
                    )}
                  </div>
                </SelectItem>
                <SelectItem 
                  value={AccountType.BUSINESS}
                  disabled={!isAccountTypeAvailable(AccountType.BUSINESS)}
                >
                  <div className="flex items-center justify-between w-full">
                    <span>{t('accounts.types.business')}</span>
                    {!isAccountTypeAvailable(AccountType.BUSINESS) && (
                      <Badge variant="secondary" className="ml-2 text-xs">
                        Уже есть
                      </Badge>
                    )}
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            
            {/* Предупреждение для выбранного типа счета */}
            {getAccountTypeWarning(formData.accountType) && (
              <div className="flex items-center space-x-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-md">
                <div className="h-4 w-4 bg-yellow-500 rounded-full flex-shrink-0"></div>
                <p className="text-sm text-yellow-600 dark:text-yellow-400">
                  {getAccountTypeWarning(formData.accountType)}
                </p>
              </div>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="initialBalance">{t('accounts.initialBalance')}</Label>
            <Input
              id="initialBalance"
              type="number"
              step="0.01"
              min="0"
              value={formData.initialBalance}
              onChange={(e) => setFormData({ ...formData, initialBalance: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="currency">{t('accounts.currency')}</Label>
            <Select
              value={formData.currency}
              onValueChange={(value) => setFormData({ ...formData, currency: value })}
            >
              <SelectTrigger id="currency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD</SelectItem>
                <SelectItem value="EUR">EUR</SelectItem>
                <SelectItem value="GBP">GBP</SelectItem>
                <SelectItem value="RUB">RUB</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="min-w-0 flex-1 sm:flex-none">
              <span className="truncate text-sm sm:text-base">
                {t('common.cancel')}
              </span>
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading || !isAccountTypeAvailable(formData.accountType)} 
              className="min-w-0 flex-1 sm:flex-none"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2 flex-shrink-0"></div>
                  <span className="truncate text-sm sm:text-base">
                    {t('accounts.creating')}
                  </span>
                </>
              ) : (
                <span className="truncate text-sm sm:text-base">
                  {!isAccountTypeAvailable(formData.accountType) ? 'Тип недоступен' : t('accounts.create')}
                </span>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// Transfer Dialog Component
function TransferDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
  accounts
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: TransferRequest) => void
  isLoading: boolean
  accounts: Account[]
}) {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const [formData, setFormData] = useState<TransferRequest>({
    senderAccountId: '',
    receiverAccountNumber: '',
    amount: 0,
    description: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t('accounts.transfer')}</DialogTitle>
          <DialogDescription>
            {t('accounts.transferDescription')}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="senderAccount">{t('accounts.fromAccount')}</Label>
            <Select
              value={formData.senderAccountId}
              onValueChange={(value) => setFormData({ ...formData, senderAccountId: value })}
            >
              <SelectTrigger id="senderAccount">
                <SelectValue placeholder={t('accounts.selectSenderAccount')} />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.accountNumber} - {t('accounts.types.' + account.accountType.toLowerCase())}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
                     <div className="space-y-2">
             <Label htmlFor="receiverAccount">{t('accounts.toAccount')}</Label>
             <Input
               id="receiverAccount"
               type="text"
               value={formData.receiverAccountNumber}
               onChange={(e) => setFormData({ ...formData, receiverAccountNumber: e.target.value })}
               placeholder={t('accounts.enterAccountNumber')}
             />
           </div>
          
          <div className="space-y-2">
            <Label htmlFor="amount">{t('accounts.amount')}</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">{t('accounts.description')}</Label>
            <Input
              id="description"
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder={t('accounts.transferDescriptionPlaceholder')}
            />
          </div>
          
          <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="min-w-0 flex-1 sm:flex-none">
              <span className="truncate text-sm sm:text-base">
                {t('common.cancel')}
              </span>
            </Button>
            <Button type="submit" disabled={isLoading} className="min-w-0 flex-1 sm:flex-none">
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2 flex-shrink-0"></div>
                  <span className="truncate text-sm sm:text-base">
                    {t('accounts.transferring')}
                  </span>
                </>
              ) : (
                <span className="truncate text-sm sm:text-base">
                  {t('accounts.transfer')}
                </span>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// Delete Account Dialog Component
function DeleteAccountDialog({ 
  open, 
  onOpenChange, 
  onConfirm, 
  isLoading,
  account
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  isLoading: boolean
  account: Account | null
}) {
  const { language } = useLanguage()
  const { t } = useTranslation(language)

  if (!account) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-destructive">{t('accounts.delete')}</DialogTitle>
          <DialogDescription>
            {t('accounts.deleteDescription')}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Balance Warning */}
          {account.balance > 0 && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-6 h-6 bg-yellow-100 dark:bg-yellow-800 rounded-full flex items-center justify-center">
                    <span className="text-yellow-600 dark:text-yellow-400 text-sm font-medium">⚠</span>
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                    {t('accounts.deleteWithBalanceWarning')}
                  </h4>
                  <div className="mt-2 text-sm text-yellow-700 dark:text-yellow-300">
                    <p><strong>Current Balance:</strong> {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: account.currency || 'USD',
                    }).format(account.balance)}</p>
                  </div>
                  <div className="mt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        onOpenChange(false)
                        // TODO: Open transfer dialog to transfer funds
                      }}
                      className="w-full min-w-0 px-3 py-2"
                    >
                      <ArrowUpRight className="h-4 w-4 mr-1.5 flex-shrink-0" />
                      <span className="truncate text-xs sm:text-sm">
                        {t('accounts.transferFundsFirst')}
                      </span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* General Warning */}
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-6 h-6 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center">
                  <span className="text-red-600 dark:text-red-400 text-sm font-medium">!</span>
                </div>
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-medium text-red-800 dark:text-red-200">
                  {t('accounts.deleteWarning')}
                </h4>
                <div className="mt-2 text-sm text-red-700 dark:text-red-300">
                  <p><strong>Account:</strong> {account.accountNumber}</p>
                  <p><strong>Type:</strong> {account.accountType}</p>
                  <p><strong>Balance:</strong> {new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: account.currency || 'USD',
                  }).format(account.balance)}</p>
                </div>
              </div>
            </div>
          </div>
          
          <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="min-w-0 flex-1 sm:flex-none">
              <span className="truncate text-sm sm:text-base">
                {t('common.cancel')}
              </span>
            </Button>
            <Button 
              type="button" 
              variant="destructive" 
              onClick={onConfirm}
              disabled={isLoading}
              className="min-w-0 flex-1 sm:flex-none"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2 flex-shrink-0"></div>
                  <span className="truncate text-sm sm:text-base">
                    {t('accounts.deleting')}
                  </span>
                </>
              ) : (
                <span className="truncate text-sm sm:text-base">
                  {t('accounts.delete')}
                </span>
              )}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}
