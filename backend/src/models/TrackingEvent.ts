import { Schema, model, Document } from 'mongoose';

export interface ITrackingEvent extends Document {
  shipmentId: Schema.Types.ObjectId;
  status: string;
  eventType: 'CREATED' | 'PICKED_UP' | 'IN_TRANSIT' | 'CHECK_IN_WAREHOUSE' | 'CHECK_OUT_WAREHOUSE' | 'CUSTOMS_SUBMITTED' | 'CUSTOMS_HELD' | 'CUSTOMS_CLEARED' | 'DELIVERED' | 'DELAY_INCIDENT' | 'ROUTE_DIVERTED';
  coordinates: {
    lat: number;
    lng: number;
  };
  locationName: string;
  description: string;
  triggeredBy: Schema.Types.ObjectId;
  timestamp: Date;
}

const TrackingEventSchema = new Schema<ITrackingEvent>(
  {
    shipmentId: { type: Schema.Types.ObjectId, ref: 'Shipment', required: true },
    status: { type: String, required: true },
    eventType: {
      type: String,
      enum: [
        'CREATED',
        'PICKED_UP',
        'IN_TRANSIT',
        'CHECK_IN_WAREHOUSE',
        'CHECK_OUT_WAREHOUSE',
        'CUSTOMS_SUBMITTED',
        'CUSTOMS_HELD',
        'CUSTOMS_CLEARED',
        'DELIVERED',
        'DELAY_INCIDENT',
        'ROUTE_DIVERTED'
      ],
      required: true
    },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    locationName: { type: String, required: true },
    description: { type: String, required: true },
    triggeredBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    timestamp: { type: Date, default: Date.now }
  },
  { timestamps: false }
);

TrackingEventSchema.index({ shipmentId: 1, timestamp: -1 });

export const TrackingEvent = model<ITrackingEvent>('TrackingEvent', TrackingEventSchema);
export default TrackingEvent;
