import { Schema, model, Document } from 'mongoose';

export interface IShipment extends Document {
  trackingNumber: string;
  shipper: { name: string; address: string };
  recipient: { name: string; address: string };
  origin: {
    name: string;
    coordinates: { lat: number; lng: number };
    warehouseId?: Schema.Types.ObjectId;
  };
  destination: {
    name: string;
    coordinates: { lat: number; lng: number };
    warehouseId?: Schema.Types.ObjectId;
  };
  status: 'Created' | 'Picked Up' | 'In Transit' | 'Warehouse Holding' | 'Customs Processing' | 'Customs Cleared' | 'Delivered' | 'Delayed';
  currentCoordinates: {
    lat: number;
    lng: number;
  };
  routeGeoJSON: {
    type: string;
    coordinates: number[][]; // [lng, lat] format
  };
  estimatedDelivery?: Date;
  actualDelivery?: Date;
  carrier: {
    name: string;
    mode: 'Air' | 'Sea' | 'Rail' | 'Road';
    identifier: string;
  };
  currentWarehouseId?: Schema.Types.ObjectId;
  currentCustomsRecordId?: Schema.Types.ObjectId;
  metadata: Map<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

const ShipmentSchema = new Schema<IShipment>(
  {
    trackingNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    shipper: {
      name: { type: String, required: true },
      address: { type: String, required: true }
    },
    recipient: {
      name: { type: String, required: true },
      address: { type: String, required: true }
    },
    origin: {
      name: { type: String, required: true },
      coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
      },
      warehouseId: { type: Schema.Types.ObjectId, ref: 'Warehouse', default: null }
    },
    destination: {
      name: { type: String, required: true },
      coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
      },
      warehouseId: { type: Schema.Types.ObjectId, ref: 'Warehouse', default: null }
    },
    status: {
      type: String,
      enum: ['Created', 'Picked Up', 'In Transit', 'Warehouse Holding', 'Customs Processing', 'Customs Cleared', 'Delivered', 'Delayed'],
      default: 'Created'
    },
    currentCoordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    routeGeoJSON: {
      type: { type: String, default: 'LineString' },
      coordinates: { type: [[Number]], default: [] }
    },
    estimatedDelivery: Date,
    actualDelivery: Date,
    carrier: {
      name: { type: String, required: true },
      mode: { type: String, enum: ['Air', 'Sea', 'Rail', 'Road'], required: true },
      identifier: { type: String, required: true }
    },
    currentWarehouseId: { type: Schema.Types.ObjectId, ref: 'Warehouse', default: null },
    currentCustomsRecordId: { type: Schema.Types.ObjectId, ref: 'CustomsRecord', default: null },
    metadata: { type: Map, of: String, default: {} }
  },
  { timestamps: true }
);

// Add index on coordinates
ShipmentSchema.index({ status: 1 });

export const Shipment = model<IShipment>('Shipment', ShipmentSchema);
export default Shipment;
