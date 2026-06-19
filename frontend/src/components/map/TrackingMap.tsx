import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Shipment, Warehouse } from '../../types';
import { useSocket } from '../../context/SocketContext';

interface TrackingMapProps {
  shipments: Shipment[];
  warehouses?: Warehouse[];
  selectedShipment?: Shipment;
}

export const TrackingMap: React.FC<TrackingMapProps> = ({ shipments, warehouses = [] as Warehouse[], selectedShipment }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: any }>({});
  const polylineRef = useRef<L.Polyline | null>(null);
  const { socket } = useSocket();

  // 1. Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Create Leaflet map
    const map = L.map(mapContainerRef.current, {
      zoomControl: false
    }).setView([30.0, 0.0], 2); // Center of earth projection

    // Apply dark mode tiles (via CARTO DB Dark Matter tiles)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; CARTO DB, &copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    // Zoom buttons repositioned
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    mapRef.current = map;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // 2. Render Warehouses & Shipments
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear existing markers from previous render
    Object.values(markersRef.current).forEach(marker => marker.remove());
    markersRef.current = {};

    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    // A. Render Warehouses
    warehouses.forEach(wh => {
      const { lat, lng } = wh.location.coordinates;
      const marker = L.circleMarker([lat, lng], {
        radius: 7,
        fillColor: '#6366F1', // Indigo
        color: '#ffffff',
        weight: 1.5,
        fillOpacity: 0.9
      }).addTo(map);

      marker.bindTooltip(`
        <div class="bg-brand-card text-brand-text p-1 text-xs border border-brand-border">
          <p class="font-bold">${wh.name}</p>
          <p class="text-brand-muted">Code: ${wh.code}</p>
          <p class="text-brand-muted">Capacity: ${wh.occupancy.currentPallets}/${wh.capacity.maxPallets} Pallets (${wh.occupancy.percentage}%)</p>
        </div>
      `, { permanent: false, direction: 'top' });

      markersRef.current[`wh-${wh._id}`] = marker;
    });

    // B. Render Shipments
    shipments.forEach((shipment: Shipment) => {
      const { lat, lng } = shipment.currentCoordinates;

      // Color coding depending on status
      let color = '#10B981'; // Green
      if (shipment.status === 'Delayed') color = '#EF4444'; // Red
      else if (shipment.status === 'Customs Processing' || shipment.status === 'Warehouse Holding') color = '#F59E0B'; // Yellow
      else if (shipment.status === 'Delivered') color = '#94A3B8'; // Gray

      const marker = L.circleMarker([lat, lng], {
        radius: 6,
        fillColor: color,
        color: '#ffffff',
        weight: 1,
        fillOpacity: 1
      }).addTo(map);

      marker.bindTooltip(`
        <div class="bg-brand-card text-brand-text p-1.5 text-xs border border-brand-border font-mono">
          <p class="font-bold text-white">${shipment.trackingNumber}</p>
          <p class="text-brand-muted">Carrier: ${shipment.carrier.name} (${shipment.carrier.mode})</p>
          <p class="mt-0.5"><span class="px-1 py-0.5 rounded text-[10px] font-sans font-semibold" style="background-color: ${color}20; color: ${color}">${shipment.status}</span></p>
        </div>
      `, { permanent: false, direction: 'top' });

      markersRef.current[shipment._id] = marker;
    });

    // C. Draw Selected Route Polyline
    if (selectedShipment) {
      const { lat, lng } = selectedShipment.currentCoordinates;
      map.setView([lat, lng], 4);

      // Draw the Route LineString
      const points = selectedShipment.routeGeoJSON.coordinates.map((coord: number[]) => [coord[1], coord[0]] as [number, number]);
      if (points.length > 0) {
        const polyline = L.polyline(points, {
          color: '#3B82F6',
          weight: 2.5,
          dashArray: '5, 8',
          opacity: 0.8
        }).addTo(map);

        polylineRef.current = polyline;
      }
    }
  }, [shipments, warehouses, selectedShipment]);

  // 3. Listen to Real-Time Telemetry Socket Events
  useEffect(() => {
    if (!socket) return;

    const handleTelemetry = (data: { shipmentId: string; trackingNumber: string; coordinates: { lat: number; lng: number } }) => {
      const marker = markersRef.current[data.shipmentId];
      if (marker) {
        // Smoothly pan marker
        marker.setLatLng([data.coordinates.lat, data.coordinates.lng]);
        console.log(`Updated coordinates of shipment ${data.trackingNumber} to:`, data.coordinates);
      }
    };

    socket.on('shipment:coordinates_telemetry', handleTelemetry);

    return () => {
      socket.off('shipment:coordinates_telemetry', handleTelemetry);
    };
  }, [socket]);

  return (
    <div className="relative w-full h-full bg-[#0B0F19]">
      <div ref={mapContainerRef} className="w-full h-full" />
      <div className="absolute top-4 left-4 z-[1000] bg-brand-card/90 border border-brand-border p-2.5 rounded font-mono text-[10px] text-brand-muted pointer-events-none">
        <p className="font-bold text-white mb-1.5 uppercase text-xs">Radar Telemetry Layer</p>
        <div className="flex items-center gap-2 mb-1"><span className="w-2.5 h-2.5 rounded-full bg-[#10B981] inline-block"></span> Active / In Transit</div>
        <div className="flex items-center gap-2 mb-1"><span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] inline-block"></span> Transit Delay</div>
        <div className="flex items-center gap-2 mb-1"><span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] inline-block"></span> Port / Customs Hold</div>
        <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#6366F1] inline-block"></span> Operational Hub</div>
      </div>
    </div>
  );
};
