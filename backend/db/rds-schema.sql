-- Global Supply Chain Visibility Network
-- PostgreSQL Schema definitions for AWS RDS compatibility

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'Active',
    profile_full_name VARCHAR(255),
    profile_phone_number VARCHAR(50),
    profile_assigned_warehouse_id VARCHAR(50),
    profile_assigned_port VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Warehouses Table
CREATE TABLE IF NOT EXISTS warehouses (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    address TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    total_volume_cbm INTEGER NOT NULL,
    max_pallets INTEGER NOT NULL,
    current_pallets INTEGER DEFAULT 0,
    contact_phone VARCHAR(50),
    contact_email VARCHAR(150),
    manager_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'Operational',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Shipments Table
CREATE TABLE IF NOT EXISTS shipments (
    id VARCHAR(50) PRIMARY KEY,
    tracking_number VARCHAR(100) UNIQUE NOT NULL,
    shipper_name VARCHAR(255) NOT NULL,
    shipper_address TEXT NOT NULL,
    recipient_name VARCHAR(255) NOT NULL,
    recipient_address TEXT NOT NULL,
    origin_name VARCHAR(255) NOT NULL,
    origin_latitude DOUBLE PRECISION NOT NULL,
    origin_longitude DOUBLE PRECISION NOT NULL,
    origin_warehouse_id VARCHAR(50) REFERENCES warehouses(id) ON DELETE SET NULL,
    destination_name VARCHAR(255) NOT NULL,
    destination_latitude DOUBLE PRECISION NOT NULL,
    destination_longitude DOUBLE PRECISION NOT NULL,
    destination_warehouse_id VARCHAR(50) REFERENCES warehouses(id) ON DELETE SET NULL,
    status VARCHAR(50) NOT NULL,
    current_latitude DOUBLE PRECISION,
    current_longitude DOUBLE PRECISION,
    route_geojson JSONB,
    estimated_delivery TIMESTAMP WITH TIME ZONE,
    actual_delivery TIMESTAMP WITH TIME ZONE,
    carrier_name VARCHAR(100),
    carrier_mode VARCHAR(50),
    carrier_identifier VARCHAR(100),
    current_warehouse_id VARCHAR(50) REFERENCES warehouses(id) ON DELETE SET NULL,
    current_customs_record_id VARCHAR(50),
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tracking Events Table
CREATE TABLE IF NOT EXISTS tracking_events (
    id SERIAL PRIMARY KEY,
    shipment_id VARCHAR(50) NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    location_name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    triggered_by VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Customs Records Table
CREATE TABLE IF NOT EXISTS customs_records (
    id VARCHAR(50) PRIMARY KEY,
    shipment_id VARCHAR(50) UNIQUE NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL,
    entry_port VARCHAR(255) NOT NULL,
    declaration_amount NUMERIC(12, 2) NOT NULL,
    declaration_currency VARCHAR(10) DEFAULT 'USD',
    hs_codes VARCHAR(50)[] NOT NULL,
    customs_officer_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    documents JSONB, -- JSON array of [{name, url, uploadedAt}]
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    username VARCHAR(100) NOT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(50) NOT NULL,
    changes JSONB,
    ip_address VARCHAR(50) NOT NULL,
    user_agent VARCHAR(255) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    recipient_user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
    recipient_role VARCHAR(50),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    severity VARCHAR(50) DEFAULT 'INFO',
    read BOOLEAN DEFAULT FALSE,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
