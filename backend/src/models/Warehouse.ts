import { Schema, model, Document } from 'mongoose';

export interface IWarehouse extends Document {
  name: string;
  code: string;
  location: {
    address: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  capacity: {
    totalVolumeCBM: number;
    maxPallets: number;
  };
  occupancy: {
    currentPallets: number;
    percentage: number;
  };
  managerId?: Schema.Types.ObjectId;
  contactDetails: {
    phone?: string;
    email?: string;
  };
  status: 'Operational' | 'Maintenance' | 'Inactive';
  createdAt: Date;
  updatedAt: Date;
}

const WarehouseSchema = new Schema<IWarehouse>(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    location: {
      address: { type: String, required: true },
      coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
      }
    },
    capacity: {
      totalVolumeCBM: { type: Number, required: true },
      maxPallets: { type: Number, required: true }
    },
    occupancy: {
      currentPallets: { type: Number, default: 0 },
      percentage: { type: Number, default: 0 }
    },
    managerId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    contactDetails: {
      phone: String,
      email: String
    },
    status: {
      type: String,
      enum: ['Operational', 'Maintenance', 'Inactive'],
      default: 'Operational'
    }
  },
  { timestamps: true }
);

// Auto-calculate occupancy percentage before save
WarehouseSchema.pre<IWarehouse>('save', function (next) {
  if (this.capacity && this.capacity.maxPallets > 0) {
    this.occupancy.percentage = Math.round((this.occupancy.currentPallets / this.capacity.maxPallets) * 100);
  }
  next();
});

export const Warehouse = model<IWarehouse>('Warehouse', WarehouseSchema);
export default Warehouse;
