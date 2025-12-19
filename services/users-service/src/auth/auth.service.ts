import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { db } from '../config/supabase.config';
import { AuthService as DatabaseAuthService } from '@ai-ads/database';
import { RegisterDto, LoginDto } from './dto';

@Injectable()
export class AuthService {
  private authService: DatabaseAuthService;

  constructor() {
    const jwtSecret = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
    const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key-change-in-production';
    this.authService = new DatabaseAuthService(db, jwtSecret, jwtRefreshSecret);
  }

  async register(registerDto: RegisterDto) {
    const { email, password, name, role = 'BUSINESS_USER' } = registerDto;

    try {
      const user = await this.authService.register(email, password, name);
      
      // Update role if not default
      if (role !== 'BUSINESS_USER') {
        await db.update('users', user.id, { role });
      }

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: role,
        },
      };
    } catch (error: any) {
      if (error.message.includes('already exists')) {
        throw new ConflictException(error.message);
      }
      throw new UnauthorizedException(error.message);
    }
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    try {
      console.log('🔐 Login attempt:', email);
      const result = await this.authService.login(email, password);
      console.log('✅ Login successful:', email);
      
      return {
        user: result.user,
        accessToken: result.token,
        refreshToken: result.refreshToken,
      };
    } catch (error: any) {
      console.error('❌ Login error:', error.message);
      console.error('Stack:', error.stack);
      throw new UnauthorizedException('Invalid credentials');
    }
  }

  async logout(accessToken: string) {
    try {
      await this.authService.logout(accessToken);
      return { message: 'Logged out successfully' };
    } catch (error: any) {
      throw new UnauthorizedException('Failed to logout');
    }
  }

  async getCurrentUser(userId: string) {
    try {
      const user = await db.selectOne('users', userId);
      
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        email_verified: user.email_verified,
        created_at: user.created_at,
      };
    } catch (error: any) {
      throw new UnauthorizedException('User not found');
    }
  }

  async refreshToken(refreshToken: string) {
    try {
      const result = await this.authService.refreshAccessToken(refreshToken);
      
      return {
        accessToken: result.token,
        refreshToken: refreshToken,
      };
    } catch (error: any) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async validateToken(token: string) {
    try {
      const user = await this.authService.verifyToken(token);
      return user;
    } catch (error: any) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
