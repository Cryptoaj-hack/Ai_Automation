import * as crypto from 'crypto';

export class EncryptionService {
  private algorithm = 'aes-256-gcm';
  private keyLength = 32;
  private ivLength = 16;
  private saltLength = 64;
  private tagLength = 16;
  private masterKey: Buffer;

  constructor() {
    const key = process.env.ENCRYPTION_KEY;
    if (!key) {
      throw new Error('ENCRYPTION_KEY environment variable is required');
    }
    this.masterKey = Buffer.from(key, 'hex');
  }

  encrypt(plaintext: string): string {
    const salt = crypto.randomBytes(this.saltLength);
    const key = crypto.pbkdf2Sync(
      this.masterKey,
      salt,
      100000,
      this.keyLength,
      'sha512',
    );

    const iv = crypto.randomBytes(this.ivLength);
    const cipher = crypto.createCipheriv(this.algorithm, key, iv);

    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const tag = cipher.getAuthTag();

    const result = Buffer.concat([
      salt,
      iv,
      tag,
      Buffer.from(encrypted, 'hex'),
    ]);

    return result.toString('base64');
  }

  decrypt(ciphertext: string): string {
    const buffer = Buffer.from(ciphertext, 'base64');

    const salt = buffer.subarray(0, this.saltLength);
    const iv = buffer.subarray(
      this.saltLength,
      this.saltLength + this.ivLength,
    );
    const tag = buffer.subarray(
      this.saltLength + this.ivLength,
      this.saltLength + this.ivLength + this.tagLength,
    );
    const encrypted = buffer.subarray(
      this.saltLength + this.ivLength + this.tagLength,
    );

    const key = crypto.pbkdf2Sync(
      this.masterKey,
      salt,
      100000,
      this.keyLength,
      'sha512',
    );

    const decipher = crypto.createDecipheriv(this.algorithm, key, iv);
    decipher.setAuthTag(tag);

    let decrypted = decipher.update(encrypted.toString('hex'), 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  hash(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  generateApiKey(): { key: string; hash: string; prefix: string } {
    const key = crypto.randomBytes(32).toString('hex');
    const hash = this.hash(key);
    const prefix = key.substring(0, 8);

    return { key, hash, prefix };
  }

  verifyApiKey(providedKey: string, storedHash: string): boolean {
    const hash = this.hash(providedKey);
    return crypto.timingSafeEqual(
      Buffer.from(hash),
      Buffer.from(storedHash),
    );
  }

  generateSecret(): string {
    return crypto.randomBytes(32).toString('base64');
  }
}

export const encryptionService = new EncryptionService();
