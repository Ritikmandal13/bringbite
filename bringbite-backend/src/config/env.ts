import dotenv from 'dotenv';
import type { Secret, SignOptions } from 'jsonwebtoken';

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: (process.env.JWT_SECRET || 'your-secret-key-change-in-production') as Secret,
  jwtExpire: (process.env.JWT_EXPIRE || '7d') as SignOptions['expiresIn'],
  encryptionKey: process.env.ENCRYPTION_KEY || '',
} as const;
