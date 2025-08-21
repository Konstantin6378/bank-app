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
    } catch (error) {
      console.error('Error creating account:', error)
      alert(t('accounts.createError'))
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('accounts.title')}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {t('accounts.description')}
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {t('accounts.create')}
        </Button>
      </div>

      {/* Accounts Grid */}
      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">{t('accounts.loading')}</p>
        </div>
      ) : accounts.length === 0 ? (
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="p-8">
            <div className="text-center">
              <Banknote className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {t('accounts.noAccounts')}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                {t('accounts.noAccountsDescription')}
              </p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                {t('accounts.createFirst')}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map((account) => (
            <Card key={account.id} className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {getAccountIcon(account.accountType)}
                    <div>
                      <CardTitle className="text-lg dark:text-white">
                        {getAccountTypeLabel(account.accountType)}
                      </CardTitle>
                      <CardDescription className="dark:text-gray-300">
                        {account.accountNumber}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant={account.isActive ? "default" : "secondary"}>
                    {account.isActive ? t('accounts.active') : t('accounts.inactive')}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {t('accounts.balance')}
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatAmount(account.balance, account.currency)}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyAccountNumber(account.accountNumber)}
                      className="w-full"
                    >
                      {copiedAccountNumber === account.accountNumber ? (
                        <Check className="h-4 w-4 mr-2" />
                      ) : (
                        <Copy className="h-4 w-4 mr-2" />
                      )}
                      {copiedAccountNumber === account.accountNumber 
                        ? t('accounts.copied') 
                        : t('accounts.copyNumber')
                      }
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        // Set sender account for transfer
                        setShowTransferDialog(true)
                      }}
                      className="w-full"
                    >
                      <ArrowUpRight className="h-4 w-4 mr-2" />
                      {t('accounts.transfer')}
                    </Button>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => openDeleteDialog(account)}
                      className="w-full"
                      disabled={!account.isActive || account.balance > 0}
                      title={account.balance > 0 ? t('accounts.deleteWithBalanceWarning') : ''}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      {account.balance > 0 ? t('accounts.delete') + ' (⛔)' : t('accounts.delete')}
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
  isLoading 
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: CreateAccountRequest) => void
  isLoading: boolean
}) {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const [formData, setFormData] = useState<CreateAccountRequest>({
    accountType: AccountType.CURRENT,
    initialBalance: 0,
    currency: 'USD',
  })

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
                <SelectItem value={AccountType.CURRENT}>
                  {t('accounts.types.current')}
                </SelectItem>
                <SelectItem value={AccountType.SAVINGS}>
                  {t('accounts.types.savings')}
                </SelectItem>
                <SelectItem value={AccountType.BUSINESS}>
                  {t('accounts.types.business')}
                </SelectItem>
              </SelectContent>
            </Select>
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
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {t('accounts.creating')}
                </>
              ) : (
                t('accounts.create')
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
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {t('accounts.transferring')}
                </>
              ) : (
                t('accounts.transfer')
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
                      className="w-full"
                    >
                      <ArrowUpRight className="h-4 w-4 mr-2" />
                      {t('accounts.transferFundsFirst')}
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
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button 
              type="button" 
              variant="destructive" 
              onClick={onConfirm}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {t('accounts.deleting')}
                </>
              ) : (
                t('accounts.delete')
              )}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}
