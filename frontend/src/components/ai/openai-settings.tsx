'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { 
  Settings, 
  Key, 
  CheckCircle, 
  AlertTriangle, 
  Eye, 
  EyeOff,
  TestTube,
  DollarSign,
  Info
} from 'lucide-react'
import { openAIService } from '@/services/openai-service'
import { useToast } from '@/components/ui/toast'

export function OpenAISettings() {
  const { addToast } = useToast()
  const [apiKey, setApiKey] = useState('')
  const [showApiKey, setShowApiKey] = useState(false)
  const [isTesting, setIsTesting] = useState(false)
  const [isConfigured, setIsConfigured] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle')
  const [usageInfo, setUsageInfo] = useState<{ totalTokens: number; cost: number } | null>(null)

  useEffect(() => {
    // Проверяем текущую конфигурацию при загрузке
    const currentApiKey = openAIService.getApiKey()
    if (currentApiKey) {
      setApiKey(currentApiKey)
      setIsConfigured(true)
      // Скрываем полный ключ, показываем только первые и последние символы
      setApiKey(currentApiKey.substring(0, 4) + '...' + currentApiKey.substring(currentApiKey.length - 4))
    }
  }, [])

  const handleSaveApiKey = async () => {
    if (!apiKey.trim()) {
      addToast('error', 'Ошибка', 'Введите API ключ OpenAI')
      return
    }

    try {
      openAIService.setApiKey(apiKey.trim())
      setIsConfigured(true)
      setConnectionStatus('idle')
      
      addToast('success', 'Успешно', 'API ключ сохранен')

      // Скрываем полный ключ
      setApiKey(apiKey.substring(0, 4) + '...' + apiKey.substring(apiKey.length - 4))
    } catch (error) {
      addToast('error', 'Ошибка', 'Не удалось сохранить API ключ')
    }
  }

  const handleTestConnection = async () => {
    if (!openAIService.isConfigured()) {
      addToast('error', 'Ошибка', 'Сначала настройте API ключ')
      return
    }

    setIsTesting(true)
    setConnectionStatus('testing')

    try {
      const isConnected = await openAIService.testConnection()
      
      if (isConnected) {
        setConnectionStatus('success')
        addToast('success', 'Успешно', 'Подключение к OpenAI API установлено')
      } else {
        setConnectionStatus('error')
        addToast('error', 'Ошибка', 'Не удалось подключиться к OpenAI API')
      }
    } catch (error) {
      setConnectionStatus('error')
      addToast('error', 'Ошибка', 'Ошибка при тестировании подключения')
    } finally {
      setIsTesting(false)
    }
  }

  const handleRemoveApiKey = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('openai_api_key')
    }
    setApiKey('')
    setIsConfigured(false)
    setConnectionStatus('idle')
    setUsageInfo(null)
    
    addToast('success', 'Успешно', 'API ключ удален')
  }

  const getConnectionStatusIcon = () => {
    switch (connectionStatus) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-600" />
      case 'testing':
        return <TestTube className="h-4 w-4 text-blue-600 animate-pulse" />
      default:
        return <Info className="h-4 w-4 text-gray-600" />
    }
  }

  const getConnectionStatusText = () => {
    switch (connectionStatus) {
      case 'success':
        return 'Подключено'
      case 'error':
        return 'Ошибка подключения'
      case 'testing':
        return 'Тестирование...'
      default:
        return 'Не тестировалось'
    }
  }

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'success':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'error':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'testing':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div className="flex items-center space-x-3">
        <Settings className="h-6 w-6 text-blue-600" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Настройки OpenAI API
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Настройте подключение к AI для получения реальных рекомендаций
          </p>
        </div>
      </div>

      {/* Основные настройки */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Key className="h-5 w-5 text-blue-600" />
            <span>API Ключ</span>
            {isConfigured && (
              <Badge variant="default" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                <CheckCircle className="h-3 w-3 mr-1" />
                Настроено
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="api-key">OpenAI API Ключ</Label>
            <div className="flex space-x-2">
              <Input
                id="api-key"
                type={showApiKey ? 'text' : 'password'}
                placeholder="sk-..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="flex-1"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowApiKey(!showApiKey)}
                type="button"
              >
                {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-gray-500">
              Получите API ключ на{' '}
              <a 
                href="https://platform.openai.com/api-keys" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                platform.openai.com
              </a>
            </p>
          </div>

          <div className="flex space-x-2">
            {!isConfigured ? (
              <Button onClick={handleSaveApiKey} className="bg-blue-600 hover:bg-blue-700">
                <Key className="h-4 w-4 mr-2" />
                Сохранить ключ
              </Button>
            ) : (
              <>
                <Button onClick={handleTestConnection} disabled={isTesting}>
                  <TestTube className="h-4 w-4 mr-2" />
                  {isTesting ? 'Тестирование...' : 'Тестировать подключение'}
                </Button>
                <Button variant="outline" onClick={handleRemoveApiKey}>
                  Удалить ключ
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Статус подключения */}
      {isConfigured && (
        <Card>
          <CardHeader>
            <CardTitle>Статус подключения</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {getConnectionStatusIcon()}
                <span className="text-sm font-medium">Статус:</span>
                <Badge className={getConnectionStatusColor()}>
                  {getConnectionStatusText()}
                </Badge>
              </div>
              
              {connectionStatus === 'success' && (
                <div className="flex items-center space-x-2 text-sm text-green-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Готов к использованию</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Информация об использовании */}
      {isConfigured && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <span>Использование API</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">0</div>
                <div className="text-sm text-gray-500">Использовано токенов</div>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-2xl font-bold text-green-600">$0.00</div>
                <div className="text-sm text-gray-500">Примерная стоимость</div>
              </div>
            </div>
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-start space-x-2">
                <Info className="h-4 w-4 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-700 dark:text-blue-300">
                  <p className="font-medium mb-1">О стоимости:</p>
                  <ul className="space-y-1">
                    <li>• GPT-3.5-turbo: ~$0.002 за 1000 токенов</li>
                    <li>• Один запрос обычно использует 100-500 токенов</li>
                    <li>• Примерная стоимость: $0.0002 - $0.001 за запрос</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Инструкции */}
      <Card>
        <CardHeader>
          <CardTitle>Как получить API ключ</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
              <span>Перейдите на <a href="https://platform.openai.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">platform.openai.com</a></span>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
              <span>Войдите в аккаунт или создайте новый</span>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
              <span>Перейдите в раздел "API Keys"</span>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
              <span>Нажмите "Create new secret key"</span>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
              <span>Скопируйте ключ и вставьте в поле выше</span>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
              <div className="text-sm text-yellow-700 dark:text-yellow-300">
                <p className="font-medium mb-1">Важно:</p>
                <p>Храните API ключ в безопасности. Не передавайте его третьим лицам и не публикуйте в открытом доступе.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
