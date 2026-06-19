import { Router } from 'express';
import {
  getCustomsRecords,
  getCustomsRecordById,
  createCustomsRecord,
  updateCustomsStatus
} from '../controllers/customs.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', authenticate, authorize(['Admin', 'Operations Manager', 'Customs Officer']), getCustomsRecords);
router.get('/:id', authenticate, authorize(['Admin', 'Operations Manager', 'Customs Officer']), getCustomsRecordById);
router.post('/', authenticate, authorize(['Admin', 'Operations Manager']), createCustomsRecord);
router.patch('/:id/status', authenticate, authorize(['Admin', 'Customs Officer']), updateCustomsStatus);

export default router;
  
