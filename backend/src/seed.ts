import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { User } from './models/User';
import { Warehouse } from './models/Warehouse';
import { Shipment } from './models/Shipment';
import { CustomsRecord } from './models/CustomsRecord';
import { TrackingEvent } from './models/TrackingEvent';
import { AuditLog } from './models/AuditLog';
import { Notification } from './models/Notification';
import { config } from './config/environment';

const seedData = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(config.mongoUri);
    console.log('Database connected.');

    // Drop database to clear old indexes
    console.log('Dropping existing database schemas and indexes...');
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
    console.log('Database dropped.');

    // 1. Seed Warehouses
    console.log('Seeding Warehouses...');
    const whRotterdam = await Warehouse.create({
      name: 'Rotterdam Cargo Hub',
      code: 'RTM-01',
      location: {
        address: 'Albert Plesmanweg 35, 3088 GB Rotterdam, Netherlands',
        coordinates: { lat: 51.8893, lng: 4.4172 }
      },
      capacity: { totalVolumeCBM: 50000, maxPallets: 10000 },
      occupancy: { currentPallets: 4200 },
      contactDetails: { phone: '+31 10 400 2200', email: 'rotterdam@controltower.com' },
      status: 'Operational'
    });

    const whShanghai = await Warehouse.create({
      name: 'Shanghai Pudong Cargo Gateway',
      code: 'PVG-02',
      location: {
        address: '300 West Subei Road, Pudong, Shanghai, China',
        coordinates: { lat: 31.1443, lng: 121.8083 }
      },
      capacity: { totalVolumeCBM: 80000, maxPallets: 15000 },
      occupancy: { currentPallets: 9800 },
      contactDetails: { phone: '+86 21 6834 5678', email: 'shanghai@controltower.com' },
      status: 'Operational'
    });

    const whJFK = await Warehouse.create({
      name: 'JFK Air Cargo Depot',
      code: 'JFK-03',
      location: {
        address: 'Cargo Area, Building 23, JFK Airport, NY 11430, USA',
        coordinates: { lat: 40.6398, lng: -73.7789 }
      },
      capacity: { totalVolumeCBM: 35000, maxPallets: 8000 },
      occupancy: { currentPallets: 1200 },
      contactDetails: { phone: '+1 718 244 4444', email: 'jfk@controltower.com' },
      status: 'Operational'
    });

    console.log('Warehouses seeded successfully.');

    // 2. Seed Users
    console.log('Seeding Users...');
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Password123', salt);

    const admin = await User.create({
      username: 'admin',
      email: 'admin@control.com',
      passwordHash,
      role: 'Admin',
      profile: { fullName: 'Global System Administrator' },
      status: 'Active'
    });

    const opsManager = await User.create({
      username: 'ops_manager',
      email: 'manager@control.com',
      passwordHash,
      role: 'Operations Manager',
      profile: { fullName: 'Sarah Jenkins', phoneNumber: '+1 555 901 0022' },
      status: 'Active'
    });

    const warehouseManager = await User.create({
      username: 'warehouse_mgr',
      email: 'warehouse@control.com',
      passwordHash,
      role: 'Warehouse Manager',
      profile: {
        fullName: 'Hans De Vries',
        assignedWarehouseId: whRotterdam._id
      },
      status: 'Active'
    });

    const customsOfficer = await User.create({
      username: 'customs_officer',
      email: 'customs@control.com',
      passwordHash,
      role: 'Customs Officer',
      profile: {
        fullName: 'Officer Marcus Vance',
        assignedPort: 'Rotterdam Port'
      },
      status: 'Active'
    });

    const customer = await User.create({
      username: 'customer_corp',
      email: 'customer@control.com',
      passwordHash,
      role: 'Customer',
      profile: { fullName: 'Acme Global Manufacturing' },
      status: 'Active'
    });

    // Update warehouse manager id reference
    whRotterdam.managerId = warehouseManager._id as any;
    await whRotterdam.save();

    console.log('Users seeded successfully.');

    // 3. Seed Shipments & Customs Records & Tracking Events
    console.log('Seeding Shipments, Tracking events & Customs...');

    // Shipment 1: In Transit (Rotterdam to JFK Airport)
    const shipment1 = await Shipment.create({
      trackingNumber: 'SC-401920-GL',
      shipper: { name: 'ASML Lithography Systems', address: 'De Run 6501, Veldhoven, NL' },
      recipient: { name: 'TSMC Arizona Corp', address: 'Phoenix, AZ, USA' },
      origin: { name: whRotterdam.name, coordinates: whRotterdam.location.coordinates, warehouseId: whRotterdam._id },
      destination: { name: whJFK.name, coordinates: whJFK.location.coordinates, warehouseId: whJFK._id },
      status: 'In Transit',
      currentCoordinates: { lat: 45.0, lng: -35.0 }, // Mid-Atlantic
      routeGeoJSON: {
        type: 'LineString',
        coordinates: [
          [4.4172, 51.8893],  // Rotterdam
          [-10.0, 48.0],
          [-35.0, 45.0]       // Current
        ]
      },
      estimatedDelivery: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3), // +3 days
      carrier: { name: 'Maersk Shipping Line', mode: 'Sea', identifier: 'MAERSK-MC-101' },
      metadata: { temperatureCelsius: '18.5', humidity: '45%', priority: 'CRITICAL' }
    });

    // Events for Shipment 1
    await TrackingEvent.create([
      {
        shipmentId: shipment1._id,
        status: 'Created',
        eventType: 'CREATED',
        coordinates: whRotterdam.location.coordinates,
        locationName: whRotterdam.name,
        description: 'Shipment created and scheduled for transport.',
        triggeredBy: opsManager._id
      },
      {
        shipmentId: shipment1._id,
        status: 'Picked Up',
        eventType: 'PICKED_UP',
        coordinates: whRotterdam.location.coordinates,
        locationName: whRotterdam.name,
        description: 'ASML Cargo loaded onto container carrier MAERSK-MC-101.',
        triggeredBy: warehouseManager._id
      },
      {
        shipmentId: shipment1._id,
        status: 'In Transit',
        eventType: 'IN_TRANSIT',
        coordinates: { lat: 48.0, lng: -10.0 },
        locationName: 'North Sea Exit Channel',
        description: 'Carrier departed port. Journey on schedule.',
        triggeredBy: opsManager._id
      }
    ]);

    // Shipment 2: Customs Held (Shanghai to Rotterdam)
    const shipment2 = await Shipment.create({
      trackingNumber: 'SC-882019-GL',
      shipper: { name: 'Xiaomi Electronics Corp', address: 'Xiaomi Tech Park, Beijing, CN' },
      recipient: { name: 'Xiaomi Europe Logistics', address: 'Dusseldorf, Germany' },
      origin: { name: whShanghai.name, coordinates: whShanghai.location.coordinates, warehouseId: whShanghai._id },
      destination: { name: whRotterdam.name, coordinates: whRotterdam.location.coordinates, warehouseId: whRotterdam._id },
      status: 'Customs Processing',
      currentCoordinates: whRotterdam.location.coordinates, // Arrived at Rotterdam Port
      routeGeoJSON: {
        type: 'LineString',
        coordinates: [
          [121.8083, 31.1443], // Shanghai
          [115.0, 10.0],       // South China Sea
          [80.0, 6.0],         // Indian Ocean
          [43.0, 12.0],        // Red Sea
          [14.0, 35.0],        // Mediterranean
          [4.4172, 51.8893]    // Rotterdam Port
        ]
      },
      estimatedDelivery: new Date(Date.now() + 1000 * 60 * 60 * 24 * 1),
      carrier: { name: 'CMA CGM Ocean Freight', mode: 'Sea', identifier: 'CMA-CGM-902' },
      metadata: { temperatureCelsius: '22.0', humidity: '52%', containerId: 'CON-990812' }
    });

    // Create Customs Record for Shipment 2
    const customsRecord2 = await CustomsRecord.create({
      shipmentId: shipment2._id,
      status: 'Pending',
      entryPort: 'Rotterdam Port',
      declarationValue: { amount: 890000, currency: 'EUR' },
      hsCodes: ['8517.13.00', '8517.62.00'], // Smartphones / networking components
      documents: [
        { name: 'Commercial Invoice.pdf', url: '/documents/invoice-882019.pdf', uploadedAt: new Date() },
        { name: 'Bill of Lading.pdf', url: '/documents/lading-882019.pdf', uploadedAt: new Date() }
      ],
      notes: [
        {
          officerId: customsOfficer._id as any,
          text: 'Cargo documentation submitted. Invoices match values declaration.',
          timestamp: new Date()
        }
      ]
    });

    shipment2.currentCustomsRecordId = customsRecord2._id as any;
    await shipment2.save();

    // Events for Shipment 2
    await TrackingEvent.create([
      {
        shipmentId: shipment2._id,
        status: 'Created',
        eventType: 'CREATED',
        coordinates: whShanghai.location.coordinates,
        locationName: whShanghai.name,
        description: 'Shipment created in Shanghai Pudong Cargo Gateway.',
        triggeredBy: opsManager._id
      },
      {
        shipmentId: shipment2._id,
        status: 'Picked Up',
        eventType: 'PICKED_UP',
        coordinates: whShanghai.location.coordinates,
        locationName: whShanghai.name,
        description: 'Electronics containers loaded onto carrier CMA-CGM-902.',
        triggeredBy: opsManager._id
      },
      {
        shipmentId: shipment2._id,
        status: 'In Transit',
        eventType: 'IN_TRANSIT',
        coordinates: { lat: 14.0, lng: 35.0 },
        locationName: 'Mediterranean Sea Trans Route',
        description: 'Shipment in deep ocean transit.',
        triggeredBy: opsManager._id
      },
      {
        shipmentId: shipment2._id,
        status: 'Customs Processing',
        eventType: 'CUSTOMS_SUBMITTED',
        coordinates: whRotterdam.location.coordinates,
        locationName: 'Rotterdam Port',
        description: 'Declaration forms submitted to customs control tower. Pending examination.',
        triggeredBy: customsOfficer._id
      }
    ]);

    // Shipment 3: Delivered (Shanghai to JFK Air Cargo)
    const shipment3 = await Shipment.create({
      trackingNumber: 'SC-102948-GL',
      shipper: { name: 'Foxconn Electronics', address: 'Shenzhen, China' },
      recipient: { name: 'Apple Inc Retail Logistics', address: 'Elk Grove, CA, USA' },
      origin: { name: whShanghai.name, coordinates: whShanghai.location.coordinates, warehouseId: whShanghai._id },
      destination: { name: whJFK.name, coordinates: whJFK.location.coordinates, warehouseId: whJFK._id },
      status: 'Delivered',
      currentCoordinates: whJFK.location.coordinates,
      routeGeoJSON: {
        type: 'LineString',
        coordinates: [
          [121.8083, 31.1443], // Shanghai
          [-140.0, 45.0],      // Pacific Crossing
          [-120.0, 38.0],
          [-95.0, 39.0],       // Central US
          [-73.7789, 40.6398]  // JFK
        ]
      },
      estimatedDelivery: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
      actualDelivery: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
      carrier: { name: 'Atlas Air Cargo', mode: 'Air', identifier: 'ATLAS-747F' },
      metadata: { temperatureCelsius: '20.0', priority: 'EXPRESS' }
    });

    // Events for Shipment 3
    await TrackingEvent.create([
      {
        shipmentId: shipment3._id,
        status: 'Created',
        eventType: 'CREATED',
        coordinates: whShanghai.location.coordinates,
        locationName: whShanghai.name,
        description: 'Air cargo route registered.',
        triggeredBy: opsManager._id
      },
      {
        shipmentId: shipment3._id,
        status: 'In Transit',
        eventType: 'IN_TRANSIT',
        coordinates: { lat: 45.0, lng: -140.0 },
        locationName: 'Pacific Flight Route Path',
        description: 'Flight ATLAS-747F in air transit.',
        triggeredBy: opsManager._id
      },
      {
        shipmentId: shipment3._id,
        status: 'Delivered',
        eventType: 'DELIVERED',
        coordinates: whJFK.location.coordinates,
        locationName: whJFK.name,
        description: 'Shipment unloaded at JFK cargo warehouse. Client signed delivery receipt.',
        triggeredBy: admin._id
      }
    ]);

    // Shipment 4: Delayed (Shanghai to JFK Air Cargo)
    const shipment4 = await Shipment.create({
      trackingNumber: 'SC-334419-GL',
      shipper: { name: 'BYD Battery Technologies', address: 'Shenzhen, CN' },
      recipient: { name: 'Tesla Gigafactory Texas', address: 'Austin, TX, USA' },
      origin: { name: whShanghai.name, coordinates: whShanghai.location.coordinates, warehouseId: whShanghai._id },
      destination: { name: whJFK.name, coordinates: whJFK.location.coordinates, warehouseId: whJFK._id },
      status: 'Delayed',
      currentCoordinates: { lat: 31.1443, lng: 121.8083 }, // Shanghai
      routeGeoJSON: {
        type: 'LineString',
        coordinates: [
          [121.8083, 31.1443] // Shanghai
        ]
      },
      estimatedDelivery: new Date(Date.now() + 1000 * 60 * 60 * 24 * 8),
      carrier: { name: 'Cathay Pacific Cargo', mode: 'Air', identifier: 'CATHAY-882' },
      metadata: { temperatureCelsius: '15.0', lithiumBatteryDeclaration: 'APPROVED' }
    });

    await TrackingEvent.create([
      {
        shipmentId: shipment4._id,
        status: 'Created',
        eventType: 'CREATED',
        coordinates: whShanghai.location.coordinates,
        locationName: whShanghai.name,
        description: 'Lithium ion cargo declared.',
        triggeredBy: opsManager._id
      },
      {
        shipmentId: shipment4._id,
        status: 'Delayed',
        eventType: 'DELAY_INCIDENT',
        coordinates: whShanghai.location.coordinates,
        locationName: whShanghai.name,
        description: 'Flight scheduling cancel due to Typhoon warning in Pudong Airport area. Shipment delayed 48 hours.',
        triggeredBy: opsManager._id
      }
    ]);

    console.log('Shipments, customs, and tracking events seeded successfully.');

    // 4. Seed Audit Logs
    console.log('Seeding Audit Logs...');
    await AuditLog.create([
      {
        userId: admin._id,
        username: admin.username,
        action: 'SYSTEM_BOOTSTRAP',
        entityType: 'User',
        entityId: admin._id,
        changes: { after: { admin: 'created' } },
        ipAddress: '127.0.0.1',
        userAgent: 'Seeding Script Runner'
      },
      {
        userId: opsManager._id,
        username: opsManager.username,
        action: 'CREATE_SHIPMENT',
        entityType: 'Shipment',
        entityId: shipment1._id,
        changes: { after: { trackingNumber: shipment1.trackingNumber } },
        ipAddress: '127.0.0.1',
        userAgent: 'Seeding Script Runner'
      }
    ]);
    console.log('Audit logs seeded.');

    // 5. Seed Notifications
    console.log('Seeding Notifications...');
    await Notification.create([
      {
        recipientRole: 'Operations Manager',
        title: 'Weather Warning: Shanghai Airport Delayed',
        message: 'Typhoon warnings in East China Sea may affect flight routes from Shanghai Pudong (PVG).',
        severity: 'WARNING',
        metadata: { shipmentId: shipment4._id, trackingNumber: shipment4.trackingNumber }
      },
      {
        recipientUserId: warehouseManager._id,
        title: 'New Shipment Pending Pick Up',
        message: 'Shipment SC-401920-GL requires Hans De Vries clearance check-in.',
        severity: 'INFO',
        metadata: { shipmentId: shipment1._id, trackingNumber: shipment1.trackingNumber }
      }
    ]);
    console.log('Notifications seeded.');

    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Seeding database failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Database disconnected.');
  }
};

seedData();
