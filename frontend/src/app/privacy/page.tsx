'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Shield, Lock, Eye, Database, UserCheck } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function PrivacyPage() {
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
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                <Shield className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Политика конфиденциальности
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
                <UserCheck className="h-5 w-5" />
                <span>1. Общие положения</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-700 dark:text-gray-300">
                Настоящая Политика конфиденциальности (далее — «Политика») определяет порядок обработки 
                и защиты информации о пользователях сервиса Bank App (далее — «Сервис»).
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                Мы серьезно относимся к защите вашей персональной информации и обязуемся обеспечивать 
                ее конфиденциальность в соответствии с требованиями действующего законодательства.
              </p>
            </CardContent>
          </Card>

          {/* Какие данные собираем */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="h-5 w-5" />
                <span>2. Какие данные мы собираем</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">2.1. Персональные данные</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Имя и фамилия</li>
                  <li>Адрес электронной почты</li>
                  <li>Номер телефона</li>
                  <li>Пароль (в зашифрованном виде)</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">2.2. Данные об использовании</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>IP-адрес и местоположение</li>
                  <li>Информация о браузере и устройстве</li>
                  <li>Время и частота посещений</li>
                  <li>Действия, совершаемые в приложении</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">2.3. Финансовые данные</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>История транзакций</li>
                  <li>Информация о виртуальных картах</li>
                  <li>Данные о переводах</li>
                  <li>Аналитика расходов</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Как используем данные */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Eye className="h-5 w-5" />
                <span>3. Как мы используем ваши данные</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">3.1. Основные цели использования</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Предоставление и улучшение наших услуг</li>
                  <li>Обеспечение безопасности аккаунта</li>
                  <li>Связь с пользователями по важным вопросам</li>
                  <li>Соблюдение требований законодательства</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">3.2. Аналитика и улучшения</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Анализ использования сервиса</li>
                  <li>Выявление и исправление ошибок</li>
                  <li>Разработка новых функций</li>
                  <li>Персонализация пользовательского опыта</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Защита данных */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Lock className="h-5 w-5" />
                <span>4. Защита ваших данных</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">4.1. Технические меры защиты</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Шифрование данных при передаче (SSL/TLS)</li>
                  <li>Хеширование паролей с использованием bcrypt</li>
                  <li>Регулярные резервные копии</li>
                  <li>Мониторинг безопасности 24/7</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">4.2. Организационные меры</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Ограниченный доступ к персональным данным</li>
                  <li>Обучение сотрудников вопросам безопасности</li>
                  <li>Регулярные аудиты безопасности</li>
                  <li>Соблюдение принципа минимизации данных</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Передача данных */}
          <Card>
            <CardHeader>
              <CardTitle>5. Передача данных третьим лицам</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-700 dark:text-gray-300">
                <strong>5.1. Общее правило:</strong> Мы не продаем, не сдаем в аренду и не передаем 
                ваши персональные данные третьим лицам без вашего согласия.
              </p>
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">5.2. Исключения</h4>
                <p className="text-gray-700 dark:text-gray-300 mb-2">
                  Передача данных возможна только в следующих случаях:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>По требованию уполномоченных государственных органов</li>
                  <li>Для предотвращения мошенничества</li>
                  <li>С вашего явного согласия</li>
                  <li>Поставщикам технических услуг (с соблюдением конфиденциальности)</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Ваши права */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <UserCheck className="h-5 w-5" />
                <span>6. Ваши права</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-700 dark:text-gray-300">
                В соответствии с законодательством о защите персональных данных, вы имеете право:
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                <li>Получать информацию о обработке ваших данных</li>
                <li>Требовать исправления неточных данных</li>
                <li>Требовать удаления ваших данных</li>
                <li>Ограничивать обработку данных</li>
                <li>Возражать против обработки данных</li>
                <li>Получать копию ваших данных</li>
                <li>Подавать жалобы в надзорные органы</li>
              </ul>
            </CardContent>
          </Card>

          {/* Cookies */}
          <Card>
            <CardHeader>
              <CardTitle>7. Использование cookies</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-700 dark:text-gray-300">
                <strong>7.1. Что такое cookies:</strong> Cookies — это небольшие текстовые файлы, 
                которые сохраняются на вашем устройстве при посещении сайта.
              </p>
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">7.2. Типы cookies, которые мы используем</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li><strong>Необходимые:</strong> для базового функционирования сайта</li>
                  <li><strong>Функциональные:</strong> для запоминания ваших предпочтений</li>
                  <li><strong>Аналитические:</strong> для анализа использования сайта</li>
                  <li><strong>Рекламные:</strong> не используются</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Хранение данных */}
          <Card>
            <CardHeader>
              <CardTitle>8. Сроки хранения данных</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                <li><strong>Данные аккаунта:</strong> до удаления аккаунта пользователем</li>
                <li><strong>История транзакций:</strong> 3 года с даты совершения</li>
                <li><strong>Логи доступа:</strong> 1 год</li>
                <li><strong>Данные поддержки:</strong> 2 года с последнего обращения</li>
              </ul>
              <p className="text-gray-700 dark:text-gray-300 mt-4">
                После истечения сроков хранения данные удаляются безвозвратно.
              </p>
            </CardContent>
          </Card>

          {/* Изменения политики */}
          <Card>
            <CardHeader>
              <CardTitle>9. Изменения политики</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300">
                Мы можем периодически обновлять настоящую Политику конфиденциальности. 
                О существенных изменениях мы уведомим вас по электронной почте или через 
                уведомления в приложении за 30 дней до вступления изменений в силу.
              </p>
            </CardContent>
          </Card>

          {/* Контакты */}
          <Card>
            <CardHeader>
              <CardTitle>10. Контактная информация</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                По всем вопросам, касающимся обработки персональных данных, вы можете обратиться к нам:
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                <li>Email: privacy@bankapp.com</li>
                <li>Телефон: +7 (800) 123-45-67</li>
                <li>Почтовый адрес: 123456, г. Москва, ул. Примерная, д. 1</li>
                <li>Ответственный за обработку ПД: Иванов И.И.</li>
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

