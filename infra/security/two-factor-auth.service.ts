import * as speakeasy from 'speakeasy';
import * as QRCode from 'qrcode';

export class TwoFactorAuthService {
  generateSecret(userEmail: string): {
    secret: string;
    qrCode: string;
    backupCodes: string[];
  } {
    const secret = speakeasy.generateSecret({
      name: `Ad Agency SaaS (${userEmail})`,
      issuer: 'Ad Agency SaaS',
      length: 32,
    });

    const backupCodes = this.generateBackupCodes();

    return {
      secret: secret.base32,
      qrCode: secret.otpauth_url || '',
      backupCodes,
    };
  }

  async generateQRCode(otpauthUrl: string): Promise<string> {
    try {
      return await QRCode.toDataURL(otpauthUrl);
    } catch (error) {
      throw new Error('Failed to generate QR code');
    }
  }

  verifyToken(secret: string, token: string): boolean {
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2,
    });
  }

  private generateBackupCodes(count: number = 10): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      const code = Math.random().toString(36).substring(2, 10).toUpperCase();
      codes.push(code);
    }
    return codes;
  }

  verifyBackupCode(
    storedCodes: string[],
    providedCode: string,
  ): { valid: boolean; remainingCodes: string[] } {
    const index = storedCodes.indexOf(providedCode.toUpperCase());

    if (index === -1) {
      return { valid: false, remainingCodes: storedCodes };
    }

    const remainingCodes = [
      ...storedCodes.slice(0, index),
      ...storedCodes.slice(index + 1),
    ];

    return { valid: true, remainingCodes };
  }
}

export const twoFactorAuth = new TwoFactorAuthService();
