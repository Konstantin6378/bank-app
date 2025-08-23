'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { UniversalNavigation } from '@/components/layout/universal-navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { CreateCardDialog } from '@/components/cards/create-card-dialog'
import { CreateCardRequest } from '@/types'
import { cardsAPI } from '@/lib/api'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/locales'

export default function CreateCardPage() {
  const router = useRouter()
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const [isLoading, setIsLoading] = useState(false)

  const handleCreateCard = async (formData: CreateCardRequest) => {
    try {
      setIsLoading(true)
      console.log('=== CREATE CARD DEBUG ===')
      console.log('Form data received:', formData)
      console.log('Card style:', formData.cardStyle)
      console.log('Card type:', formData.cardType)
      console.log('Name:', formData.name)
      console.log('Spending limit:', formData.spendingLimit)
      console.log('========================')
      
      const result = await cardsAPI.create(formData)
      console.log('Card created successfully:', result)
      console.log('Created card style:', result.cardStyle)
      
      alert(t('cards.create') + ' ' + t('common.success'))
      router.push('/cards')
    } catch (error) {
      console.error('Error creating card:', error)
      alert(t('common.error'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <UniversalNavigation 
      currentPage="cards"
      pageTitle="Создание новой карты"
      pageDescription="Создайте новую виртуальную карту для безопасных онлайн-покупок"
    >
      <div className="space-y-8">
        {/* Back Button */}
        <Button 
          variant="outline" 
          onClick={() => router.push('/cards')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Назад к картам
        </Button>

        {/* Create Card Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>Создание новой карты</span>
            </CardTitle>
            <CardDescription>
              Заполните форму для создания новой виртуальной карты
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreateCardDialog
              onCreateCard={handleCreateCard}
              isLoading={isLoading}
              isPage={true}
            />
          </CardContent>
        </Card>
      </div>
    </UniversalNavigation>
  )
}



