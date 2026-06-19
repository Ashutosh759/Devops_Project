import dotenv from 'dotenv';
import path from 'path';

// Load env variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

export const config = {
  port: parseInt(process.env.PORT || '5001', 10),
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/supply-chain',
  jwtSecret: process.env.JWT_SECRET || 'super_secret_jwt_sign_key_9901_ops_command',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  env: process.env.NODE_ENV || 'development'
};
