import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';

const ALGORITHM = 'aes-256-gcm';

/**
 * Encrypts a string using AES-256-GCM.
 * The encryption key is derived by hashing the secretKeyEnv with SHA-256.
 * Returns the payload formatted as iv:authTag:encryptedText.
 */
export function encrypt(text: string, secretKeyEnv: string): string {
  const key = createHash('sha256').update(secretKeyEnv).digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag().toString('hex');
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

/**
 * Decrypts a payload formatted as iv:authTag:encryptedText using AES-256-GCM.
 */
export function decrypt(encryptedText: string, secretKeyEnv: string): string {
  const key = createHash('sha256').update(secretKeyEnv).digest();
  const parts = encryptedText.split(':');
  
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted text payload format (must be iv:authTag:encryptedText).');
  }

  const [ivHex, authTagHex, encryptedDataHex] = parts;
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encryptedDataHex, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
