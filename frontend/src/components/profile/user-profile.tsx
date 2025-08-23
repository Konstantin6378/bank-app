'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { 
  User, 
  Mail, 
  Calendar, 
  CreditCard, 
  Target, 
  TrendingUp,
  Edit,
  Lock,
  Eye,
  EyeOff,
  Settings
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useTranslation } from '@/locales'
import { useLanguage } from '@/hooks/useLanguage'
import { usersAPI } from '@/lib/api'
import { PhoneInput } from '@/components/ui/phone-input'
import { PhoneNumberRequired } from './phone-number-required'
import { usePhoneNumberGuard } from '@/hooks/usePhoneNumberGuard'
import { useToast } from '@/components/ui/toast'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { LanguageToggle } from '@/components/ui/language-toggle'
import { accountsAPI } from '@/lib/api'

interface UserStats {
  transactionCount: number
  cardCount: number
  savingsGoalsCount: number
}

interface UserProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  phoneNumber: string
  balance: number
  totalBalance?: number // Общий баланс всех счетов
  createdAt: string
  updatedAt: string
  stats?: UserStats
}

export function UserProfile() {
  const { user, logout } = useAuth()
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const { isChecking, hasPhoneNumber } = usePhoneNumberGuard()
  const { addToast, ToastContainer } = useToast()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false)
  const [editFormData, setEditFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
  })
  const [passwordFormData, setPasswordFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })
  const [isUpdating, setIsUpdating] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  useEffect(() => {
    if (user) {
      loadProfile()
    }
  }, [user])

  const loadProfile = async () => {
    try {
      setIsLoading(true)
      const profileData = await usersAPI.getProfile()
      const statsData = await usersAPI.getStats()
      
      // Загружаем общий баланс всех счетов
      let totalBalance = profileData.balance // По умолчанию используем основной баланс
      try {
        const totalBalanceData = await accountsAPI.getTotalBalance()
        totalBalance = totalBalanceData.totalBalance
      } catch (error) {
        console.log('Could not load total balance, using default:', error)
      }
      
      // Проверяем, есть ли номер телефона
      if (!profileData.phoneNumber) {
        // setShowPhoneNumberRequired(true) // This line is removed as per the new_code
      }
      
      setProfile({ 
        ...profileData, 
        firstName: profileData.firstName || '',
        lastName: profileData.lastName || '',
        phoneNumber: profileData.phoneNumber || '',
        totalBalance: totalBalance,
        stats: statsData.stats 
      })
      setEditFormData({
        firstName: profileData.firstName || '',
        lastName: profileData.lastName || '',
        phoneNumber: profileData.phoneNumber || '',
      })
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handlePhoneNumberAdded = () => {
    // setShowPhoneNumberRequired(false) // This line is removed as per the new_code
    loadProfile() // Перезагружаем профиль
  }

  const handleUpdateProfile = async () => {
    try {
      setIsUpdating(true)
      await usersAPI.updateProfile(editFormData)
      await loadProfile()
      setIsEditDialogOpen(false)
      
      // Показываем уведомление об успехе
      addToast('success', 'Профиль обновлен', 'Данные профиля успешно сохранены', 3000)
    } catch (error: any) {
      console.error('Error updating profile:', error)
      
      // Показываем уведомление об ошибке
      const errorMessage = error.response?.data?.message || 'Ошибка при обновлении профиля'
      addToast('error', 'Ошибка', errorMessage, 5000)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleChangePassword = async () => {
    if (passwordFormData.newPassword !== passwordFormData.confirmPassword) {
      addToast('error', 'Ошибка', 'Пароли не совпадают', 5000)
      return
    }

    try {
      setIsChangingPassword(true)
      await usersAPI.changePassword({
        currentPassword: passwordFormData.currentPassword,
        newPassword: passwordFormData.newPassword,
      })
      setIsPasswordDialogOpen(false)
      setPasswordFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
      
      // Показываем уведомление об успехе
      addToast('success', 'Пароль изменен', 'Пароль успешно обновлен', 3000)
    } catch (error: any) {
      console.error('Error changing password:', error)
      
      // Показываем уведомление об ошибке
      const errorMessage = error.response?.data?.message || 'Ошибка при смене пароля'
      addToast('error', 'Ошибка', errorMessage, 5000)
    } finally {
      setIsChangingPassword(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  if (!user) {
    return null
  }

  // Если проверяем номер телефона, показываем загрузку
  if (isChecking) {
    return <div className="flex justify-center items-center h-64">{t('common.loading')}</div>
  }

  // Показываем загрузку, пока проверяем данные
  if (isLoading || isChecking) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600 dark:text-gray-300">Загрузка профиля...</span>
        </div>
      </div>
    )
  }

  // Если у пользователя нет номера телефона, показываем компонент добавления
  if (!hasPhoneNumber && profile && !profile.phoneNumber) {
    return (
      <div className="container mx-auto px-4 py-8">
        <PhoneNumberRequired onPhoneNumberAdded={() => {
          // Перезагружаем профиль для получения обновленных данных
          loadProfile()
        }} />
      </div>
    )
  }

  return (
    <div className="space-y-6" data-profile-section>
      {/* Profile Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <User className="h-6 w-6 text-blue-600" />
            <span>{t('profile.title')}</span>
          </CardTitle>
          <CardDescription>
            {t('profile.description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Info */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-gray-500" />
                <div>
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t('profile.email')}
                  </Label>
                  <p className="text-lg">{profile?.email}</p>
                </div>
              </div>

              {profile?.phoneNumber && (
                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-gray-500" />
                  <div>
                    <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {t('profile.phoneNumber')}
                    </Label>
                    <p className="text-lg font-mono">{profile.phoneNumber}</p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-gray-500" />
                <div>
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t('profile.fullName')}
                  </Label>
                  <p className="text-lg">
                    {profile?.firstName} {profile?.lastName}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-gray-500" />
                <div>
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t('profile.memberSince')}
                  </Label>
                  <p className="text-lg">{profile?.createdAt ? formatDate(profile.createdAt) : '-'}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <TrendingUp className="h-5 w-5 text-gray-500" />
                <div>
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Общий баланс всех счетов
                  </Label>
                  <p className="text-2xl font-bold text-green-600">
                    ${profile?.totalBalance?.toFixed(2) || profile?.balance?.toFixed(2) || '0.00'}
                  </p>
                  {profile?.totalBalance && profile.totalBalance !== profile.balance && (
                    <p className="text-sm text-gray-500">
                      Основной счет: ${profile.balance?.toFixed(2) || '0.00'}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <CreditCard className="h-5 w-5 text-gray-500" />
                <div>
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t('profile.cards')}
                  </Label>
                  <p className="text-lg">{profile?.stats?.cardCount || 0}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Target className="h-5 w-5 text-gray-500" />
                <div>
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t('profile.savingsGoals')}
                  </Label>
                  <p className="text-lg">{profile?.stats?.savingsGoalsCount || 0}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Edit className="h-4 w-4 mr-2" />
                  {t('profile.editProfile')}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t('profile.editProfile')}</DialogTitle>
                  <DialogDescription>
                    {t('profile.editProfileDescription')}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="edit-firstName">{t('profile.firstName')}</Label>
                    <Input
                      id="edit-firstName"
                      value={editFormData.firstName}
                      onChange={(e) => setEditFormData({ ...editFormData, firstName: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-lastName">{t('profile.lastName')}</Label>
                    <Input
                      id="edit-lastName"
                      value={editFormData.lastName}
                      onChange={(e) => setEditFormData({ ...editFormData, lastName: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-phoneNumber">{t('profile.phoneNumber')}</Label>
                    <PhoneInput
                      id="edit-phoneNumber"
                      value={editFormData.phoneNumber}
                      onChange={(value) => setEditFormData({ ...editFormData, phoneNumber: value })}
                      label=""
                      placeholder="+7 (___) ___-__-__"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                    {t('common.cancel')}
                  </Button>
                  <Button onClick={handleUpdateProfile} disabled={isUpdating}>
                    {isUpdating ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        {t('common.updating')}
                      </>
                    ) : (
                      t('common.save')
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Lock className="h-4 w-4 mr-2" />
                  {t('profile.changePassword')}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t('profile.changePassword')}</DialogTitle>
                  <DialogDescription>
                    {t('profile.changePasswordDescription')}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="current-password">{t('profile.currentPassword')}</Label>
                    <div className="relative">
                      <Input
                        id="current-password"
                        type={showPasswords.current ? 'text' : 'password'}
                        value={passwordFormData.currentPassword}
                        onChange={(e) => setPasswordFormData({ ...passwordFormData, currentPassword: e.target.value })}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                      >
                        {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="new-password">{t('profile.newPassword')}</Label>
                    <div className="relative">
                      <Input
                        id="new-password"
                        type={showPasswords.new ? 'text' : 'password'}
                        value={passwordFormData.newPassword}
                        onChange={(e) => setPasswordFormData({ ...passwordFormData, newPassword: e.target.value })}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                      >
                        {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="confirm-password">{t('profile.confirmPassword')}</Label>
                    <div className="relative">
                      <Input
                        id="confirm-password"
                        type={showPasswords.confirm ? 'text' : 'password'}
                        value={passwordFormData.confirmPassword}
                        onChange={(e) => setPasswordFormData({ ...passwordFormData, confirmPassword: e.target.value })}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                      >
                        {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsPasswordDialogOpen(false)}>
                    {t('common.cancel')}
                  </Button>
                  <Button onClick={handleChangePassword} disabled={isChangingPassword}>
                    {isChangingPassword ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        {t('common.changing')}
                      </>
                    ) : (
                      t('profile.changePassword')
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button variant="destructive" onClick={logout}>
              {t('profile.logout')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-6 w-6 text-blue-600" />
            <span>Настройки</span>
          </CardTitle>
          <CardDescription>
            Настройте тему, язык и другие параметры приложения
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Theme Settings */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Тема оформления
                  </Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Выберите светлую или темную тему
                  </p>
                </div>
                <ThemeToggle />
              </div>
            </div>

            {/* Language Settings */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Язык интерфейса
                  </Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Выберите предпочитаемый язык
                  </p>
                </div>
                <LanguageToggle />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      {profile?.stats && (
        <Card>
          <CardHeader>
            <CardTitle>{t('profile.statistics')}</CardTitle>
            <CardDescription>
              {t('profile.statisticsDescription')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{profile.stats.transactionCount}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300">{t('profile.transactions')}</div>
              </div>
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{profile.stats.cardCount}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300">{t('profile.cards')}</div>
              </div>
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{profile.stats.savingsGoalsCount}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300">{t('profile.savingsGoals')}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Toast Container */}
      <ToastContainer />
    </div>
  )
}
