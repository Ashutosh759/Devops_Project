import { Router } from 'express';
import {
  getWarehouses,
  getWarehouseById,
  createWarehouse,
  updateWarehouse
} from '../controllers/warehouse.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', authenticate, getWarehouses);
router.get('/:id', authenticate, getWarehouseById);
router.post('/', authenticate, authorize(['Admin', 'Operations Manager']), createWarehouse);
router.patch('/:id', authenticate, authorize(['Admin', 'Operations Manager', 'Warehouse Manager']), updateWarehouse);

export default router;
