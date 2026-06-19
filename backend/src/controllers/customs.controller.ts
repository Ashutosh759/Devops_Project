import { Response, NextFunction } from 'express';
import { CustomsRecord } from '../models/CustomsRecord';
import { Shipment } from '../models/Shipment';
import { TrackingEvent } from '../models/TrackingEvent';
import { socketService } from '../services/socket.service';
import { logAudit } from '../utils/audit';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

export const getCustomsRecords = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { status, entryPort } = req.query;
    const query: any = {};

    if (status) query.status = status;
    if (entryPort) query.entryPort = entryPort as string;

    // Customs officers are restricted to their assigned port
    if (req.user?.role === 'Customs Officer' && req.user.assignedPort) {
      query.entryPort = req.user.assignedPort;
    }

    const records = await CustomsRecord.find(query)
      .populate('shipmentId', 'trackingNumber status shipper recipient')
      .populate('customsOfficerId', 'username profile.fullName')
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      data: records
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomsRecordById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const record = await CustomsRecord.findById(id)
      .populate('shipmentId')
      .populate('customsOfficerId', 'username profile.fullName')
      .populate('notes.officerId', 'username profile.fullName');

    if (!record) {
      return res.status(404).json({
        success: false,
        error: { message: 'Customs record not found', code: 'NOT_FOUND' }
      });
    }

    return res.status(200).json({
      success: true,
      data: record
    });
  } catch (error) {
    next(error);
  }
};

export const createCustomsRecord = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId, entryPort, declarationValue, hsCodes, documents } = req.body;

    if (!shipmentId || !entryPort || !declarationValue) {
      return res.status(400).json({
        success: false,
        error: { message: 'ShipmentId, entryPort, and declarationValue are required.', code: 'BAD_REQUEST' }
      });
    }

    const shipment = await Shipment.findById(shipmentId);
    if (!shipment) {
      return res.status(404).json({
        success: false,
        error: { message: 'Linked shipment not found.', code: 'NOT_FOUND' }
      });
    }

    const record = await CustomsRecord.create({
      shipmentId,
      entryPort,
      declarationValue,
      hsCodes: hsCodes || [],
      documents: documents || []
    });

    // Link back to shipment
    shipment.currentCustomsRecordId = record._id as any;
    shipment.status = 'Customs Processing';
    await shipment.save();

    // Create tracking event
    await TrackingEvent.create({
      shipmentId,
      status: 'Customs Processing',
      eventType: 'CUSTOMS_SUBMITTED',
      coordinates: shipment.currentCoordinates,
      locationName: entryPort,
      description: `Declaration submitted to customs office at entry port: ${entryPort}.`,
      triggeredBy: req.user!.id
    });

    await logAudit({
      userId: req.user!.id,
      username: req.user!.username,
      action: 'CREATE_CUSTOMS_RECORD',
      entityType: 'CustomsRecord',
      entityId: record._id.toString(),
      req
    });

    socketService.emitBroadcast('shipment:updated', shipment);

    socketService.emitToRoom('role:Customs Officer', 'event:live_feed', {
      eventType: 'CUSTOMS_SUBMITTED',
      title: 'Customs Review Initiated',
      message: `Shipment ${shipment.trackingNumber} declared at entry port ${entryPort}.`,
      severity: 'WARNING',
      metadata: { shipmentId, trackingNumber: shipment.trackingNumber }
    });

    return res.status(201).json({
      success: true,
      data: record
    });
  } catch (error) {
    next(error);
  }
};

export const updateCustomsStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, noteText } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        error: { message: 'Status is required.', code: 'BAD_REQUEST' }
      });
    }

    const record = await CustomsRecord.findById(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        error: { message: 'Customs record not found.', code: 'NOT_FOUND' }
      });
    }

    const before = record.toObject();
    record.status = status;
    record.customsOfficerId = req.user!.id as any;

    if (status === 'Cleared') {
      record.processedAt = new Date();
    }

    if (noteText) {
      record.notes.push({
        officerId: req.user!.id as any,
        text: noteText,
        timestamp: new Date()
      });
    }

    await record.save();

    // Automatically update linked shipment status
    const shipment = await Shipment.findById(record.shipmentId);
    if (shipment) {
      let shipStatus: any = 'Customs Processing';
      let eventType: any = 'CUSTOMS_HELD';
      let detailsText = `Customs declaration set to ${status}.`;

      if (status === 'Cleared') {
        shipStatus = 'Customs Cleared';
        eventType = 'CUSTOMS_CLEARED';
        detailsText = 'Customs examination cleared successfully. Shipment ready for pickup.';
      } else if (status === 'Rejected' || status === 'Detained') {
        shipStatus = 'Delayed';
        eventType = 'DELAY_INCIDENT';
        detailsText = `Customs hold: Shipment has been ${status}. Reason: ${noteText || 'Documentation inspection failed.'}`;
      }

      shipment.status = shipStatus;
      await shipment.save();

      // Log tracking event
      await TrackingEvent.create({
        shipmentId: shipment._id,
        status: shipStatus,
        eventType,
        coordinates: shipment.currentCoordinates,
        locationName: record.entryPort,
        description: detailsText,
        triggeredBy: req.user!.id
      });

      // Emit sockets
      socketService.emitBroadcast('shipment:updated', shipment);
      socketService.emitToRoom(`shipment:${shipment._id}`, 'shipment:details_update', { shipment });
      
      socketService.emitBroadcast('event:live_feed', {
        eventType,
        title: `Customs ${status}`,
        message: `Shipment ${shipment.trackingNumber} has been ${status} at ${record.entryPort}.`,
        severity: status === 'Cleared' ? 'INFO' : 'CRITICAL',
        metadata: { shipmentId: shipment._id, trackingNumber: shipment.trackingNumber }
      });
    }

    await logAudit({
      userId: req.user!.id,
      username: req.user!.username,
      action: 'UPDATE_CUSTOMS_STATUS',
      entityType: 'CustomsRecord',
      entityId: record._id.toString(),
      changes: { before, after: record.toObject() },
      req
    });

    return res.status(200).json({
      success: true,
      data: record
    });
  } catch (error) {
    next(error);
  }
};
