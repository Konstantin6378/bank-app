'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
        recipientAccounts = await accountsAPI.searchByEmail(recipientIdentifier)
      } else {
        recipientAccounts = await accountsAPI.searchByPhone(recipientIdentifier)
      }
      
      if (!recipientAccounts || recipientAccounts.length === 0) {
        throw new Error('Пользователь не найден')
      }
      const recipientAccount = recipientAccounts[0]
      
      // Получим наши аккаунты
      const myAccounts = await accountsAPI.getAll()
      if (myAccounts.length === 0) {
        throw new Error('У вас нет активных счетов')
      }
      
      // Используем первый активный аккаунт
      const senderAccount = myAccounts.find(acc => acc.isActive) || myAccounts[0]
      
      await accountsAPI.transfer({
        senderAccountId: senderAccount.id,
        receiverAccountNumber: recipientAccount.accountNumber,
        amount: numAmount,
        description: `Перевод пользователю ${recipientIdentifier}`
      })
      
      setSuccess(`Перевод ${numAmount}₽ пользователю ${recipientIdentifier} выполнен успешно`)
      setRecipientIdentifier('')
      setAmount('')
    } catch (error: any) {
      setError(error.response?.data?.message || 'Ошибка при выполнении перевода')
    } finally {
      setIsLoading(false)
    }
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
      </CardHeader>
      <CardContent>
        <form onSubmit={handleTransfer} className="space-y-4">
          <div className="space-y-2">
            <Label>Тип идентификатора</Label>
            <div className="flex space-x-2">
              <Button
                type="button"
                variant={identifierType === 'email' ? 'default' : 'outline'}
                onClick={() => setIdentifierType('email')}
                className="flex-1"
              >
                Email
              </Button>
              <Button
                type="button"
                variant={identifierType === 'phone' ? 'default' : 'outline'}
                onClick={() => setIdentifierType('phone')}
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
              <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="recipient-identifier"
                type={identifierType === 'email' ? 'email' : 'tel'}
                placeholder={identifierType === 'email' ? 'user@example.com' : '+7 (___) ___-__-__'}
                value={recipientIdentifier}
                onChange={(e) => setRecipientIdentifier(e.target.value)}
                className="pl-10"
                required
              />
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
                onChange={(e) => setAmount(e.target.value)}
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
