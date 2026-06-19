import { Schema, model, Document } from 'mongoose';

export interface INotification extends Document {
  recipientUserId?: Schema.Types.ObjectId;
  recipientRole?: 'Admin' | 'Operations Manager' | 'Warehouse Manager' | 'Customs Officer' | 'Customer';
  title: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  isRead: boolean;
  metadata?: {
    shipmentId?: Schema.Types.ObjectId;
    trackingNumber?: string;
  };
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>({
  recipientUserId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  recipientRole: {
    type: String,
    enum: ['Admin', 'Operations Manager', 'Warehouse Manager', 'Customs Officer', 'Customer'],
    default: null
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  severity: {
    type: String,
    enum: ['INFO', 'WARNING', 'CRITICAL'],
    default: 'INFO'
  },
  isRead: { type: Boolean, default: false },
  metadata: {
    shipmentId: { type: Schema.Types.ObjectId, ref: 'Shipment', default: null },
    trackingNumber: String
  },
  createdAt: { type: Date, default: Date.now }
});

NotificationSchema.index({ recipientUserId: 1, isRead: 1 });
NotificationSchema.index({ recipientRole: 1, isRead: 1 });

export const Notification = model<INotification>('Notification', NotificationSchema);
export default Notification;
