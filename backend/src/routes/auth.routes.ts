import { Router } from 'express';
import { login, register, getProfile } from '../controllers/auth.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { authLimiter } from '../middlewares/rate-limiter';

const router = Router();

router.post('/login', authLimiter, login);
router.post('/register', authenticate, authorize(['Admin']), register);
router.get('/profile', authenticate, getProfile);

export default router;
