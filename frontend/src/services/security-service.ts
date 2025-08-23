interface SecuritySettings {
  twoFactorEnabled: boolean
  encryptionEnabled: boolean
  sessionTimeout: number // в минутах
  maxLoginAttempts: number
  requirePasswordChange: boolean
  lastPasswordChange: Date | null
  suspiciousActivityAlerts: boolean
  dataRetentionDays: number
}

interface SecurityEvent {
  id: string
  type: 'login' | 'logout' | 'password_change' | 'suspicious_activity' | 'data_access' | 'settings_change'
  timestamp: Date
  ipAddress: string
  userAgent: string
  location?: string
  details: string
  severity: 'low' | 'medium' | 'high' | 'critical'
}

interface TwoFactorSetup {
  secret: string
  qrCode: string
  backupCodes: string[]
  isVerified: boolean
}

class SecurityService {
  private settings: SecuritySettings
  private securityEvents: SecurityEvent[] = []
  private loginAttempts: Map<string, { count: number; lastAttempt: Date }> = new Map()
  private activeSessions: Map<string, { userId: string; createdAt: Date; lastActivity: Date }> = new Map()

  constructor() {
    this.settings = {
      twoFactorEnabled: false,
      encryptionEnabled: true,
      sessionTimeout: 30, // 30 минут
      maxLoginAttempts: 5,
      requirePasswordChange: false,
      lastPasswordChange: null,
      suspiciousActivityAlerts: true,
      dataRetentionDays: 90
    }
    
    this.loadSettings()
    this.loadSecurityEvents()
    this.startSessionMonitor()
  }

