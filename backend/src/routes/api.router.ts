import { Router } from 'express';
import authRoutes from './auth.routes';
import shipmentRoutes from './shipment.routes';
import warehouseRoutes from './warehouse.routes';
import customsRoutes from './customs.routes';
import auditRoutes from './audit.routes';
import { getKPIs, getInfrastructureMetrics } from '../controllers/metrics.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// Sub-routers
router.use('/auth', authRoutes);
router.use('/shipments', shipmentRoutes);
router.use('/warehouses', warehouseRoutes);
router.use('/customs', customsRoutes);
router.use('/audit', auditRoutes);

// Metrics & Analytics endpoints
router.get('/analytics/kpi', authenticate, getKPIs);
router.get('/metrics/health', authenticate, getInfrastructureMetrics);

export default router;
