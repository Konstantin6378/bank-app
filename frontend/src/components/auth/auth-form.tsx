'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { X } from 'lucide-react'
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
  firstName?: string
  lastName?: string
}

interface AuthFormProps {
  onClose: () => void
}

export function AuthForm({ onClose }: AuthFormProps) {
  const [isLogin, setIsLogin] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const { login, register } = useAuth()
  const { language } = useLanguage()
  const { t } = useTranslation(language)

  const loginForm = useForm<LoginFormData>()
  const registerForm = useForm<RegisterFormData>()

  const onLoginSubmit = async (data: LoginFormData) => {
    setIsLoading(true)
    setError('')
    try {
      await login(data.email, data.password)
      onClose()
    } catch (error: any) {
      setError(error.response?.data?.message || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  const onRegisterSubmit = async (data: RegisterFormData) => {
    setIsLoading(true)
    setError('')
    try {
      await register(data.email, data.password, data.firstName, data.lastName)
      onClose()
    } catch (error: any) {
      setError(error.response?.data?.message || 'Registration failed')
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
          className="absolute right-2 top-2 h-6 w-6"
          onClick={onClose}
        >
          <X className="h-4 w-4" />
        </Button>
        <CardTitle className="text-2xl">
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
              <Input
                {...loginForm.register('password')}
                type="password"
                id="password"
                placeholder={t('auth.enterPassword')}
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? t('auth.signingIn') : t('auth.signIn')}
            </Button>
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
              <Label htmlFor="reg-password">{t('auth.password')}</Label>
              <Input
                {...registerForm.register('password')}
                type="password"
                id="reg-password"
                placeholder={t('auth.createPassword')}
                required
              />

            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? t('auth.creatingAccount') : t('auth.createAccount')}
            </Button>
          </form>
        )}

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)}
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

