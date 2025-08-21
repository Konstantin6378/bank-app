import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateSavingsGoalDto {
  title: string;
  description?: string;
  targetAmount: number;
  currency?: string;
  deadline?: Date;
}

export interface UpdateSavingsGoalDto {
  title?: string;
  description?: string;
  targetAmount?: number;
  currency?: string;
  deadline?: Date;
  isActive?: boolean;
}

export interface SavingsGoalResponse {
  id: string;
  title: string;
  description?: string;
  targetAmount: number;
  currentAmount: number;
  currency: string;
  deadline?: Date;
  isActive: boolean;
  progress: number;
  daysRemaining?: number;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class SavingsService {
  constructor(private prisma: PrismaService) {}

  async createGoal(userId: string, createGoalDto: CreateSavingsGoalDto): Promise<SavingsGoalResponse> {
    const goal = await this.prisma.savingsGoal.create({
      data: {
        userId,
        title: createGoalDto.title,
        description: createGoalDto.description,
        targetAmount: createGoalDto.targetAmount,
        currency: createGoalDto.currency || 'USD',
        deadline: createGoalDto.deadline ? new Date(createGoalDto.deadline) : undefined,
      },
    });

    return this.formatGoalResponse(goal);
  }

  async getUserGoals(userId: string): Promise<SavingsGoalResponse[]> {
    const goals = await this.prisma.savingsGoal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return goals.map(goal => this.formatGoalResponse(goal));
  }

  async getGoalById(id: string, userId: string): Promise<SavingsGoalResponse> {
    const goal = await this.prisma.savingsGoal.findFirst({
      where: { id, userId },
    });

    if (!goal) {
      throw new NotFoundException('Goal not found');
    }

    return this.formatGoalResponse(goal);
  }

  async updateGoal(id: string, userId: string, updateGoalDto: UpdateSavingsGoalDto): Promise<SavingsGoalResponse> {
    const goal = await this.prisma.savingsGoal.findFirst({
      where: { id, userId },
    });

    if (!goal) {
      throw new NotFoundException('Goal not found');
    }

    // Prepare data with proper date conversion
    const updateData = { ...updateGoalDto };
    if (updateData.deadline) {
      updateData.deadline = new Date(updateData.deadline);
    }

    const updatedGoal = await this.prisma.savingsGoal.update({
      where: { id },
      data: updateData,
    });

    return this.formatGoalResponse(updatedGoal);
  }

  async deleteGoal(id: string, userId: string): Promise<void> {
    const goal = await this.prisma.savingsGoal.findFirst({
      where: { id, userId },
    });

    if (!goal) {
      throw new NotFoundException('Goal not found');
    }

    await this.prisma.savingsGoal.delete({
      where: { id },
    });
  }

  async addToGoal(id: string, userId: string, amount: number): Promise<SavingsGoalResponse> {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    const goal = await this.prisma.savingsGoal.findFirst({
      where: { id, userId },
    });

    if (!goal) {
      throw new NotFoundException('Goal not found');
    }

    if (!goal.isActive) {
      throw new BadRequestException('Cannot add to inactive goal');
    }

    const updatedGoal = await this.prisma.savingsGoal.update({
      where: { id },
      data: {
        currentAmount: {
          increment: amount,
        },
      },
    });

    return this.formatGoalResponse(updatedGoal);
  }

  async withdrawFromGoal(id: string, userId: string, amount: number): Promise<SavingsGoalResponse> {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    const goal = await this.prisma.savingsGoal.findFirst({
      where: { id, userId },
    });

    if (!goal) {
      throw new NotFoundException('Goal not found');
    }

    if (Number(goal.currentAmount) < amount) {
      throw new BadRequestException('Insufficient funds in goal');
    }

    const updatedGoal = await this.prisma.savingsGoal.update({
      where: { id },
      data: {
        currentAmount: {
          decrement: amount,
        },
      },
    });

    return this.formatGoalResponse(updatedGoal);
  }

  async getGoalStats(userId: string): Promise<{
    totalGoals: number;
    activeGoals: number;
    totalSaved: number;
    totalTarget: number;
    overallProgress: number;
  }> {
    const goals = await this.prisma.savingsGoal.findMany({
      where: { userId },
    });

    const totalGoals = goals.length;
    const activeGoals = goals.filter(g => g.isActive).length;
    const totalSaved = goals.reduce((sum, g) => sum + Number(g.currentAmount), 0);
    const totalTarget = goals.reduce((sum, g) => sum + Number(g.targetAmount), 0);
    const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

    return {
      totalGoals,
      activeGoals,
      totalSaved,
      totalTarget,
      overallProgress,
    };
  }

  private formatGoalResponse(goal: any): SavingsGoalResponse {
    const progress = Number(goal.targetAmount) > 0 
      ? (Number(goal.currentAmount) / Number(goal.targetAmount)) * 100 
      : 0;

    let daysRemaining: number | undefined;
    if (goal.deadline) {
      const now = new Date();
      const deadline = new Date(goal.deadline);
      const diffTime = deadline.getTime() - now.getTime();
      daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    return {
      id: goal.id,
      title: goal.title,
      description: goal.description,
      targetAmount: Number(goal.targetAmount),
      currentAmount: Number(goal.currentAmount),
      currency: goal.currency,
      deadline: goal.deadline,
      isActive: goal.isActive,
      progress: Math.min(100, Math.max(0, progress)),
      daysRemaining: daysRemaining && daysRemaining > 0 ? daysRemaining : undefined,
      createdAt: goal.createdAt,
      updatedAt: goal.updatedAt,
    };
  }
}
