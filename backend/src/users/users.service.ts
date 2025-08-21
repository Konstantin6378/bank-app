import { Injectable, NotFoundException, UnauthorizedException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { UpdateProfileDto, ChangePasswordDto } from './dto/user.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        balance: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      ...user,
      balance: Number(user.balance),
    };
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async updateProfile(id: string, data: UpdateProfileDto) {
    const user = await this.prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        balance: true,
        updatedAt: true,
      },
    });

    return {
      ...user,
      balance: Number(user.balance),
    };
  }

  async addPhoneNumber(id: string, phoneNumber: string) {
    // Проверяем, есть ли уже пользователь с таким номером
    const existingUser = await this.prisma.user.findFirst({
      where: { phoneNumber },
    });

    if (existingUser) {
      throw new ConflictException('Пользователь с таким номером телефона уже существует');
    }

    // Проверяем, есть ли уже номер у текущего пользователя
    const currentUser = await this.prisma.user.findUnique({
      where: { id },
      select: { phoneNumber: true },
    });

    if (currentUser?.phoneNumber) {
      throw new ConflictException('У пользователя уже есть номер телефона');
    }

    // Добавляем номер телефона
    const user = await this.prisma.user.update({
      where: { id },
      data: { phoneNumber },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        balance: true,
        updatedAt: true,
      },
    });

    return {
      ...user,
      balance: Number(user.balance),
    };
  }

  async changePassword(id: string, changePasswordDto: ChangePasswordDto) {
    const { currentPassword, newPassword } = changePasswordDto;

    // Get user with password
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        password: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Check if new password is different
    if (currentPassword === newPassword) {
      throw new BadRequestException('New password must be different from current password');
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await this.prisma.user.update({
      where: { id },
      data: { password: hashedNewPassword },
    });

    return { message: 'Password changed successfully' };
  }

  async getBalance(id: string) {
    const user = await this.findById(id);
    return { balance: user.balance };
  }

  async getUserStats(id: string) {
    const user = await this.findById(id);
    
    // Get transaction count
    const transactionCount = await this.prisma.transaction.count({
      where: { userId: id },
    });

    // Get card count
    const cardCount = await this.prisma.card.count({
      where: { userId: id },
    });

    // Get savings goals count
    const savingsGoalsCount = await this.prisma.savingsGoal.count({
      where: { userId: id },
    });

    return {
      ...user,
      stats: {
        transactionCount,
        cardCount,
        savingsGoalsCount,
      },
    };
  }
}

