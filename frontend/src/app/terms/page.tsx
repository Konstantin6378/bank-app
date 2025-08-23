'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, FileText, Shield, Users, AlertTriangle } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function TermsPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={() => router.back()}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Назад
          </Button>
          
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                <FileText className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Правила пользования сайтом
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Последнее обновление: {new Date().toLocaleDateString('ru-RU')}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Введение */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>1. Общие положения</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-700 dark:text-gray-300">
                Настоящие Правила пользования сайтом (далее — «Правила») регулируют отношения между 
                администрацией веб-сайта Bank App (далее — «Сайт») и пользователями Сайта.
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                Использование Сайта означает безоговорочное согласие пользователя с настоящими 
                Правилами и указанными в них условиями. В случае несогласия пользователя с данными 
                условиями использование Сайта должно быть немедленно прекращено.
              </p>
            </CardContent>
          </Card>

          {/* Регистрация */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>2. Регистрация и учетные записи</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">2.1. Требования к регистрации</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Пользователь должен предоставить достоверную и актуальную информацию</li>
                  <li>Запрещается создание более одной учетной записи на одного пользователя</li>
                  <li>Пользователь обязуется обновлять свои данные при их изменении</li>
                  <li>Минимальный возраст пользователя составляет 18 лет</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">2.2. Безопасность аккаунта</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Пользователь несет ответственность за сохранность своих учетных данных</li>
                  <li>Запрещается передача учетных данных третьим лицам</li>
                  <li>При подозрении на компрометацию аккаунта следует немедленно сменить пароль</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Использование сервиса */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>3. Правила использования сервиса</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">3.1. Разрешенные действия</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Создание и управление виртуальными картами</li>
                  <li>Проведение переводов между пользователями</li>
                  <li>Просмотр истории транзакций и аналитики</li>
                  <li>Использование AI-ассистента для финансовых советов</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">3.2. Запрещенные действия</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Использование сервиса в мошеннических целях</li>
                  <li>Попытки взлома или несанкционированного доступа</li>
                  <li>Распространение вредоносного программного обеспечения</li>
                  <li>Нарушение работы сервиса или его компонентов</li>
                  <li>Использование автоматизированных средств без разрешения</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Финансовые операции */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>4. Финансовые операции</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-700 dark:text-gray-300">
                <strong>4.1. Переводы:</strong> Все переводы между пользователями обрабатываются в режиме реального времени. 
                Отмена перевода возможна только до его подтверждения получателем.
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <strong>4.2. Виртуальные карты:</strong> Виртуальные карты предназначены для демонстрационных целей. 
                Реальные финансовые операции не производятся.
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <strong>4.3. Комиссии:</strong> Сервис может взимать комиссии за определенные операции. 
                Размер комиссий указывается перед совершением операции.
              </p>
            </CardContent>
          </Card>

          {/* Ответственность */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5" />
                <span>5. Ответственность и ограничения</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">5.1. Ответственность пользователя</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Пользователь несет полную ответственность за свои действия на Сайте</li>
                  <li>Пользователь обязуется возместить ущерб, причиненный нарушением Правил</li>
                  <li>Пользователь самостоятельно несет риски использования сервиса</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">5.2. Ограничение ответственности сервиса</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Сервис не несет ответственности за технические сбои</li>
                  <li>Администрация не гарантирует бесперебойную работу сайта</li>
                  <li>Ответственность ограничена суммой, не превышающей 1000 рублей</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Изменения */}
          <Card>
            <CardHeader>
              <CardTitle>6. Изменение правил</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300">
                Администрация оставляет за собой право изменять настоящие Правила в любое время. 
                Изменения вступают в силу с момента их публикации на Сайте. Пользователи обязуются 
                регулярно проверять актуальную версию Правил.
              </p>
            </CardContent>
          </Card>

          {/* Контакты */}
          <Card>
            <CardHeader>
              <CardTitle>7. Контактная информация</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300">
                По всем вопросам, связанным с использованием сервиса, вы можете обратиться к нам:
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300 mt-2">
                <li>Email: support@bankapp.com</li>
                <li>Телефон: +7 (800) 123-45-67</li>
                <li>Время работы: ежедневно с 9:00 до 21:00 (МСК)</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            © 2024 Bank App. Все права защищены.
          </p>
        </div>
      </div>
    </div>
  )
}