  private loadSettings() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('security_settings')
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          this.settings = { ...this.settings, ...parsed }
        } catch (error) {
          console.error('Ошибка загрузки настроек безопасности:', error)
        }
      }
    }
  }

  private saveSettings() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('security_settings', JSON.stringify(this.settings))
    }
  }

  private loadSecurityEvents() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('security_events')
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          this.securityEvents = parsed.map((event: any) => ({
            ...event,
            timestamp: new Date(event.timestamp)
          }))
        } catch (error) {
          console.error('Ошибка загрузки событий безопасности:', error)
        }
      }
    }
  }

  private saveSecurityEvents() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('security_events', JSON.stringify(this.securityEvents))
    }
  }

  // Настройки безопасности
  getSecuritySettings(): SecuritySettings {
    return { ...this.settings }
  }

  updateSecuritySettings(newSettings: Partial<SecuritySettings>): void {
    this.settings = { ...this.settings, ...newSettings }
    this.saveSettings()
    
    this.logSecurityEvent({
      type: 'settings_change',
      details: `Настройки безопасности обновлены: ${Object.keys(newSettings).join(', ')}`,
      severity: 'medium',
      ipAddress: '127.0.0.1',
      userAgent: 'SecurityService'
    })
  }

  // Двухфакторная аутентификация
  async setupTwoFactor(): Promise<TwoFactorSetup> {
    // В реальном приложении здесь будет генерация секрета на сервере
    const secret = this.generateSecret()
    const qrCode = this.generateQRCode(secret)
    const backupCodes = this.generateBackupCodes()
    
    const setup: TwoFactorSetup = {
      secret,
      qrCode,
      backupCodes,
      isVerified: false
    }

    // Сохраняем временно для верификации
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('temp_2fa_setup', JSON.stringify(setup))
    }

    this.logSecurityEvent({
      type: 'settings_change',
      details: 'Настройка двухфакторной аутентификации',
      severity: 'high',
      ipAddress: '127.0.0.1',
      userAgent: 'SecurityService'
    })

    return setup
  }

  async verifyTwoFactorCode(code: string): Promise<boolean> {
    const tempSetup = sessionStorage.getItem('temp_2fa_setup')
    if (!tempSetup) return false

    try {
      const setup: TwoFactorSetup = JSON.parse(tempSetup)
      // В реальном приложении здесь будет проверка кода через сервер
      const isValid = this.validateTOTPCode(setup.secret, code)
      
      if (isValid) {
        this.settings.twoFactorEnabled = true
        this.saveSettings()
        
        // Очищаем временные данные
        sessionStorage.removeItem('temp_2fa_setup')
        
        this.logSecurityEvent({
          type: 'settings_change',
          details: 'Двухфакторная аутентификация активирована',
          severity: 'high',
          ipAddress: '127.0.0.1',
          userAgent: 'SecurityService'
        })
      }

      return isValid
    } catch (error) {
      console.error('Ошибка верификации 2FA:', error)
      return false
    }
  }

  async disableTwoFactor(): Promise<boolean> {
    this.settings.twoFactorEnabled = false
    this.saveSettings()
    
    this.logSecurityEvent({
      type: 'settings_change',
      details: 'Двухфакторная аутентификация отключена',
      severity: 'high',
      ipAddress: '127.0.0.1',
      userAgent: 'SecurityService'
    })

    return true
  }

  // Управление сессиями
  createSession(userId: string, sessionId: string): void {
    this.activeSessions.set(sessionId, {
      userId,
      createdAt: new Date(),
      lastActivity: new Date()
    })
  }

  updateSessionActivity(sessionId: string): boolean {
    const session = this.activeSessions.get(sessionId)
    if (session) {
      session.lastActivity = new Date()
      return true
    }
    return false
  }

  removeSession(sessionId: string): boolean {
    return this.activeSessions.delete(sessionId)
  }

  isSessionValid(sessionId: string): boolean {
    const session = this.activeSessions.get(sessionId)
    if (!session) return false

    const now = new Date()
    const timeoutMs = this.settings.sessionTimeout * 60 * 1000
    const isExpired = now.getTime() - session.lastActivity.getTime() > timeoutMs

    if (isExpired) {
      this.removeSession(sessionId)
      return false
    }

    return true
  }

  // Мониторинг подозрительной активности
  async checkSuspiciousActivity(userId: string, action: string, context: any): Promise<boolean> {
    const isSuspicious = await this.analyzeActivity(userId, action, context)
    
    if (isSuspicious) {
      this.logSecurityEvent({
        type: 'suspicious_activity',
        details: `Подозрительная активность: ${action}`,
        severity: 'high',
        ipAddress: '127.0.0.1',
        userAgent: 'SecurityService'
      })

      if (this.settings.suspiciousActivityAlerts) {
        await this.sendSecurityAlert(userId, 'Подозрительная активность', action)
      }
    }

    return isSuspicious
  }

  // Аудит безопасности
  logSecurityEvent(event: Omit<SecurityEvent, 'id' | 'timestamp'>): void {
    const securityEvent: SecurityEvent = {
      ...event,
      id: this.generateId(),
      timestamp: new Date()
    }

    this.securityEvents.push(securityEvent)
    
    // Ограничиваем количество событий
    if (this.securityEvents.length > 1000) {
      this.securityEvents = this.securityEvents.slice(-1000)
    }

    this.saveSecurityEvents()
  }

  getSecurityEvents(limit: number = 50): SecurityEvent[] {
    return this.securityEvents
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit)
  }

  getSecurityEventsByType(type: SecurityEvent['type'], limit: number = 50): SecurityEvent[] {
    return this.securityEvents
      .filter(event => event.type === type)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit)
  }

  // Управление попытками входа
  recordLoginAttempt(userId: string, success: boolean): boolean {
    const attempts = this.loginAttempts.get(userId) || { count: 0, lastAttempt: new Date() }
    
    if (success) {
      this.loginAttempts.delete(userId)
      return true
    } else {
      attempts.count++
      attempts.lastAttempt = new Date()
      this.loginAttempts.set(userId, attempts)

      if (attempts.count >= this.settings.maxLoginAttempts) {
        this.logSecurityEvent({
          type: 'suspicious_activity',
          details: `Превышено количество попыток входа для пользователя ${userId}`,
          severity: 'high',
          ipAddress: '127.0.0.1',
          userAgent: 'SecurityService'
        })
        return false
      }
    }

    return true
  }

  isAccountLocked(userId: string): boolean {
    const attempts = this.loginAttempts.get(userId)
    if (!attempts) return false

    const lockoutDuration = 15 * 60 * 1000 // 15 минут
    const now = new Date()
    const timeSinceLastAttempt = now.getTime() - attempts.lastAttempt.getTime()

    if (attempts.count >= this.settings.maxLoginAttempts && timeSinceLastAttempt < lockoutDuration) {
      return true
    }

    // Сбрасываем счетчик если прошло время блокировки
    if (timeSinceLastAttempt >= lockoutDuration) {
      this.loginAttempts.delete(userId)
    }

    return false
  }

  // Шифрование данных
  async encryptData(data: string): Promise<string> {
    if (!this.settings.encryptionEnabled) return data

    try {
      // В реальном приложении здесь будет настоящее шифрование
      // Пока используем простое кодирование для демонстрации
      return btoa(encodeURIComponent(data))
    } catch (error) {
      console.error('Ошибка шифрования:', error)
      return data
    }
  }

  async decryptData(encryptedData: string): Promise<string> {
    if (!this.settings.encryptionEnabled) return encryptedData

    try {
      // В реальном приложении здесь будет настоящее расшифрование
      return decodeURIComponent(atob(encryptedData))
    } catch (error) {
      console.error('Ошибка расшифрования:', error)
      return encryptedData
    }
  }

  // Мониторинг сессий
  private startSessionMonitor(): void {
    if (typeof window === 'undefined') return

    setInterval(() => {
      const now = new Date()
      const timeoutMs = this.settings.sessionTimeout * 60 * 1000

      this.activeSessions.forEach((session, sessionId) => {
        if (now.getTime() - session.lastActivity.getTime() > timeoutMs) {
          this.removeSession(sessionId)
          this.logSecurityEvent({
            type: 'logout',
            details: `Сессия истекла по таймауту: ${sessionId}`,
            severity: 'low',
            ipAddress: '127.0.0.1',
            userAgent: 'SecurityService'
          })
        }
      })
    }, 60000) // Проверяем каждую минуту
  }

  // Утилиты
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9)
  }

  private generateSecret(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
    let secret = ''
    for (let i = 0; i < 32; i++) {
      secret += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return secret
  }

  private generateQRCode(secret: string): string {
    // В реальном приложении здесь будет генерация QR-кода
    return `otpauth://totp/BankApp:user@example.com?secret=${secret}&issuer=BankApp`
  }

  private generateBackupCodes(): string[] {
    const codes: string[] = []
    for (let i = 0; i < 8; i++) {
      codes.push(Math.random().toString(36).substr(2, 8).toUpperCase())
    }
    return codes
  }

  private validateTOTPCode(secret: string, code: string): boolean {
    // В реальном приложении здесь будет проверка TOTP кода
    // Пока используем простую проверку для демонстрации
    return code.length === 6 && /^\d{6}$/.test(code)
  }

  private async analyzeActivity(userId: string, action: string, context: any): Promise<boolean> {
    // В реальном приложении здесь будет AI анализ активности
    // Пока используем простые правила для демонстрации
    
    const suspiciousPatterns = [
      'multiple_failed_logins',
      'unusual_location',
      'unusual_time',
      'rapid_actions',
      'data_export'
    ]

    // Проверяем подозрительные паттерны
    for (const pattern of suspiciousPatterns) {
      if (action.includes(pattern)) {
        return true
      }
    }

    return false
  }

  private async sendSecurityAlert(userId: string, title: string, message: string): Promise<void> {
    // В реальном приложении здесь будет отправка уведомления
    console.log(`Security Alert for ${userId}: ${title} - ${message}`)
  }

  // Очистка старых данных
  cleanupOldData(): void {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - this.settings.dataRetentionDays)

    this.securityEvents = this.securityEvents.filter(
      event => event.timestamp > cutoffDate
    )

    this.saveSecurityEvents()
  }

  // Экспорт данных безопасности
  exportSecurityData(): string {
    const data = {
      settings: this.settings,
      events: this.securityEvents,
      exportDate: new Date().toISOString()
    }

    return JSON.stringify(data, null, 2)
  }

  // Импорт данных безопасности
  importSecurityData(data: string): boolean {
    try {
      const parsed = JSON.parse(data)
      
      if (parsed.settings) {
        this.settings = { ...this.settings, ...parsed.settings }
        this.saveSettings()
      }

      if (parsed.events) {
        this.securityEvents = parsed.events.map((event: any) => ({
          ...event,
          timestamp: new Date(event.timestamp)
        }))
        this.saveSecurityEvents()
      }

      return true
    } catch (error) {
      console.error('Ошибка импорта данных безопасности:', error)
      return false
    }
  }
}

// Создаем единственный экземпляр сервиса
export const securityService = new SecurityService()

// Экспортируем типы для использования в других компонентах
export type { SecuritySettings, SecurityEvent, TwoFactorSetup }
