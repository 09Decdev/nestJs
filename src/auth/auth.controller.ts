import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Controller('auth')
export class AuthController {
  constructor(private readonly jwtService: JwtService) {}

  @Post('login')
  async login(@Body() body: { username: string; password: string }) {
    const { username, password } = body;

    // ✅ Kiểm tra user mẫu (sau này bạn có thể truy DB)
    if (username !== 'admin' || password !== '123456') {
      throw new UnauthorizedException('Sai tài khoản hoặc mật khẩu');
    }

    // ✅ Tạo payload token
    const payload = {
      sub: 1, // userId giả lập
      username: username,
      tenantId: 'TENANT_ABC', // nếu bạn dùng multi-tenant
    };

    const token = await this.jwtService.signAsync(payload, {
      secret: process.env.ACCESS_TOKEN_SECRET || 'your-secret-key',
      expiresIn: '1h',
    });

    return {
      access_token: token,
    };
  }
}