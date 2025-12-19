/**
 * Authentication Service
 * Handles user authentication, JWT tokens, password hashing
 */

import { IDatabase } from '../interfaces/IDatabase';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  email_verified: boolean;
}

export interface LoginResult {
  user: AuthUser;
  token: string;
  refreshToken: string;
}

export class AuthService {
  private jwtSecret: string;
  private jwtRefreshSecret: string;

  constructor(
    private db: IDatabase,
    jwtSecret: string,
    jwtRefreshSecret: string
  ) {
    this.jwtSecret = jwtSecret;
    this.jwtRefreshSecret = jwtRefreshSecret;
  }

  /**
   * Register a new user
   */
  async register(email: string, password: string, name: string): Promise<AuthUser> {
    // Check if user already exists
    const existing = await this.db.where('users', { email });
    if (existing.length > 0) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Create user
    const user = await this.db.insert('users', {
      email,
      name,
      password_hash,
      role: 'BUSINESS_USER',
      email_verified: false,
    }) as any;

    // Create wallet for user
    await this.db.insert('wallets', {
      user_id: user.id,
      balance: 0,
      currency: 'USD',
    });

    return this.sanitizeUser(user);
  }

  /**
   * Login with email and password
   */
  async login(email: string, password: string): Promise<LoginResult> {
    // Find user by email
    const users = await this.db.where('users', { email });
    if (users.length === 0) {
      throw new Error('Invalid email or password');
    }

    const user = users[0];

    // Verify password
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      throw new Error('Invalid email or password');
    }

    // Update last login
    await this.db.update('users', user.id, {
      last_login_at: new Date().toISOString(),
    });

    // Generate tokens
    const token = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    // Create session
    await this.db.insert('user_sessions', {
      user_id: user.id,
      token: refreshToken,
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    });

    return {
      user: this.sanitizeUser(user),
      token,
      refreshToken,
    };
  }

  /**
   * Verify access token
   */
  async verifyToken(token: string): Promise<AuthUser> {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as any;
      const user = await this.db.selectOne('users', decoded.userId);
      
      if (!user) {
        throw new Error('User not found');
      }

      return this.sanitizeUser(user);
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken: string): Promise<{ token: string }> {
    try {
      const decoded = jwt.verify(refreshToken, this.jwtRefreshSecret) as any;
      
      // Check if session exists
      const sessions = await this.db.where('user_sessions', {
        token: refreshToken,
        user_id: decoded.userId,
      });

      if (sessions.length === 0) {
        throw new Error('Invalid refresh token');
      }

      const session = sessions[0];
      
      // Check if session is expired
      if (new Date(session.expires_at) < new Date()) {
        await this.db.delete('user_sessions', session.id);
        throw new Error('Refresh token expired');
      }

      // Get user
      const user = await this.db.selectOne('users', decoded.userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Generate new access token
      const token = this.generateAccessToken(user);

      return { token };
    } catch (error) {
      throw new Error('Invalid or expired refresh token');
    }
  }

  /**
   * Logout user (invalidate refresh token)
   */
  async logout(refreshToken: string): Promise<void> {
    await this.db.deleteWhere('user_sessions', { token: refreshToken });
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<string> {
    const users = await this.db.where('users', { email });
    if (users.length === 0) {
      // Don't reveal if user exists
      return 'reset_token';
    }

    const user = users[0];
    const token = this.generateRandomToken();

    // Delete old tokens for this user
    await this.db.deleteWhere('password_reset_tokens', { user_id: user.id });

    // Create new reset token
    await this.db.insert('password_reset_tokens', {
      user_id: user.id,
      token,
      expires_at: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      used: false,
    });

    return token;
  }

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    const tokens = await this.db.where('password_reset_tokens', { token, used: false });
    
    if (tokens.length === 0) {
      throw new Error('Invalid or expired reset token');
    }

    const resetToken = tokens[0];

    // Check if expired
    if (new Date(resetToken.expires_at) < new Date()) {
      throw new Error('Reset token has expired');
    }

    // Hash new password
    const password_hash = await bcrypt.hash(newPassword, 10);

    // Update user password
    await this.db.update('users', resetToken.user_id, { password_hash });

    // Mark token as used
    await this.db.update('password_reset_tokens', resetToken.id, { used: true });

    // Invalidate all user sessions
    await this.db.deleteWhere('user_sessions', { user_id: resetToken.user_id });
  }

  /**
   * Generate email verification token
   */
  async generateEmailVerificationToken(userId: string): Promise<string> {
    const token = this.generateRandomToken();

    // Delete old tokens
    await this.db.deleteWhere('email_verification_tokens', { user_id: userId });

    // Create new token
    await this.db.insert('email_verification_tokens', {
      user_id: userId,
      token,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      used: false,
    });

    return token;
  }

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<void> {
    const tokens = await this.db.where('email_verification_tokens', { token, used: false });
    
    if (tokens.length === 0) {
      throw new Error('Invalid or expired verification token');
    }

    const verificationToken = tokens[0];

    // Check if expired
    if (new Date(verificationToken.expires_at) < new Date()) {
      throw new Error('Verification token has expired');
    }

    // Update user
    await this.db.update('users', verificationToken.user_id, {
      email_verified: true,
    });

    // Mark token as used
    await this.db.update('email_verification_tokens', verificationToken.id, { used: true });
  }

  // ========== PRIVATE METHODS ==========

  private generateAccessToken(user: any): string {
    return jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      this.jwtSecret,
      { expiresIn: '1h' }
    );
  }

  private generateRefreshToken(user: any): string {
    return jwt.sign(
      {
        userId: user.id,
      },
      this.jwtRefreshSecret,
      { expiresIn: '30d' }
    );
  }

  private generateRandomToken(): string {
    return require('crypto').randomBytes(32).toString('hex');
  }

  private sanitizeUser(user: any): AuthUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      email_verified: user.email_verified,
    };
  }
}
