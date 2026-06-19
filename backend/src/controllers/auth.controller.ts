import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { User } from '../models/User';
import { config } from '../config/environment';
import { logAudit } from '../utils/audit';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { message: 'Email and password are required.', code: 'BAD_REQUEST' }
      });
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || user.status === 'Suspended') {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid credentials or user suspended.', code: 'UNAUTHORIZED' }
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid credentials.', code: 'UNAUTHORIZED' }
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        username: user.username,
        email: user.email,
        assignedWarehouseId: user.profile.assignedWarehouseId,
        assignedPort: user.profile.assignedPort
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn as any }
    );

    // Write audit log
    await logAudit({
      userId: user._id.toString(),
      username: user.username,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user._id.toString(),
      req
    });

    const userResponse = user.toObject() as any;
    delete userResponse.passwordHash;

    return res.status(200).json({
      success: true,
      data: {
        token,
        user: userResponse
      }
    });
  } catch (error) {
    next(error);
  }
};

export const register = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { username, email, password, role, profile } = req.body;

    if (!username || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        error: { message: 'Username, email, password, and role are required.', code: 'BAD_REQUEST' }
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      username,
      email,
      passwordHash,
      role,
      profile: profile || {}
    });

    // Write audit log if authenticated admin registered it
    if (req.user) {
      await logAudit({
        userId: req.user.id,
        username: req.user.username,
        action: 'CREATE_USER',
        entityType: 'User',
        entityId: newUser._id.toString(),
        changes: { after: newUser.toObject() },
        req
      });
    }

    const userResponse = newUser.toObject() as any;
    delete userResponse.passwordHash;

    return res.status(201).json({
      success: true,
      data: userResponse
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { message: 'Not authenticated', code: 'UNAUTHORIZED' }
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found', code: 'NOT_FOUND' }
      });
    }

    return res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};
