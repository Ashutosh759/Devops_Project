import { Router } from 'express';
import {
  getShipments,
  getShipmentById,
  createShipment,
  updateShipmentStatus,
  updateCoordinates
} from '../controllers/shipment.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', authenticate, getShipments);
router.get('/:id', authenticate, getShipmentById);
router.post('/', authenticate, authorize(['Admin', 'Operations Manager']), createShipment);
router.patch('/:id/status', authenticate, authorize(['Admin', 'Operations Manager', 'Warehouse Manager']), updateShipmentStatus);
router.patch('/:id/coordinates', authenticate, authorize(['Admin', 'Operations Manager']), updateCoordinates);

export default router;
