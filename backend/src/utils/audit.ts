import { Request } from 'express';
import { AuditLog } from '../models/AuditLog';
import { logger } from './logger';
import { Schema } from 'mongoose';

interface AuditParams {
  userId: string;
  username: string;
  action: string;
  entityType: 'User' | 'Shipment' | 'Warehouse' | 'CustomsRecord';
  entityId: string | Schema.Types.ObjectId;
  changes?: {
    before?: Record<string, any>;
    after?: Record<string, any>;
  };
  req?: Request;
}

export const logAudit = async (params: AuditParams): Promise<void> => {
  try {
    const ipAddress = params.req?.ip || params.req?.socket.remoteAddress || 'unknown';
    const userAgent = params.req?.headers['user-agent'] || 'unknown';

    await AuditLog.create({
      userId: params.userId,
      username: params.username,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      changes: params.changes || null,
      ipAddress,
      userAgent
    });

    logger.info(`[AUDIT] Action: ${params.action} on ${params.entityType} (${params.entityId}) by ${params.username}`);
  } catch (error) {
    logger.error(`Failed to write audit log: ${(error as Error).message}`);
  }
};
