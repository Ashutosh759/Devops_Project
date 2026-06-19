export interface User {
  _id: string;
  username: string;
  email: string;
  role: 'Admin' | 'Operations Manager' | 'Warehouse Manager' | 'Customs Officer' | 'Customer';
  profile: {
    fullName: string;
    phoneNumber?: string;
    assignedWarehouseId?: string;
    assignedPort?: string;
  };
  status: 'Active' | 'Suspended';
  createdAt: string;
  updatedAt: string;
}

export interface Warehouse {
  _id: string;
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
  managerId?: string | { _id: string; username: string; profile: { fullName: string } };
  contactDetails: {
    phone?: string;
    email?: string;
  };
  status: 'Operational' | 'Maintenance' | 'Inactive';
  createdAt: string;
  updatedAt: string;
}

export interface Shipment {
  _id: string;
  trackingNumber: string;
  shipper: { name: string; address: string };
  recipient: { name: string; address: string };
  origin: {
    name: string;
    coordinates: { lat: number; lng: number };
    warehouseId?: string | Warehouse;
  };
  destination: {
    name: string;
    coordinates: { lat: number; lng: number };
    warehouseId?: string | Warehouse;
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
  estimatedDelivery?: string;
  actualDelivery?: string;
  carrier: {
    name: string;
    mode: 'Air' | 'Sea' | 'Rail' | 'Road';
    identifier: string;
  };
  currentWarehouseId?: string | Warehouse;
  currentCustomsRecordId?: string | CustomsRecord;
  metadata: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingEvent {
  _id: string;
  shipmentId: string;
  status: string;
  eventType: 'CREATED' | 'PICKED_UP' | 'IN_TRANSIT' | 'CHECK_IN_WAREHOUSE' | 'CHECK_OUT_WAREHOUSE' | 'CUSTOMS_SUBMITTED' | 'CUSTOMS_HELD' | 'CUSTOMS_CLEARED' | 'DELIVERED' | 'DELAY_INCIDENT' | 'ROUTE_DIVERTED';
  coordinates: {
    lat: number;
    lng: number;
  };
  locationName: string;
  description: string;
  triggeredBy: string | { _id: string; username: string; role: string };
  timestamp: string;
}

export interface CustomsRecord {
  _id: string;
  shipmentId: string | { _id: string; trackingNumber: string; status: string; shipper: any; recipient: any };
  status: 'Pending' | 'Under Review' | 'Cleared' | 'Rejected' | 'Detained';
  entryPort: string;
  declarationValue: {
    amount: number;
    currency: string;
  };
  hsCodes: string[];
  customsOfficerId?: string | { _id: string; username: string; profile: { fullName: string } };
  documents: Array<{
    name: string;
    url: string;
    uploadedAt: string;
  }>;
  notes: Array<{
    officerId: string | { _id: string; username: string; profile: { fullName: string } };
    text: string;
    timestamp: string;
  }>;
  processedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  recipientUserId?: string;
  recipientRole?: string;
  title: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  isRead: boolean;
  metadata?: {
    shipmentId?: string;
    trackingNumber?: string;
  };
  createdAt: string;
}

export interface AuditLog {
  _id: string;
  userId: string;
  username: string;
  action: string;
  entityType: 'User' | 'Shipment' | 'Warehouse' | 'CustomsRecord';
  entityId: string;
  changes?: {
    before?: Record<string, any>;
    after?: Record<string, any>;
  };
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
}

export interface LiveFeedEvent {
  eventType: string;
  title: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  metadata?: {
    shipmentId: string;
    trackingNumber: string;
  };
  timestamp?: string;
}
