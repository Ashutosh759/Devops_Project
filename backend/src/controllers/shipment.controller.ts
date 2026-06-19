import { Response, NextFunction } from 'express';
import { Shipment } from '../models/Shipment';
import { TrackingEvent } from '../models/TrackingEvent';
import { CustomsRecord } from '../models/CustomsRecord';
import { Warehouse } from '../models/Warehouse';
import { socketService } from '../services/socket.service';
import { logAudit } from '../utils/audit';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

export const getShipments = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { status, trackingNumber, search, page = 1, limit = 50 } = req.query;
    const query: any = {};

    if (status) query.status = status;
    if (trackingNumber) query.trackingNumber = new RegExp(trackingNumber as string, 'i');
    if (search) {
      query.$or = [
        { trackingNumber: new RegExp(search as string, 'i') },
        { 'shipper.name': new RegExp(search as string, 'i') },
        { 'recipient.name': new RegExp(search as string, 'i') }
      ];
    }

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    const shipments = await Shipment.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Shipment.countDocuments(query);

    return res.status(200).json({
      success: true,
      data: {
        shipments,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getShipmentById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const shipment = await Shipment.findById(id)
      .populate('origin.warehouseId')
      .populate('destination.warehouseId')
      .populate('currentWarehouseId')
      .populate('currentCustomsRecordId');

    if (!shipment) {
      return res.status(404).json({
        success: false,
        error: { message: 'Shipment not found', code: 'NOT_FOUND' }
      });
    }

    // Fetch tracking events sorted by newest first
    const events = await TrackingEvent.find({ shipmentId: shipment._id })
      .sort({ timestamp: -1 })
      .populate('triggeredBy', 'username role');

    return res.status(200).json({
      success: true,
      data: {
        shipment,
        events
      }
    });
  } catch (error) {
    next(error);
  }
};

export const createShipment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const {
      shipper,
      recipient,
      origin,
      destination,
      carrier,
      metadata,
      estimatedDelivery
    } = req.body;

    if (!shipper || !recipient || !origin || !destination || !carrier) {
      return res.status(400).json({
        success: false,
        error: { message: 'Shipper, recipient, origin, destination, and carrier details are required.', code: 'BAD_REQUEST' }
      });
    }

    // Generate readable standard unique tracking code: e.g. SC-159820-US
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const trackingNumber = `SC-${randomNum}-GL`;

    const shipment = await Shipment.create({
      trackingNumber,
      shipper,
      recipient,
      origin,
      destination,
      carrier,
      metadata: metadata || {},
      currentCoordinates: origin.coordinates,
      status: 'Created',
      routeGeoJSON: {
        type: 'LineString',
        coordinates: [
          [origin.coordinates.lng, origin.coordinates.lat],
          [destination.coordinates.lng, destination.coordinates.lat]
        ]
      },
      estimatedDelivery: estimatedDelivery ? new Date(estimatedDelivery) : undefined
    });

    // Create initial Tracking Event
    const initialEvent = await TrackingEvent.create({
      shipmentId: shipment._id,
      status: 'Created',
      eventType: 'CREATED',
      coordinates: origin.coordinates,
      locationName: origin.name,
      description: 'Shipment record created in control tower system.',
      triggeredBy: req.user!.id
    });

    // Write audit log
    await logAudit({
      userId: req.user!.id,
      username: req.user!.username,
      action: 'CREATE_SHIPMENT',
      entityType: 'Shipment',
      entityId: shipment._id.toString(),
      changes: { after: shipment.toObject() },
      req
    });

    // Broadcast new shipment creation over Socket.IO
    socketService.emitToRoom('role:Operations Manager', 'event:live_feed', {
      eventType: 'CREATED',
      title: 'New Shipment Created',
      message: `Shipment ${trackingNumber} has been logged in system.`,
      severity: 'INFO',
      metadata: { shipmentId: shipment._id, trackingNumber }
    });

    socketService.emitBroadcast('shipment:updated', shipment);

    return res.status(201).json({
      success: true,
      data: shipment
    });
  } catch (error) {
    next(error);
  }
};

