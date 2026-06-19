import { Response, NextFunction } from 'express';
import { Shipment } from '../models/Shipment';
import { CustomsRecord } from '../models/CustomsRecord';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import mongoose from 'mongoose';

export const getKPIs = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const activeShipments = await Shipment.countDocuments({
      status: { $in: ['Created', 'Picked Up', 'In Transit', 'Warehouse Holding', 'Customs Processing'] }
    });

    const delayedShipments = await Shipment.countDocuments({ status: 'Delayed' });
    const deliveredShipments = await Shipment.countDocuments({ status: 'Delivered' });
    const customsBacklog = await CustomsRecord.countDocuments({ status: { $in: ['Pending', 'Under Review'] } });

    return res.status(200).json({
      success: true,
      data: {
        activeShipments,
        delayedShipments,
        deliveredShipments,
        customsBacklog
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getInfrastructureMetrics = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Generate realistic infrastructure metrics
    const memoryUsage = process.memoryUsage();
    
    // Simulate slight fluctuations in metrics
    const cpuUsage = Math.round(15 + Math.random() * 15); // 15% - 30%
    const networkRx = Math.round(500 + Math.random() * 200); // 500-700 KB/s
    const networkTx = Math.round(200 + Math.random() * 100); // 200-300 KB/s

    // Get DB latency mock (check response time to simple ping)
    const startTime = Date.now();
    await mongoose.connection.db?.admin().ping();
    const dbLatencyMs = Date.now() - startTime;

    return res.status(200).json({
      success: true,
      data: {
        system: {
          uptimeSeconds: process.uptime(),
          cpuUsagePercentage: cpuUsage,
          memoryHeapUsedMB: Math.round(memoryUsage.heapUsed / 1024 / 1024),
          memoryHeapTotalMB: Math.round(memoryUsage.heapTotal / 1024 / 1024),
          nodeVersion: process.version
        },
        network: {
          rxKBs: networkRx,
          txKBs: networkTx,
          activeRequestsPerSecond: Math.round(12 + Math.random() * 25)
        },
        database: {
          status: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
          dbLatencyMs
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
