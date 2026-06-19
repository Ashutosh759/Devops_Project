import { Schema, model, Document } from 'mongoose';

export interface ICustomsRecord extends Document {
  shipmentId: Schema.Types.ObjectId;
  status: 'Pending' | 'Under Review' | 'Cleared' | 'Rejected' | 'Detained';
  entryPort: string;
  declarationValue: {
    amount: number;
    currency: string;
  };
  hsCodes: string[];
  customsOfficerId?: Schema.Types.ObjectId;
  documents: Array<{
    name: string;
    url: string;
    uploadedAt: Date;
  }>;
  notes: Array<{
    officerId: Schema.Types.ObjectId;
    text: string;
    timestamp: Date;
  }>;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CustomsRecordSchema = new Schema<ICustomsRecord>(
  {
    shipmentId: { type: Schema.Types.ObjectId, ref: 'Shipment', required: true, unique: true },
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Cleared', 'Rejected', 'Detained'],
      default: 'Pending'
    },
    entryPort: { type: String, required: true },
    declarationValue: {
      amount: { type: Number, required: true },
      currency: { type: String, required: true, default: 'USD' }
    },
    hsCodes: { type: [String], default: [] },
    customsOfficerId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    documents: [
      {
        name: { type: String, required: true },
        url: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now }
      }
    ],
    notes: [
      {
        officerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        text: { type: String, required: true },
        timestamp: { type: Date, default: Date.now }
      }
    ],
    processedAt: Date
  },
  { timestamps: true }
);

CustomsRecordSchema.index({ shipmentId: 1 });
CustomsRecordSchema.index({ status: 1 });

export const CustomsRecord = model<ICustomsRecord>('CustomsRecord', CustomsRecordSchema);
export default CustomsRecord;
