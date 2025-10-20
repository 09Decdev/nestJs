import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { ThrottlerModuleOptions } from '@nestjs/throttler';
import { ThrottlerGuard, ThrottlerStorage } from '@nestjs/throttler';
import { Request } from 'express';

@Injectable()
export class JwtThrottlerGuard extends ThrottlerGuard {
  constructor(
    protected readonly options: ThrottlerModuleOptions,
    protected readonly storageService: ThrottlerStorage,
    protected readonly reflector: Reflector,
    private readonly jwtService: JwtService,
  ) {
    super(options, storageService, reflector);
  }

  protected async getTracker(req: Request): Promise<string> {
    if (req.method === 'OPTIONS' || req.url.includes('favicon.ico')) {
      return `skip:${Date.now()}`;
    }
    const token = this.extractTokenFromHeader(req);

    if (token) {
      try {
        const payload = await this.jwtService.verifyAsync(token, {
          secret: process.env.ACCESS_TOKEN_SECRET || 'your-secret-key',
        });
        const userId = payload.sub || payload.userId;
        const tenantId = payload.tenantId;

        console.log('✅ JWT verified:', { userId, tenantId });

        if (tenantId && userId) {
          return `tenant:${tenantId}:user:${userId}`;
        }

        if (userId) {
          return `user:${userId}`;
        }
        return `valid-token-no-id:${this.getClientIp(req)}`;
      } catch (error) {
        console.error('❌ JWT verification failed:', error.message);
        return `invalid-token:${this.getClientIp(req)}`;
      }
    }
    const guestIp = this.getClientIp(req);
    console.log('👤 Guest user:', guestIp);
    return `guest:${guestIp}`;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      return undefined;
    }
    const [type, token] = authHeader.split(' ');

    return type === 'Bearer' && token ? token : undefined;
  }

  private getClientIp(request: Request): string {
    const ip =
      (request.headers['cf-connecting-ip'] as string) ||
      (request.headers['x-real-ip'] as string) ||
      (request.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      request.ip ||
      request.socket?.remoteAddress ||
      'unknown-ip';

    // return ip;
     return `guest:${ip}:${request.method}:${request.url}`;
  }

}
