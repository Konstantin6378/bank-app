'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { PhoneInput } from '@/components/ui/phone-input'
import { PasswordStrength, validatePasswordStrength } from '@/components/ui/password-strength'
import { X, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/locales'

interface LoginFormData {
  email: string
  password: string
}

interface RegisterFormData {
  email: string
  password: string
  confirmPassword: string
  phoneNumber: string
  firstName?: string
  lastName?: string
  agreeToTerms: boolean
}

interface AuthFormProps {
  onClose: () => void
  initialMode?: 'login' | 'register'
}

export function AuthForm({ onClose, initialMode = 'login' }: AuthFormProps) {
  const [isLogin, setIsLogin] = useState(initialMode === 'login')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [showRegisterPassword, setShowRegisterPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { login, register } = useAuth()
  const { language } = useLanguage()
  const { t } = useTranslation(language)

  // Функция для проверки совпадения паролей
  const passwordsMatch = () => {
    const password = registerForm.watch('password')
    const confirmPassword = registerForm.watch('confirmPassword')
    return password && confirmPassword && password === confirmPassword
  }

  const loginForm = useForm<LoginFormData>()
  const registerForm = useForm<RegisterFormData>({
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      phoneNumber: '+7',
      firstName: '',
      lastName: '',
      agreeToTerms: false
    }
  })

  const onLoginSubmit = async (data: LoginFormData) => {
    // Проверяем, что поля не пустые
    if (!data.email.trim() || !data.password.trim()) {
      setError('Пожалуйста, заполните все поля.')
      return
    }

    setIsLoading(true)
    setError('')
    try {
      await login(data.email, data.password)
      // Если дошли до этой строки, значит вход успешен
      setError('')
      setShowLoginPassword(false)
      onClose()
    } catch (error: any) {
      console.log('Login error details:', error)
      console.log('Error status:', error.status)
      console.log('Error message:', error.message)
      console.log('Error data:', error.data)
      
      // Обрабатываем различные типы ошибок
      if (error.status === 401) {
        // Проверяем конкретное сообщение от сервера
        if (error.data?.message === 'Invalid credentials') {
          // Это может быть как неверный пароль, так и несуществующий пользователь
          // Предлагаем оба варианта
          setError('Неверный email или пароль. Возможные причины: вы еще не зарегистрированы или ввели неправильные данные.')
        } else if (error.data?.message === 'User not found') {
          setError('Пользователь не найден. Возможно, вы еще не зарегистрированы.')
        } else {
          setError('Неверные учетные данные. Проверьте email и пароль.')
        }
      } else if (error.status === 404) {
        setError('Пользователь не найден. Возможно, вы еще не зарегистрированы.')
      } else if (error.status === 400) {
        setError('Неверный формат данных. Проверьте email и пароль.')
      } else if (error.message) {
        // Проверяем специальные сообщения об ошибках
        if (error.message.includes('Сервер не отвечает')) {
          setError('Сервер не отвечает. Проверьте подключение к интернету и попробуйте еще раз.')
        } else if (error.message.includes('Ошибка при отправке запроса')) {
          setError('Ошибка при отправке запроса. Попробуйте еще раз.')
        } else {
          setError(error.message)
        }
      } else {
        setError('Произошла ошибка при входе. Попробуйте еще раз.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const onRegisterSubmit = async (data: RegisterFormData) => {
    // Проверяем, что обязательные поля не пустые
    if (!data.email.trim() || !data.password.trim() || !data.confirmPassword.trim()) {
      setError('Пожалуйста, заполните все обязательные поля.')
      return
    }

    // Валидация силы пароля
    const passwordValidation = validatePasswordStrength(data.password)
    if (!passwordValidation.isValid) {
      setError(passwordValidation.message || 'Пароль не соответствует требованиям')
      return
    }

    // Валидация паролей
    if (data.password !== data.confirmPassword) {
      setError('Пароли не совпадают')
      return
    }

    // Валидация номера телефона
    if (!data.phoneNumber || data.phoneNumber === '+7' || data.phoneNumber.length < 12) {
      setError('Введите корректный номер телефона')
      return
    }

    // Валидация согласия с правилами
    if (!data.agreeToTerms) {
      setError('Необходимо согласиться с правилами сайта')
      return
    }

    setIsLoading(true)
    setError('')
    try {
      await register(data.email, data.password, data.phoneNumber, data.firstName, data.lastName)
      // Сбрасываем состояния при успешной регистрации
      setError('')
      setShowRegisterPassword(false)
      setShowConfirmPassword(false)
      onClose()
    } catch (error: any) {
      console.log('Registration error details:', error)
      
      // Обрабатываем различные типы ошибок регистрации
      if (error.response?.status === 409) {
        setError('Пользователь с таким email уже существует. Попробуйте войти в систему.')
      } else if (error.response?.status === 400) {
        setError('Неверный формат данных. Проверьте введенную информацию.')
      } else if (error.response?.status === 422) {
        setError('Данные не прошли валидацию. Проверьте правильность ввода.')
      } else if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else if (error.message) {
        setError(error.message)
      } else {
        setError('Произошла ошибка при регистрации. Попробуйте еще раз.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="relative">
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-2 h-8 w-8 hover:bg-gray-100 dark:hover:bg-gray-800"
          onClick={() => {
            // Сбрасываем все состояния при закрытии
            setError('')
            setShowLoginPassword(false)
            setShowRegisterPassword(false)
            setShowConfirmPassword(false)
            onClose()
          }}
          title="Закрыть"
        >
          <X className="h-5 w-5" />
        </Button>
        <CardTitle className="text-2xl pr-12">
          {isLogin ? t('auth.welcomeBack') : t('auth.createAccount')}
        </CardTitle>
        <CardDescription>
          {isLogin
            ? t('auth.signInToContinue')
            : t('auth.signUpToStart')
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLogin ? (
          <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.email')}</Label>
              <Input
                {...loginForm.register('email')}
                type="email"
                id="email"
                placeholder={t('auth.enterEmail')}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t('auth.password')}</Label>
              <div className="relative">
                <Input
                  {...loginForm.register('password')}
                  type={showLoginPassword ? 'text' : 'password'}
                  id="password"
                  placeholder={t('auth.enterPassword')}
                  required
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                >
                  {showLoginPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-500" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-500" />
                  )}
                </Button>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? t('auth.signingIn') : t('auth.signIn')}
            </Button>
            
            {/* Дополнительные опции для входа */}
            <div className="text-center space-y-2">
              <button
                type="button"
                className="text-sm text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                onClick={() => {
                  // Здесь можно добавить логику восстановления пароля
                  setError('Функция восстановления пароля будет доступна в ближайшее время')
                }}
              >
                Забыли пароль?
              </button>
              
              <div className="text-xs text-gray-500">
                Нет аккаунта?{' '}
                <button
                  type="button"
                  className="text-blue-600 hover:text-blue-800 hover:underline"
                  onClick={() => {
                    setIsLogin(false)
                    setError('')
                    setShowLoginPassword(false)
                  }}
                >
                  Зарегистрируйтесь
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">{t('auth.firstName')}</Label>
                <Input
                  {...registerForm.register('firstName')}
                  type="text"
                  id="firstName"
                  placeholder={t('auth.firstName')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">{t('auth.lastName')}</Label>
                <Input
                  {...registerForm.register('lastName')}
                  type="text"
                  id="lastName"
                  placeholder={t('auth.lastName')}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-email">{t('auth.email')}</Label>
              <Input
                {...registerForm.register('email')}
                type="email"
                id="reg-email"
                placeholder={t('auth.enterEmail')}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-phone">Номер телефона *</Label>
              <PhoneInput
                id="reg-phone"
                value={registerForm.watch('phoneNumber')}
                onChange={(value) => registerForm.setValue('phoneNumber', value)}
                placeholder="+7 (___) ___-__-__"
                error={registerForm.formState.errors.phoneNumber?.message}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-password">{t('auth.password')}</Label>
              <div className="relative">
                <Input
                  {...registerForm.register('password')}
                  type={showRegisterPassword ? 'text' : 'password'}
                  id="reg-password"
                  placeholder="Создайте пароль"
                  required
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                >
                  {showRegisterPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-500" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-500" />
                  )}
                </Button>
              </div>
              {/* Индикатор силы пароля */}
              <PasswordStrength 
                password={registerForm.watch('password') || ''} 
                className="mt-2"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-confirm-password">Подтвердите пароль *</Label>
              <div className="relative">
                <Input
                  {...registerForm.register('confirmPassword')}
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="reg-confirm-password"
                  placeholder="Повторите пароль"
                  required
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-500" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-500" />
                  )}
                </Button>
              </div>
              
              {/* Прогресс-бар совпадения паролей */}
              {registerForm.watch('password') && registerForm.watch('confirmPassword') && (
                <div className="mt-2 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Совпадение паролей</span>
                    <div className="flex items-center gap-1">
                      {passwordsMatch() ? (
                        <>
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          <span className="text-green-600">Совпадают</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3 w-3 text-red-500" />
                          <span className="text-red-600">Не совпадают</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        passwordsMatch() ? 'bg-green-500' : 'bg-red-400'
                      }`}
                      style={{ 
                        width: passwordsMatch() ? '100%' : 
                          registerForm.watch('confirmPassword') ? '50%' : '0%' 
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-start space-x-2">
              <Checkbox
                id="agree-terms"
                checked={registerForm.watch('agreeToTerms')}
                onCheckedChange={(checked: boolean | 'indeterminate') => 
                  registerForm.setValue('agreeToTerms', checked === true)
                }
                className="mt-0.5 h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0"
              />
              <Label htmlFor="agree-terms" className="text-sm leading-relaxed">
                Я согласен с{' '}
                <a href="/terms" className="text-blue-600 hover:underline">
                  правилами сайта
                </a>
                {' '}и{' '}
                <a href="/privacy" className="text-blue-600 hover:underline">
                  политикой конфиденциальности
                </a>
              </Label>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? t('auth.creatingAccount') : t('auth.createAccount')}
            </Button>
          </form>
        )}

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-sm mb-3">{error}</p>
            
            {/* Если ошибка связана с несуществующим пользователем, предлагаем регистрацию */}
            {error.includes('не найден') || error.includes('не зарегистрированы') ? (
              <div className="space-y-2">
                <p className="text-red-500 text-xs">
                  У вас еще нет аккаунта? Создайте его прямо сейчас!
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setError('')
                    setShowLoginPassword(false)
                    setShowRegisterPassword(false)
                    setShowConfirmPassword(false)
                    setIsLogin(false)
                  }}
                  className="w-full text-red-600 border-red-300 hover:bg-red-50"
                >
                  Перейти к регистрации
                </Button>
              </div>
            ) : error.includes('Invalid credentials') ? (
              /* Для Invalid credentials предлагаем оба варианта */
              <div className="space-y-2">
                <p className="text-red-500 text-xs">
                  Возможные причины: неверный пароль или вы еще не зарегистрированы
                </p>
                <div className="flex space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setError('')
                      setShowLoginPassword(false)
                      setShowRegisterPassword(false)
                      setShowConfirmPassword(false)
                      setIsLogin(false)
                    }}
                    className="flex-1 text-red-600 border-red-300 hover:bg-red-50"
                  >
                    Зарегистрироваться
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setError('')}
                    className="flex-1 text-red-600 border-red-300 hover:bg-red-50"
                  >
                    Попробовать снова
                  </Button>
                </div>
              </div>
            ) : error.includes('уже существует') ? (
              /* Если пользователь уже существует, предлагаем войти */
              <div className="space-y-2">
                <p className="text-red-500 text-xs">
                  У вас уже есть аккаунт? Войдите в систему!
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setError('')
                    setShowLoginPassword(false)
                    setShowRegisterPassword(false)
                    setShowConfirmPassword(false)
                    setIsLogin(true)
                  }}
                  className="w-full text-red-600 border-red-300 hover:bg-red-50"
                >
                  Перейти к входу
                </Button>
              </div>
            ) : (
              /* Для других ошибок показываем кнопку попробовать снова */
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setError('')}
                className="w-full text-red-600 border-red-300 hover:bg-red-50"
              >
                Попробовать снова
              </Button>
            )}
          </div>
        )}

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin)
              setError('')
              // Сбрасываем состояния видимости паролей
              setShowLoginPassword(false)
              setShowRegisterPassword(false)
              setShowConfirmPassword(false)
            }}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            {isLogin
              ? t('auth.dontHaveAccount')
              : t('auth.alreadyHaveAccount')}
          </button>
        </div>
      </CardContent>
    </Card>
  )
}

