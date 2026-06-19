import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/environment';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: 'Admin' | 'Operations Manager' | 'Warehouse Manager' | 'Customs Officer' | 'Customer';
    username: string;
    email: string;
    assignedWarehouseId?: string | null;
    assignedPort?: string | null;
  };
}

export const authenticate = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: { message: 'Authentication required. Access denied.', code: 'UNAUTHORIZED' }
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as {
      id: string;
      role: 'Admin' | 'Operations Manager' | 'Warehouse Manager' | 'Customs Officer' | 'Customer';
      username: string;
      email: string;
      assignedWarehouseId?: string | null;
      assignedPort?: string | null;
    };
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: { message: 'Invalid or expired authentication token.', code: 'INVALID_TOKEN' }
    });
  }
};

export const authorize = (allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { message: 'Authentication required.', code: 'UNAUTHORIZED' }
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: { message: 'Forbidden: You do not have permission to perform this action.', code: 'FORBIDDEN' }
      });
    }

    next();
  };
};
