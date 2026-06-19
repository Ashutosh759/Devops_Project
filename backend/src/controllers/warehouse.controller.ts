import { Response, NextFunction } from 'express';
import { Warehouse } from '../models/Warehouse';
import { logAudit } from '../utils/audit';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

export const getWarehouses = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const warehouses = await Warehouse.find().populate('managerId', 'username profile.fullName');
    return res.status(200).json({
      success: true,
      data: warehouses
    });
  } catch (error) {
    next(error);
  }
};

export const getWarehouseById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const warehouse = await Warehouse.findById(id).populate('managerId', 'username profile.fullName');
    if (!warehouse) {
      return res.status(404).json({
        success: false,
        error: { message: 'Warehouse not found', code: 'NOT_FOUND' }
      });
    }
    return res.status(200).json({
      success: true,
      data: warehouse
    });
  } catch (error) {
    next(error);
  }
};

export const createWarehouse = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { name, code, location, capacity, managerId, contactDetails } = req.body;

    if (!name || !code || !location || !capacity) {
      return res.status(400).json({
        success: false,
        error: { message: 'Name, code, location, and capacity are required.', code: 'BAD_REQUEST' }
      });
    }

    const warehouse = await Warehouse.create({
      name,
      code,
      location,
      capacity,
      managerId: managerId || null,
      contactDetails: contactDetails || {}
    });

    await logAudit({
      userId: req.user!.id,
      username: req.user!.username,
      action: 'CREATE_WAREHOUSE',
      entityType: 'Warehouse',
      entityId: warehouse._id.toString(),
      changes: { after: warehouse.toObject() },
      req
    });

    return res.status(201).json({
      success: true,
      data: warehouse
    });
  } catch (error) {
    next(error);
  }
};

export const updateWarehouse = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { name, location, capacity, managerId, contactDetails, occupancyPallets, status } = req.body;

    const warehouse = await Warehouse.findById(id);
    if (!warehouse) {
      return res.status(404).json({
        success: false,
        error: { message: 'Warehouse not found', code: 'NOT_FOUND' }
      });
    }

    const before = warehouse.toObject();

    if (name) warehouse.name = name;
    if (location) warehouse.location = location;
    if (capacity) warehouse.capacity = capacity;
    if (managerId !== undefined) warehouse.managerId = managerId || null;
    if (contactDetails) warehouse.contactDetails = contactDetails;
    if (occupancyPallets !== undefined) warehouse.occupancy.currentPallets = occupancyPallets;
    if (status) warehouse.status = status;

    await warehouse.save();

    await logAudit({
      userId: req.user!.id,
      username: req.user!.username,
      action: 'UPDATE_WAREHOUSE',
      entityType: 'Warehouse',
      entityId: warehouse._id.toString(),
      changes: { before, after: warehouse.toObject() },
      req
    });

    return res.status(200).json({
      success: true,
      data: warehouse
    });
  } catch (error) {
    next(error);
  }
};
