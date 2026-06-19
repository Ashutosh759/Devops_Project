import { Response, NextFunction } from 'express';
import { AuditLog } from '../models/AuditLog';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

export const getAuditLogs = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { action, entityType, limit = 100 } = req.query;
    const query: any = {};

    if (action) query.action = action as string;
    if (entityType) query.entityType = entityType as string;

    const limitNum = parseInt(limit as string, 10);

    const logs = await AuditLog.find(query)
      .sort({ timestamp: -1 })
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      data: logs
    });
  } catch (error) {
    next(error);
  }
};
