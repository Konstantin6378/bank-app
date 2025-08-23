'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PhoneInput } from '@/components/ui/phone-input'
import { AlertCircle, Send, User, CreditCard, History, ArrowRight, CheckCircle } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { accountsAPI } from '@/lib/api'
import { useToast } from '@/components/ui/toast'
import { UniversalNavigation } from '@/components/layout/universal-navigation'

interface TransferHistoryItem {
  id: string
  senderAccountId: string
  receiverAccountId: string
  amount: number
  description: string
  status: string
  createdAt: string
  senderAccount: {
    user: {
      email: string
      firstName: string
      lastName: string
    }
  }
  receiverAccount: {
    user: {
      email: string
      firstName: string
      lastName: string
    }
  }
}

export default function TransfersPage() {
  const [recipientIdentifier, setRecipientIdentifier] = useState('')
  const [identifierType, setIdentifierType] = useState<'email' | 'phone' | 'account'>('email')
  const [amount, setAmount] = useState('')
  const [selectedSenderAccount, setSelectedSenderAccount] = useState('')
  const [userAccounts, setUserAccounts] = useState<any[]>([])
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [transferHistory, setTransferHistory] = useState<TransferHistoryItem[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = useState(true)
  
  const { user } = useAuth()
  const { addToast } = useToast()

  useEffect(() => {
    loadTransferHistory()
    loadUserAccounts()
  }, [])

  const loadUserAccounts = async () => {
    try {
      setIsLoadingAccounts(true)
      const accounts = await accountsAPI.getAll()
      setUserAccounts(accounts)
      if (accounts.length > 0) {
        setSelectedSenderAccount(accounts[0].id)
      }
    } catch (error) {
      console.error('Error loading user accounts:', error)
      addToast('error', 'Ошибка', 'Не удалось загрузить ваши счета', 5000)
    } finally {
      setIsLoadingAccounts(false)
    }
  }

  const loadTransferHistory = async () => {
    try {
      setIsLoadingHistory(true)
      const history = await accountsAPI.getTransferHistory()
      setTransferHistory(history)
    } catch (error) {
      console.error('Error loading transfer history:', error)
      addToast('error', 'Ошибка', 'Не удалось загрузить историю переводов', 5000)
    } finally {
      setIsLoadingHistory(false)
    }
  }

  // Обработчик изменения типа идентификатора
  const handleIdentifierTypeChange = (type: 'email' | 'phone' | 'account') => {
    setIdentifierType(type)
    setRecipientIdentifier('')
  }

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!recipientIdentifier || !amount) {
      setError('Заполните все поля')
      return
    }

    const numAmount = parseFloat(amount)
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Введите корректную сумму')
      return
    }

    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      // Сначала найдем аккаунт получателя по выбранному типу
      let recipientAccounts: any[]
      
      if (identifierType === 'email') {
        recipientAccounts = await accountsAPI.searchByEmail(recipientIdentifier)
      } else if (identifierType === 'phone') {
        // Для телефона убираем +7 если он есть
        const phoneNumber = recipientIdentifier.startsWith('+7') 
          ? recipientIdentifier.slice(2) 
          : recipientIdentifier
        recipientAccounts = await accountsAPI.searchByPhone(phoneNumber)
      } else {
        // Поиск по номеру счета
        try {
          const account = await accountsAPI.getByNumber(recipientIdentifier)
          recipientAccounts = [account]
        } catch {
          recipientAccounts = []
        }
      }
      
      if (!recipientAccounts || recipientAccounts.length === 0) {
        throw new Error('Получатель не найден')
      }
      const recipientAccount = recipientAccounts[0]
      
      // Проверяем, выбран ли счет отправителя
      if (!selectedSenderAccount) {
        throw new Error('Выберите счет для отправки')
      }
      
      // Получаем выбранный счет отправителя
      const senderAccount = userAccounts.find(acc => acc.id === selectedSenderAccount)
      if (!senderAccount) {
        throw new Error('Выбранный счет не найден')
      }
      
      // Проверяем баланс
      if (senderAccount.balance < numAmount) {
        throw new Error('Недостаточно средств на выбранном счете')
      }
      
      await accountsAPI.transfer({
        senderAccountId: senderAccount.id,
        receiverAccountNumber: recipientAccount.accountNumber,
        amount: numAmount,
        description: `Перевод пользователю ${recipientIdentifier}`
      })
      
      setSuccess(`Перевод ${numAmount}₽ пользователю ${recipientIdentifier} выполнен успешно`)
      setRecipientIdentifier('')
      setAmount('')
      
      // Показываем уведомление об успехе
      addToast('success', 'Перевод выполнен', `Перевод ${numAmount}₽ успешно отправлен`, 3000)
      
      // Перезагружаем историю переводов
      loadTransferHistory()
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Ошибка при выполнении перевода'
      setError(errorMessage)
      addToast('error', 'Ошибка перевода', errorMessage, 5000)
    } finally {
      setIsLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <UniversalNavigation 
      currentPage="transfers"
      pageTitle="Переводы средств"
      pageDescription="Отправляйте деньги другим пользователям различными способами"
    >
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Форма перевода */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Send className="h-5 w-5" />
              <span>Новый перевод</span>
            </CardTitle>
            <CardDescription>
              Отправьте деньги другому пользователю
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleTransfer} className="space-y-4">
              <div className="space-y-2">
                <Label>Способ поиска получателя</Label>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    type="button"
                    variant={identifierType === 'email' ? 'default' : 'outline'}
                    onClick={() => handleIdentifierTypeChange('email')}
                    className="text-sm"
                  >
                    Email
                  </Button>
                  <Button
                    type="button"
                    variant={identifierType === 'phone' ? 'default' : 'outline'}
                    onClick={() => handleIdentifierTypeChange('phone')}
                    className="text-sm"
                  >
                    Телефон
                  </Button>
                  <Button
                    type="button"
                    variant={identifierType === 'account' ? 'default' : 'outline'}
                    onClick={() => handleIdentifierTypeChange('account')}
                    className="text-sm"
                  >
                    Счет
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Счет для отправки</Label>
                {isLoadingAccounts ? (
                  <div className="flex justify-center py-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  </div>
                ) : userAccounts.length === 0 ? (
                  <p className="text-sm text-red-500">У вас нет активных счетов</p>
                ) : (
                  <select
                    value={selectedSenderAccount}
                    onChange={(e) => setSelectedSenderAccount(e.target.value)}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-transparent dark:bg-gray-800 text-gray-900 dark:text-white"
                    required
                  >
                    {userAccounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.accountNumber} - {account.accountType} (Баланс: {account.balance}₽)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="recipient-identifier">
                  {identifierType === 'email' ? 'Email получателя' : 
                   identifierType === 'phone' ? 'Номер телефона получателя' : 
                   'Номер счета получателя'}
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-gray-400 z-10" />
                  {identifierType === 'phone' ? (
                    <PhoneInput
                      id="recipient-identifier"
                      value={recipientIdentifier}
                      onChange={setRecipientIdentifier}
                      placeholder="+7 (___) ___-__-__"
                      className="[&>input]:pl-10"
                    />
                  ) : (
                    <Input
                      id="recipient-identifier"
                      name={identifierType === 'email' ? 'email' : 'account'}
                      type={identifierType === 'email' ? 'email' : 'text'}
                      inputMode={identifierType === 'email' ? 'email' : 'text'}
                      autoComplete={identifierType === 'email' ? 'email' : 'off'}
                      autoCorrect={identifierType === 'email' ? 'on' : 'off'}
                      autoCapitalize={identifierType === 'email' ? 'off' : 'off'}
                      spellCheck={identifierType === 'email' ? true : false}
                      placeholder={
                        identifierType === 'email' ? 'user@example.com' : 'Номер счета'
                      }
                      value={recipientIdentifier}
                      onChange={(e) => setRecipientIdentifier(e.target.value)}
                      className="pl-10"
                      required
                    />
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Сумма (₽)</Label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center space-x-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-md">
                  <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              {success && (
                <div className="flex items-center space-x-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-md">
                  <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                  <p className="text-sm text-green-600 dark:text-green-400">{success}</p>
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Выполняется перевод...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Send className="h-4 w-4" />
                    <span>Отправить деньги</span>
                  </div>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* История переводов */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <History className="h-5 w-5" />
              <span>История переводов</span>
            </CardTitle>
            <CardDescription>
              Ваши последние переводы
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingHistory ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : transferHistory.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <History className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>История переводов пуста</p>
                <p className="text-sm">Совершите первый перевод, чтобы увидеть его здесь</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {transferHistory.map((transfer) => (
                  <div key={transfer.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <ArrowRight className="h-4 w-4 text-blue-500" />
                        <span className="font-medium">
                          {transfer.amount}₽
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {transfer.description}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDate(transfer.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">
                        {transfer.senderAccount.user.firstName || transfer.senderAccount.user.email}
                      </div>
                      <div className="text-sm text-gray-500">
                        {transfer.receiverAccount.user.firstName || transfer.receiverAccount.user.email}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </UniversalNavigation>
  )
}
