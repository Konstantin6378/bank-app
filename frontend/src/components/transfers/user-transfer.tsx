'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PhoneInput } from '@/components/ui/phone-input'
import { AlertCircle, Send, User, CreditCard } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { accountsAPI } from '@/lib/api'

export function UserTransfer() {
  const [recipientIdentifier, setRecipientIdentifier] = useState('')
  const [identifierType, setIdentifierType] = useState<'email' | 'phone'>('email')
  const [amount, setAmount] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { user } = useAuth()

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault()
    
    console.log('=== TRANSFER DEBUG START ===')
    console.log('Identifier type:', identifierType)
    console.log('Recipient identifier:', recipientIdentifier)
    console.log('Amount:', amount)
    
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
      // Сначала найдем аккаунт получателя по email или номеру телефона
      let recipientAccounts: any[]
      if (identifierType === 'email') {
        try {
          // Ищем счета по email
          recipientAccounts = await accountsAPI.searchByEmail(recipientIdentifier)
          console.log('Found accounts by email:', recipientAccounts)
        } catch (searchError) {
          console.error('Error searching by email:', searchError)
          // Продолжаем с пустым массивом, чтобы показать ошибку
          recipientAccounts = []
        }
      } else {
        // Отправляем номер телефона как есть, бэкенд сам разберется с форматами
        const phoneNumber = recipientIdentifier
        console.log('Searching by phone:', phoneNumber)
        console.log('Original phone:', recipientIdentifier)
        
        try {
          // Ищем счета по номеру телефона
          recipientAccounts = await accountsAPI.searchByPhone(phoneNumber)
          console.log('Found accounts by phone:', recipientAccounts)
        } catch (searchError) {
          console.error('Error searching by phone:', searchError)
          // Продолжаем с пустым массивом, чтобы показать ошибку
          recipientAccounts = []
        }
      }
      
      console.log('Recipient accounts found:', recipientAccounts)
      
      if (!recipientAccounts || recipientAccounts.length === 0) {
        if (identifierType === 'phone') {
          throw new Error('Пользователь с таким номером телефона не найден. Возможно, он еще не зарегистрирован или у него нет банковского счета. Попросите получателя зарегистрироваться в системе.')
        } else {
          throw new Error('Пользователь с таким email не найден. Возможно, он еще не зарегистрирован или у него нет банковского счета. Попросите получателя зарегистрироваться в системе.')
        }
      }
      const recipientAccount = recipientAccounts[0]
      console.log('Selected recipient account:', recipientAccount)
      
      // Получим наши аккаунты
      console.log('Getting sender accounts...')
      const myAccounts = await accountsAPI.getAll()
      console.log('My accounts:', myAccounts)
      
      if (myAccounts.length === 0) {
        throw new Error('У вас нет активных счетов')
      }
      
      // Используем первый активный аккаунт
      const senderAccount = myAccounts.find(acc => acc.isActive) || myAccounts[0]
      console.log('Selected sender account:', senderAccount)
      
      const transferData = {
        senderAccountId: senderAccount.id,
        receiverAccountNumber: recipientAccount.accountNumber,
        amount: numAmount,
        description: `Перевод пользователю ${recipientIdentifier}`
      }
      
      console.log('Making transfer with data:', transferData)
      
      await accountsAPI.transfer(transferData)
      
      console.log('Transfer completed successfully')
      setSuccess(`Перевод ${numAmount}₽ пользователю ${recipientIdentifier} выполнен успешно`)
      setRecipientIdentifier('')
      setAmount('')
    } catch (error: any) {
      console.error('=== TRANSFER ERROR ===')
      console.error('Transfer error details:', error)
      console.error('Error response:', error.response)
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
      
      let errorMessage = 'Ошибка при выполнении перевода'
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.message) {
        errorMessage = error.message
      } else if (error.response?.status) {
        errorMessage = `HTTP ${error.response.status}: ${error.response.statusText || 'Ошибка сервера'}`
      }
      
      setError(errorMessage)
    } finally {
      setIsLoading(false)
      console.log('=== TRANSFER DEBUG END ===')
    }
  }

  const handleIdentifierChange = (value: string) => {
    setRecipientIdentifier(value)
    // Очищаем предыдущие сообщения при изменении идентификатора
    setError('')
    setSuccess('')
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Send className="h-5 w-5" />
          <span>Перевод между пользователями</span>
        </CardTitle>
        <CardDescription>
          Отправьте деньги другому пользователю по email или номеру телефона
        </CardDescription>
        <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-md">
          <p className="text-xs text-blue-600 dark:text-blue-400">
            💡 <strong>Важно:</strong> Получатель должен быть зарегистрирован в системе и иметь банковский счет. 
            При регистрации автоматически создается банковский счет.
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleTransfer} className="space-y-4">
          <div className="space-y-2">
            <Label>Тип идентификатора</Label>
            <div className="flex space-x-2">
              <Button
                type="button"
                variant={identifierType === 'email' ? 'default' : 'outline'}
                onClick={() => {
                  setIdentifierType('email')
                  setError('')
                  setSuccess('')
                }}
                className="flex-1"
              >
                Email
              </Button>
              <Button
                type="button"
                variant={identifierType === 'phone' ? 'default' : 'outline'}
                onClick={() => {
                  setIdentifierType('phone')
                  setError('')
                  setSuccess('')
                }}
                className="flex-1"
              >
                Номер телефона
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="recipient-identifier">
              {identifierType === 'email' ? 'Email получателя' : 'Номер телефона получателя'}
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-gray-400 z-10" />
              {identifierType === 'email' ? (
                <Input
                  id="recipient-identifier"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCorrect="on"
                  autoCapitalize="off"
                  spellCheck={true}
                  placeholder="user@example.com"
                  value={recipientIdentifier}
                  onChange={(e) => {
                    setRecipientIdentifier(e.target.value)
                    setError('')
                    setSuccess('')
                  }}
                  className="pl-10"
                  required
                />
              ) : (
                <PhoneInput
                  id="recipient-identifier"
                  value={recipientIdentifier}
                  onChange={handleIdentifierChange}
                  placeholder="+7 (___) ___-__-__"
                  className="[&>input]:pl-10"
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
                placeholder="100"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value)
                  setError('')
                  setSuccess('')
                }}
                className="pl-10"
                min="0.01"
                step="0.01"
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
              <div className="h-4 w-4 bg-green-500 rounded-full flex-shrink-0"></div>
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
                <span>Выполняется...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Send className="h-4 w-4" />
                <span>Отправить</span>
              </div>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
