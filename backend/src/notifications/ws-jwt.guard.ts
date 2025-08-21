import { CanActivate, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';

@Injectable()
export class WsJwtGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: any): Promise<boolean> {
    try {
      const client: Socket = context.switchToWs().getClient();
      const token = this.extractToken(client);
      
      if (!token) {
        throw new WsException('Token not provided');
      }

      const payload = this.jwtService.verify(token);
      const userId = payload.sub;
      
      if (!userId) {
        throw new WsException('Invalid token payload');
      }

      // Attach user ID to socket for later use
      client.handshake.auth.userId = userId;
      
      return true;
    } catch (err) {
      throw new WsException('Invalid token');
    }
  }

  private extractToken(client: Socket): string | undefined {
    // Try to get token from auth object first
    if (client.handshake.auth.token) {
      return client.handshake.auth.token;
    }
    
    // Try to get token from headers
    const authHeader = client.handshake.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
    
    // Try to get token from query parameters
    const queryToken = client.handshake.query.token;
    if (queryToken && typeof queryToken === 'string') {
      return queryToken;
    }
    
    return undefined;
  }
}
