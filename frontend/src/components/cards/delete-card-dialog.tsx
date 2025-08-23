'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, Trash2 } from 'lucide-react'

interface DeleteCardDialogProps {
  card: {
    id: string
    name?: string
    cardNumber: string
    cardType: string
  }
  onDelete: (cardId: string) => Promise<void>
  isLoading?: boolean
}

export function DeleteCardDialog({ card, onDelete, isLoading = false }: DeleteCardDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    try {
      setIsDeleting(true)
      await onDelete(card.id)
      setIsOpen(false)
    } catch (error) {
      console.error('Error deleting card:', error)
    } finally {
      setIsDeleting(false)
    }
  }

  if (!isOpen) {
    return (
      <Button
        variant="destructive"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="flex items-center space-x-1"
      >
        <Trash2 className="h-4 w-4" />
        <span>Удалить</span>
      </Button>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            <span>Подтверждение удаления</span>
          </CardTitle>
          <CardDescription>
            Это действие нельзя отменить. Карта будет деактивирована навсегда.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Card Info */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Карта:</span>
                <span className="font-medium">
                  {card.name || `${card.cardType} ••••${card.cardNumber.slice(-4)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Номер:</span>
                <span className="font-mono text-sm">
                  ••••{card.cardNumber.slice(-4)}
                </span>
              </div>
            </div>
          </div>

          {/* Warning */}
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-red-800 dark:text-red-200">
                  Внимание!
                </p>
                <p className="text-sm text-red-700 dark:text-red-300">
                  После удаления карта будет деактивирована и её нельзя будет восстановить. 
                  Все связанные с картой операции останутся в истории.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isDeleting}
              className="flex-1"
            >
              Отмена
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex-1"
            >
              {isDeleting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Удаление...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Удалить карту
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}



