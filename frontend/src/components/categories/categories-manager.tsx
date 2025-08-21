'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { 
  Category, 
  CreateCategoryRequest, 
  UpdateCategoryRequest 
} from '@/types'
import { categoriesAPI } from '@/lib/api'
import { useTranslation } from '@/locales'
import { useLanguage } from '@/hooks/useLanguage'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Palette,
  Tag,
  Settings
} from 'lucide-react'

export function CategoriesManager() {
  const { language } = useLanguage()
  const { t } = useTranslation(language)
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [formData, setFormData] = useState<CreateCategoryRequest>({
    name: '',
    description: '',
    color: '#3B82F6',
    icon: '',
  })

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    setIsLoading(true)
    try {
      const data = await categoriesAPI.getAll()
      setCategories(data)
    } catch (error) {
      console.error('Error loading categories:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateCategory = async () => {
    try {
      await categoriesAPI.create(formData)
      setIsCreateDialogOpen(false)
      setFormData({ name: '', description: '', color: '#3B82F6', icon: '' })
      loadCategories()
    } catch (error) {
      console.error('Error creating category:', error)
    }
  }

  const handleUpdateCategory = async () => {
    if (!selectedCategory) return
    try {
      await categoriesAPI.update(selectedCategory.id, formData)
      setIsEditDialogOpen(false)
      setSelectedCategory(null)
      setFormData({ name: '', description: '', color: '#3B82F6', icon: '' })
      loadCategories()
    } catch (error) {
      console.error('Error updating category:', error)
    }
  }

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm(t('categories.confirmDelete'))) return
    try {
      await categoriesAPI.delete(categoryId)
      loadCategories()
    } catch (error) {
      console.error('Error deleting category:', error)
    }
  }

  const openEditDialog = (category: Category) => {
    setSelectedCategory(category)
    setFormData({
      name: category.name,
      description: category.description || '',
      color: category.color,
      icon: category.icon || '',
    })
    setIsEditDialogOpen(true)
  }

  const seedSystemCategories = async () => {
    try {
      await categoriesAPI.seedSystem()
      loadCategories()
    } catch (error) {
      console.error('Error seeding system categories:', error)
    }
  }

  const predefinedColors = [
    '#EF4444', '#F59E0B', '#10B981', '#3B82F6', 
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16',
    '#F97316', '#6B7280', '#000000', '#FFFFFF'
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Tag className="h-6 w-6 text-blue-600" />
            <span>{t('categories.title')}</span>
          </CardTitle>
          <CardDescription>
            {t('categories.description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600 dark:text-gray-300">
              {t('categories.totalCategories')}: {categories.length}
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={seedSystemCategories}>
                <Settings className="h-4 w-4 mr-2" />
                {t('categories.seedSystem')}
              </Button>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    {t('categories.create')}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t('categories.createNew')}</DialogTitle>
                    <DialogDescription>
                      {t('categories.createDescription')}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="create-name">{t('categories.name')}</Label>
                      <Input
                        id="create-name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder={t('categories.namePlaceholder')}
                      />
                    </div>
                    <div>
                      <Label htmlFor="create-description">{t('categories.description')}</Label>
                      <Textarea
                        id="create-description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder={t('categories.descriptionPlaceholder')}
                      />
                    </div>
                    <div>
                      <Label htmlFor="create-icon">{t('categories.icon')}</Label>
                      <Input
                        id="create-icon"
                        value={formData.icon}
                        onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                        placeholder="🍽️"
                      />
                    </div>
                    <div>
                      <Label htmlFor="create-color">{t('categories.color')}</Label>
                      <div className="flex space-x-2 mt-2">
                        {predefinedColors.map((color) => (
                          <button
                            key={color}
                            type="button"
                            className={`w-8 h-8 rounded-full border-2 ${
                              formData.color === color ? 'border-gray-800' : 'border-gray-300'
                            }`}
                            style={{ backgroundColor: color }}
                            onClick={() => setFormData({ ...formData, color })}
                          />
                        ))}
                      </div>
                      <Input
                        id="create-color"
                        type="color"
                        value={formData.color}
                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                        className="mt-2"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                      {t('common.cancel')}
                    </Button>
                    <Button onClick={handleCreateCategory}>
                      {t('categories.create')}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Categories List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Card key={category.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      {category.icon && <span className="text-xl sm:text-2xl flex-shrink-0">{category.icon}</span>}
                      <CardTitle className="text-base sm:text-lg truncate">{category.name}</CardTitle>
                    </div>
                    {category.description && (
                      <CardDescription className="mt-1 text-xs sm:text-sm line-clamp-2">{category.description}</CardDescription>
                    )}
                  </div>
                  <div className="flex items-center space-x-1 flex-shrink-0">
                    {!category.isSystem && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDialog(category)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteCategory(category.id)}
                          className="h-8 w-8 p-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                {/* Category Info */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div
                      className="w-3 h-3 sm:w-4 sm:h-4 rounded-full flex-shrink-0"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                      {t('categories.color')}
                    </span>
                  </div>
                  <Badge variant={category.isSystem ? 'default' : 'secondary'} className="text-xs">
                     {category.isSystem ? t('categories.system') : t('categories.custom')}
                   </Badge>
                </div>

                {/* Transaction Count */}
                <div className="text-center">
                  <div className="text-lg sm:text-2xl font-bold text-blue-600">
                    {category.transactionCount}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                    {t('categories.transactions')}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('categories.edit')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">{t('categories.name')}</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="edit-description">{t('categories.description')}</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="edit-icon">{t('categories.icon')}</Label>
              <Input
                id="edit-icon"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="edit-color">{t('categories.color')}</Label>
              <div className="flex space-x-2 mt-2">
                {predefinedColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`w-8 h-8 rounded-full border-2 ${
                      formData.color === color ? 'border-gray-800' : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setFormData({ ...formData, color })}
                  />
                ))}
              </div>
              <Input
                id="edit-color"
                type="color"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleUpdateCategory}>
              {t('common.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
