import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from './ws-jwt.guard';

export interface Notification {
  id: string;
  type: 'transaction' | 'balance' | 'card' | 'system';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  timestamp: Date;
  read: boolean;
  data?: any;
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedClients: Map<string, Socket> = new Map();

  @UseGuards(WsJwtGuard)
  async handleConnection(client: Socket) {
    const userId = client.handshake.auth.userId;
    if (userId) {
      this.connectedClients.set(userId, client);
      console.log(`Client connected: ${userId}`);
      
      // Send welcome notification
      this.sendNotification(userId, {
        id: `welcome-${Date.now()}`,
        type: 'system',
        title: 'Добро пожаловать!',
        message: 'Вы успешно подключились к системе уведомлений',
        priority: 'low',
        timestamp: new Date(),
        read: false,
      });
    }
  }

  handleDisconnect(client: Socket) {
    const userId = this.getUserIdFromSocket(client);
    if (userId) {
      this.connectedClients.delete(userId);
      console.log(`Client disconnected: ${userId}`);
    }
  }

  @SubscribeMessage('join-room')
  @UseGuards(WsJwtGuard)
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { room: string },
  ) {
    const userId = this.getUserIdFromSocket(client);
    if (userId) {
      client.join(`user-${userId}`);
      console.log(`User ${userId} joined room: user-${userId}`);
    }
  }

  @SubscribeMessage('mark-as-read')
  @UseGuards(WsJwtGuard)
  async handleMarkAsRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { notificationId: string },
  ) {
    const userId = this.getUserIdFromSocket(client);
    if (userId) {
      // Here you would typically update the notification in the database
      console.log(`User ${userId} marked notification ${data.notificationId} as read`);
    }
  }

  // Method to send notification to specific user
  sendNotification(userId: string, notification: Notification) {
    const client = this.connectedClients.get(userId);
    if (client) {
      client.emit('notification', notification);
    }
    
    // Also emit to user's room for backup
    this.server.to(`user-${userId}`).emit('notification', notification);
  }

  // Method to send notification to all connected clients
  broadcastNotification(notification: Notification) {
    this.server.emit('notification', notification);
  }

  // Method to send notification to specific room
  sendToRoom(room: string, notification: Notification) {
    this.server.to(room).emit('notification', notification);
  }

  // Helper method to get user ID from socket
  private getUserIdFromSocket(client: Socket): string | null {
    return client.handshake.auth.userId || null;
  }

  // Method to get connected clients count
  getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }

  // Method to get list of connected user IDs
  getConnectedUserIds(): string[] {
    return Array.from(this.connectedClients.keys());
  }
}
