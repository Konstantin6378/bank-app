import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsGateway } from './notifications.gateway';

export interface CreateNotificationDto {
  userId: string;
  type: 'TRANSACTION' | 'BALANCE' | 'CARD' | 'SAVINGS_GOAL' | 'SYSTEM' | 'REMINDER';
  title: string;
  message: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  data?: any;
}

@Injectable()
export class NotificationsService {
  constructor(
    private prisma: PrismaService,
    private notificationsGateway: NotificationsGateway,
  ) {}

  async createNotification(createNotificationDto: CreateNotificationDto) {
    const notification = await this.prisma.notification.create({
      data: {
        userId: createNotificationDto.userId,
        type: createNotificationDto.type,
        title: createNotificationDto.title,
        message: createNotificationDto.message,
        priority: createNotificationDto.priority || 'MEDIUM',
        data: createNotificationDto.data || {},
      },
    });

    // Отправляем уведомление через WebSocket
    this.notificationsGateway.sendNotification(createNotificationDto.userId, {
      id: notification.id,
      type: notification.type.toLowerCase() as any,
      title: notification.title,
      message: notification.message,
      priority: notification.priority.toLowerCase() as any,
      timestamp: notification.createdAt,
      read: notification.read,
      data: notification.data,
    });

    return notification;
  }

  async getUserNotifications(userId: string, limit = 50) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async markAsRead(notificationId: string, userId: string) {
    return this.prisma.notification.update({
      where: { 
        id: notificationId,
        userId, // Безопасность: пользователь может изменять только свои уведомления
      },
      data: { read: true },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { 
        userId,
        read: false,
      },
      data: { read: true },
    });
  }

  async deleteNotification(notificationId: string, userId: string) {
    return this.prisma.notification.delete({
      where: { 
        id: notificationId,
        userId, // Безопасность: пользователь может удалять только свои уведомления
      },
    });
  }

  async getUnreadCount(userId: string) {
    return this.prisma.notification.count({
      where: { 
        userId,
        read: false,
      },
    });
  }

  // Специальный метод для уведомлений о переводах
  async notifyTransferReceived(
    recipientUserId: string,
    amount: number,
    currency: string,
    senderName: string,
    transactionId: string,
  ) {
    return this.createNotification({
      userId: recipientUserId,
      type: 'TRANSACTION',
      title: '💰 Деньги поступили на счет',
      message: `На ваш счет поступило ${amount} ${currency} от ${senderName}`,
      priority: 'HIGH',
      data: {
        transactionId,
        amount,
        currency,
        senderName,
        type: 'transfer_received',
      },
    });
  }

  // Специальный метод для уведомлений об отправленных переводах
  async notifyTransferSent(
    senderUserId: string,
    amount: number,
    currency: string,
    recipientName: string,
    transactionId: string,
  ) {
    return this.createNotification({
      userId: senderUserId,
      type: 'TRANSACTION',
      title: '📤 Перевод выполнен',
      message: `Перевод ${amount} ${currency} пользователю ${recipientName} выполнен успешно`,
      priority: 'MEDIUM',
      data: {
        transactionId,
        amount,
        currency,
        recipientName,
        type: 'transfer_sent',
      },
    });
  }
}