export const updateShipmentStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, coordinates, locationName, description, currentWarehouseId } = req.body;

    const shipment = await Shipment.findById(id);
    if (!shipment) {
      return res.status(404).json({
        success: false,
        error: { message: 'Shipment not found', code: 'NOT_FOUND' }
      });
    }

    const previousState = shipment.toObject();

    // Map Event types depending on status
    let eventType: any = 'IN_TRANSIT';
    if (status === 'Picked Up') eventType = 'PICKED_UP';
    if (status === 'In Transit') eventType = 'IN_TRANSIT';
    if (status === 'Warehouse Holding') eventType = 'CHECK_IN_WAREHOUSE';
    if (status === 'Customs Processing') eventType = 'CUSTOMS_SUBMITTED';
    if (status === 'Customs Cleared') eventType = 'CUSTOMS_CLEARED';
    if (status === 'Delivered') eventType = 'DELIVERED';
    if (status === 'Delayed') eventType = 'DELAY_INCIDENT';

    // Update shipment details
    shipment.status = status;
    if (coordinates) {
      shipment.currentCoordinates = coordinates;
      // Add coordinate to track route in LineString
      shipment.routeGeoJSON.coordinates.push([coordinates.lng, coordinates.lat]);
    }
    if (currentWarehouseId !== undefined) {
      shipment.currentWarehouseId = currentWarehouseId || null;
    }

    if (status === 'Delivered') {
      shipment.actualDelivery = new Date();
    }

    await shipment.save();

    // Create tracking event
    const event = await TrackingEvent.create({
      shipmentId: shipment._id,
      status,
      eventType,
      coordinates: coordinates || shipment.currentCoordinates,
      locationName: locationName || 'In Transit',
      description: description || `Shipment status transit update to ${status}.`,
      triggeredBy: req.user!.id
    });

    // If warehouse checkin/checkout occurred, adjust warehouse capacity
    if (eventType === 'CHECK_IN_WAREHOUSE' && currentWarehouseId) {
      await Warehouse.findByIdAndUpdate(currentWarehouseId, {
        $inc: { 'occupancy.currentPallets': 1 }
      });
      // Save to trigger pre-save hook
      const wh = await Warehouse.findById(currentWarehouseId);
      if (wh) await wh.save();
    } else if (previousState.currentWarehouseId && (status === 'In Transit' || status === 'Delivered')) {
      // Checked out of previous warehouse
      await Warehouse.findByIdAndUpdate(previousState.currentWarehouseId, {
        $inc: { 'occupancy.currentPallets': -1 }
      });
      const wh = await Warehouse.findById(previousState.currentWarehouseId);
      if (wh) await wh.save();
    }

    // Write audit log
    await logAudit({
      userId: req.user!.id,
      username: req.user!.username,
      action: 'UPDATE_SHIPMENT_STATUS',
      entityType: 'Shipment',
      entityId: shipment._id.toString(),
      changes: { before: previousState, after: shipment.toObject() },
      req
    });

    // Socket.IO updates
    socketService.emitBroadcast('shipment:updated', shipment);
    socketService.emitToRoom(`shipment:${shipment._id}`, 'shipment:details_update', { shipment, event });

    // Live Feed broadcast
    let severity: 'INFO' | 'WARNING' | 'CRITICAL' = 'INFO';
    if (status === 'Delayed') severity = 'CRITICAL';
    else if (status === 'Warehouse Holding' || status === 'Customs Processing') severity = 'WARNING';

    socketService.emitBroadcast('event:live_feed', {
      eventType,
      title: `Shipment ${status}`,
      message: `Shipment ${shipment.trackingNumber}: ${description || status}`,
      severity,
      metadata: { shipmentId: shipment._id, trackingNumber: shipment.trackingNumber }
    });

    return res.status(200).json({
      success: true,
      data: shipment
    });
  } catch (error) {
    next(error);
  }
};

export const updateCoordinates = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { lat, lng } = req.body;

    if (lat === undefined || lng === undefined) {
      return res.status(400).json({
        success: false,
        error: { message: 'Latitude and Longitude coordinates are required.', code: 'BAD_REQUEST' }
      });
    }

    const shipment = await Shipment.findById(id);
    if (!shipment) {
      return res.status(404).json({
        success: false,
        error: { message: 'Shipment not found', code: 'NOT_FOUND' }
      });
    }

    shipment.currentCoordinates = { lat, lng };
    shipment.routeGeoJSON.coordinates.push([lng, lat]);
    await shipment.save();

    // Broadcast updated coordinates to maps
    socketService.emitBroadcast('shipment:coordinates_telemetry', {
      shipmentId: shipment._id,
      trackingNumber: shipment.trackingNumber,
      coordinates: { lat, lng }
    });

    return res.status(200).json({
      success: true,
      data: { lat, lng }
    });
  } catch (error) {
    next(error);
  }
};
