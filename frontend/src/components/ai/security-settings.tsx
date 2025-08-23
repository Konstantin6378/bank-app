'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { 
  Shield, 
  Lock, 
  Eye, 
  EyeOff,
  QrCode,
  Clock,
  AlertTriangle,
  CheckCircle,
  Info,
  Download,
  Upload,
  Trash2,
  RefreshCw,
  Key,
  Smartphone,
  History,
  Settings
} from 'lucide-react'
import { securityService, type SecuritySettings, type SecurityEvent, type TwoFactorSetup } from '@/services/security-service'
import { useToast } from '@/components/ui/toast'

export function SecuritySettings() {
  const { addToast } = useToast()
  const [settings, setSettings] = useState<SecuritySettings | null>(null)
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([])
  const [twoFactorSetup, setTwoFactorSetup] = useState<TwoFactorSetup | null>(null)
  const [showTwoFactorModal, setShowTwoFactorModal] = useState(false)
  const [verificationCode, setVerificationCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showBackupCodes, setShowBackupCodes] = useState(false)

  useEffect(() => {
    loadSecurityData()
  }, [])

  const loadSecurityData = () => {
    const currentSettings = securityService.getSecuritySettings()
    setSettings(currentSettings)
    
    const events = securityService.getSecurityEvents(20)
    setSecurityEvents(events)
  }

  const updateSetting = (key: keyof SecuritySettings, value: any) => {
    if (!settings) return

    const newSettings = { ...settings, [key]: value }
    securityService.updateSecuritySettings(newSettings)
    setSettings(newSettings)
    
    addToast('success', 'Успешно', 'Настройка безопасности обновлена')
  }

  const handleSetupTwoFactor = async () => {
    setIsLoading(true)
    try {
      const setup = await securityService.setupTwoFactor()
      setTwoFactorSetup(setup)
      setShowTwoFactorModal(true)
    } catch (error) {
      addToast('error', 'Ошибка', 'Не удалось настроить двухфакторную аутентификацию')
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerifyTwoFactor = async () => {
    if (!verificationCode.trim()) {
      addToast('error', 'Ошибка', 'Введите код верификации')
      return
    }

    setIsLoading(true)
    try {
      const isValid = await securityService.verifyTwoFactorCode(verificationCode)
      
      if (isValid) {
              addToast('success', 'Успешно', 'Двухфакторная аутентификация активирована')
        
        setShowTwoFactorModal(false)
        setVerificationCode('')
        setTwoFactorSetup(null)
        loadSecurityData()
      } else {
        addToast('error', 'Ошибка', 'Неверный код верификации')
      }
    } catch (error) {
      addToast('error', 'Ошибка', 'Ошибка верификации кода')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDisableTwoFactor = async () => {
    setIsLoading(true)
    try {
      const success = await securityService.disableTwoFactor()
      
      if (success) {
        addToast('success', 'Успешно', 'Двухфакторная аутентификация отключена')
        
        loadSecurityData()
      }
    } catch (error) {
      addToast('error', 'Ошибка', 'Не удалось отключить двухфакторную аутентификацию')
    } finally {
      setIsLoading(false)
    }
  }

  const handleExportSecurityData = () => {
    try {
      const data = securityService.exportSecurityData()
      const blob = new Blob([data], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `security-data-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      addToast('success', 'Успешно', 'Данные безопасности экспортированы')
    } catch (error) {
      addToast('error', 'Ошибка', 'Не удалось экспортировать данные')
    }
  }

  const handleImportSecurityData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = e.target?.result as string
        const success = securityService.importSecurityData(data)
        
        if (success) {
          addToast('success', 'Успешно', 'Данные безопасности импортированы')
          
          loadSecurityData()
        } else {
          addToast('error', 'Ошибка', 'Не удалось импортировать данные')
        }
      } catch (error) {
        addToast('error', 'Ошибка', 'Ошибка при импорте данных')
      }
    }
    reader.readAsText(file)
  }

  const handleCleanupOldData = () => {
    securityService.cleanupOldData()
    loadSecurityData()
    
    addToast('success', 'Успешно', 'Старые данные безопасности очищены')
  }

  const getSeverityColor = (severity: SecurityEvent['severity']) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const getEventTypeIcon = (type: SecurityEvent['type']) => {
    switch (type) {
      case 'login': return <Key className="h-4 w-4" />
      case 'logout': return <Lock className="h-4 w-4" />
      case 'password_change': return <RefreshCw className="h-4 w-4" />
      case 'suspicious_activity': return <AlertTriangle className="h-4 w-4" />
      case 'data_access': return <Eye className="h-4 w-4" />
      case 'settings_change': return <Settings className="h-4 w-4" />
      default: return <Info className="h-4 w-4" />
    }
  }

  if (!settings) {
    return <div>Загрузка...</div>
  }

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div className="flex items-center space-x-3">
        <Shield className="h-6 w-6 text-blue-600" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Безопасность и приватность
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Управляйте настройками безопасности и приватности
          </p>
        </div>
      </div>

      {/* Двухфакторная аутентификация */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Smartphone className="h-5 w-5 text-blue-600" />
            <span>Двухфакторная аутентификация</span>
            {settings.twoFactorEnabled && (
              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                <CheckCircle className="h-3 w-3 mr-1" />
                Активна
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Добавьте дополнительный уровень защиты для вашего аккаунта
              </p>
            </div>
            
            {!settings.twoFactorEnabled ? (
              <Button 
                onClick={handleSetupTwoFactor} 
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Smartphone className="h-4 w-4 mr-2" />
                Настроить 2FA
              </Button>
            ) : (
              <Button 
                onClick={handleDisableTwoFactor} 
                disabled={isLoading}
                variant="outline"
              >
                <Lock className="h-4 w-4 mr-2" />
                Отключить 2FA
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Основные настройки безопасности */}
      <Card>
        <CardHeader>
          <CardTitle>Основные настройки безопасности</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Lock className="h-4 w-4 text-blue-600" />
                <Label htmlFor="encryption-enabled">Шифрование данных</Label>
              </div>
              <Switch
                id="encryption-enabled"
                checked={settings.encryptionEnabled}
                onCheckedChange={(checked) => updateSetting('encryptionEnabled', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <Label htmlFor="suspicious-alerts">Уведомления о подозрительной активности</Label>
              </div>
              <Switch
                id="suspicious-alerts"
                checked={settings.suspiciousActivityAlerts}
                onCheckedChange={(checked) => updateSetting('suspiciousActivityAlerts', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <RefreshCw className="h-4 w-4 text-purple-600" />
                <Label htmlFor="require-password-change">Требовать смену пароля</Label>
              </div>
              <Switch
                id="require-password-change"
                checked={settings.requirePasswordChange}
                onCheckedChange={(checked) => updateSetting('requirePasswordChange', checked)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="session-timeout">Таймаут сессии (минуты)</Label>
              <Input
                id="session-timeout"
                type="number"
                min="5"
                max="480"
                value={settings.sessionTimeout}
                onChange={(e) => updateSetting('sessionTimeout', parseInt(e.target.value) || 30)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="max-login-attempts">Максимум попыток входа</Label>
              <Input
                id="max-login-attempts"
                type="number"
                min="3"
                max="10"
                value={settings.maxLoginAttempts}
                onChange={(e) => updateSetting('maxLoginAttempts', parseInt(e.target.value) || 5)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="data-retention">Хранение данных безопасности (дни)</Label>
            <Input
              id="data-retention"
              type="number"
              min="30"
              max="365"
              value={settings.dataRetentionDays}
              onChange={(e) => updateSetting('dataRetentionDays', parseInt(e.target.value) || 90)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Аудит безопасности */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <History className="h-5 w-5 text-blue-600" />
            <span>Аудит безопасности</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Последние события безопасности
            </p>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCleanupOldData}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Очистить старые
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportSecurityData}
              >
                <Download className="h-4 w-4 mr-2" />
                Экспорт
              </Button>
              <div className="relative">
                <Input
                  type="file"
                  accept=".json"
                  onChange={handleImportSecurityData}
                  className="hidden"
                  id="import-security"
                />
                <Label htmlFor="import-security">
                  <Button variant="outline" size="sm" asChild>
                    <span>
                      <Upload className="h-4 w-4 mr-2" />
                      Импорт
                    </span>
                  </Button>
                </Label>
              </div>
            </div>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {securityEvents.map((event) => (
              <div
                key={event.id}
                className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
              >
                <div className="flex-shrink-0">
                  {getEventTypeIcon(event.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {event.details}
                  </p>
                  <p className="text-xs text-gray-500">
                    {event.timestamp.toLocaleString('ru-RU')}
                  </p>
                </div>
                <Badge className={getSeverityColor(event.severity)}>
                  {event.severity}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Модальное окно настройки 2FA */}
      {showTwoFactorModal && twoFactorSetup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Настройка двухфакторной аутентификации
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowTwoFactorModal(false)}
              >
                ✕
              </Button>
            </div>

            <div className="space-y-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Отсканируйте QR-код в приложении для аутентификации
                </p>
                <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg inline-block">
                  <QrCode className="h-32 w-32 text-gray-600" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="verification-code">Код верификации</Label>
                <Input
                  id="verification-code"
                  type="text"
                  placeholder="000000"
                  maxLength={6}
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                />
              </div>

              <div className="flex space-x-2">
                <Button
                  onClick={handleVerifyTwoFactor}
                  disabled={isLoading || verificationCode.length !== 6}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  {isLoading ? 'Проверка...' : 'Подтвердить'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowBackupCodes(!showBackupCodes)}
                >
                  Резервные коды
                </Button>
              </div>

              {showBackupCodes && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                  <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-2">
                    Сохраните эти резервные коды в безопасном месте:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {twoFactorSetup.backupCodes.map((code, index) => (
                      <code
                        key={index}
                        className="block text-center p-2 bg-white dark:bg-gray-800 rounded border text-sm font-mono"
                      >
                        {code}
                      </code>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
