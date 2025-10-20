import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.ACCESS_TOKEN_SECRET || 'your-secret-key',
      global: true,
    }),
  ],
  controllers: [AuthController],
})
export class AuthModule {}