import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateCategoryDto {
  name: string;
  description?: string;
  color?: string;
  icon?: string;
}

export interface UpdateCategoryDto {
  name?: string;
  description?: string;
  color?: string;
  icon?: string;
}

export interface CategoryResponse {
  id: string;
  name: string;
  description?: string;
  color: string;
  icon?: string;
  isSystem: boolean;
  transactionCount: number;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async createCategory(userId: string, createCategoryDto: CreateCategoryDto): Promise<CategoryResponse> {
    // Check if category name already exists for this user
    const existingCategory = await this.prisma.category.findFirst({
      where: {
        userId,
        name: createCategoryDto.name,
      },
    });

    if (existingCategory) {
      throw new BadRequestException('Category with this name already exists');
    }

    const category = await this.prisma.category.create({
      data: {
        userId,
        name: createCategoryDto.name,
        description: createCategoryDto.description,
        color: createCategoryDto.color || '#3B82F6',
        icon: createCategoryDto.icon,
        isSystem: false,
      },
    });

    return this.formatCategoryResponse(category);
  }

  async getUserCategories(userId: string): Promise<CategoryResponse[]> {
    const categories = await this.prisma.category.findMany({
      where: {
        OR: [
          { userId }, // User's custom categories
          { isSystem: true }, // System categories
        ],
      },
      orderBy: [
        { isSystem: 'desc' }, // System categories first
        { name: 'asc' },
      ],
    });

    const formattedCategories = await Promise.all(
      categories.map(category => this.formatCategoryResponse(category))
    );
    return formattedCategories;
  }

  async getCategoryById(id: string, userId: string): Promise<CategoryResponse> {
    const category = await this.prisma.category.findFirst({
      where: {
        id,
        OR: [
          { userId },
          { isSystem: true },
        ],
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return this.formatCategoryResponse(category);
  }

  async updateCategory(id: string, userId: string, updateCategoryDto: UpdateCategoryDto): Promise<CategoryResponse> {
    const category = await this.prisma.category.findFirst({
      where: {
        id,
        userId, // Only user can update their own categories
        isSystem: false, // Cannot update system categories
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found or cannot be updated');
    }

    // Check if new name conflicts with existing category
    if (updateCategoryDto.name && updateCategoryDto.name !== category.name) {
      const existingCategory = await this.prisma.category.findFirst({
        where: {
          userId,
          name: updateCategoryDto.name,
          id: { not: id },
        },
      });

      if (existingCategory) {
        throw new BadRequestException('Category with this name already exists');
      }
    }

    const updatedCategory = await this.prisma.category.update({
      where: { id },
      data: updateCategoryDto,
    });

    return this.formatCategoryResponse(updatedCategory);
  }

  async deleteCategory(id: string, userId: string): Promise<void> {
    const category = await this.prisma.category.findFirst({
      where: {
        id,
        userId,
        isSystem: false,
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found or cannot be deleted');
    }

    // Check if category is used in transactions
    const transactionCount = await this.prisma.transaction.count({
      where: { categoryId: id },
    });

    if (transactionCount > 0) {
      throw new BadRequestException('Cannot delete category that is used in transactions');
    }

    await this.prisma.category.delete({
      where: { id },
    });
  }

  async getCategoryStats(userId: string): Promise<{
    totalCategories: number;
    customCategories: number;
    systemCategories: number;
    mostUsedCategory?: CategoryResponse;
  }> {
    const categories = await this.prisma.category.findMany({
      where: {
        OR: [
          { userId },
          { isSystem: true },
        ],
      },
      include: {
        _count: {
          select: { transactions: true },
        },
      },
      orderBy: {
        transactions: {
          _count: 'desc',
        },
      },
    });

    const totalCategories = categories.length;
    const customCategories = categories.filter(c => !c.isSystem).length;
    const systemCategories = categories.filter(c => c.isSystem).length;
    const mostUsedCategory = categories.length > 0 ? await this.formatCategoryResponse(categories[0]) : undefined;

    return {
      totalCategories,
      customCategories,
      systemCategories,
      mostUsedCategory,
    };
  }

  async seedSystemCategories(): Promise<void> {
    const systemCategories = [
      { name: 'Food & Dining', description: 'Restaurants, groceries, and food delivery', color: '#EF4444', icon: '🍽️' },
      { name: 'Transportation', description: 'Gas, public transport, ride-sharing', color: '#3B82F6', icon: '🚗' },
      { name: 'Entertainment', description: 'Movies, games, hobbies, and leisure', color: '#8B5CF6', icon: '🎮' },
      { name: 'Utilities', description: 'Electricity, water, internet, phone', color: '#10B981', icon: '⚡' },
      { name: 'Healthcare', description: 'Medical expenses, insurance, pharmacy', color: '#F59E0B', icon: '🏥' },
      { name: 'Shopping', description: 'Clothing, electronics, home goods', color: '#EC4899', icon: '🛍️' },
      { name: 'Education', description: 'Books, courses, training', color: '#06B6D4', icon: '📚' },
      { name: 'Travel', description: 'Vacations, business trips, accommodation', color: '#84CC16', icon: '✈️' },
      { name: 'Investment', description: 'Stocks, bonds, retirement accounts', color: '#F97316', icon: '📈' },
      { name: 'Other', description: 'Miscellaneous expenses', color: '#6B7280', icon: '📝' },
    ];

    for (const categoryData of systemCategories) {
      // Check if category already exists
      const existingCategory = await this.prisma.category.findFirst({
        where: {
          name: categoryData.name,
          isSystem: true,
        },
      });

      if (!existingCategory) {
        // Create new system category
        await this.prisma.category.create({
          data: {
            name: categoryData.name,
            description: categoryData.description,
            color: categoryData.color,
            icon: categoryData.icon,
            isSystem: true,
          },
        });
      }
    }
  }

  private async formatCategoryResponse(category: any): Promise<CategoryResponse> {
    const transactionCount = await this.prisma.transaction.count({
      where: { categoryId: category.id },
    });

    return {
      id: category.id,
      name: category.name,
      description: category.description,
      color: category.color,
      icon: category.icon,
      isSystem: category.isSystem,
      transactionCount,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }
}
