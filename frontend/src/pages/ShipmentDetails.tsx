import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGetShipment, useUpdateShipmentStatus, useGetWarehouses } from '../hooks/useApi';
import { TrackingMap } from '../components/map/TrackingMap';
import { Badge } from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { ArrowLeft, Clock, Map, Navigation, Shield, Edit2, Play } from 'lucide-react';
import { TrackingEvent } from '../types';

export const ShipmentDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { socket } = useSocket();
  const { data: shipmentData, isLoading, refetch } = useGetShipment(id);
  const { data: warehouses } = useGetWarehouses();
  const updateStatusMutation = useUpdateShipmentStatus();

  // Status Form States
  const [newStatus, setNewStatus] = useState('');
  const [locName, setLocName] = useState('');
  const [desc, setDesc] = useState('');
  const [targetWh, setTargetWh] = useState('');

  const shipment = shipmentData?.shipment;
  const events = shipmentData?.events || [];

  // Join shipment specific socket channel
  useEffect(() => {
    if (!socket || !id) return;
    socket.emit('subscribe:shipment', id);

    // Listen to real-time events on this specific shipment
    socket.on('shipment:details_update', () => {
      console.log('Received socket refresh trigger for shipment.');
      refetch();
    });

    return () => {
      socket.emit('unsubscribe:shipment', id);
      socket.off('shipment:details_update');
    };
  }, [socket, id, refetch]);

  if (isLoading) {
    return <div className="bg-brand-card border border-brand-border h-96 animate-pulse p-4 font-mono text-xs">Awaiting cargo details...</div>;
  }

  if (!shipment) {
    return (
      <div className="font-mono text-xs text-brand-red p-4 border border-brand-border bg-brand-card">
        Error: Cargo record not found. <Link to="/shipments" className="underline text-blue-400">Return to Registry</Link>
      </div>
    );
  }

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStatus) return;

    updateStatusMutation.mutate(
      {
        id: shipment._id,
        statusData: {
          status: newStatus,
          locationName: locName,
          description: desc,
          currentWarehouseId: newStatus === 'Warehouse Holding' ? targetWh : undefined
        }
      },
      {
        onSuccess: () => {
          // Reset form
          setNewStatus('');
          setLocName('');
          setDesc('');
        }
      }
    );
  };

  // Telemetry coordinate simulator
  const simulateMovement = async () => {
    // Generate a coordinates transition closer to destination coordinates
    const destLat = shipment.destination.coordinates.lat;
    const destLng = shipment.destination.coordinates.lng;
    const currLat = shipment.currentCoordinates.lat;
    const currLng = shipment.currentCoordinates.lng;

    // Shift 10% towards destination
    const nextLat = currLat + (destLat - currLat) * 0.1;
    const nextLng = currLng + (destLng - currLng) * 0.1;

    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/shipments/${shipment._id}/coordinates`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ lat: nextLat, lng: nextLng })
      });
      // Telemetry coordinate is broadcasted over socket, refetch details to update line path
      refetch();
    } catch (err) {
      console.error('Failed to trigger simulated coordinates transition:', err);
    }
  };

  const isEligibleToUpdate = ['Admin', 'Operations Manager', 'Warehouse Manager'].includes(user?.role || '');

  return (
    <div className="flex flex-col space-y-4 font-mono text-xs">
      {/* Top Controls */}
      <div className="flex items-center justify-between border-b border-brand-border pb-2.5">
        <Link to="/shipments" className="flex items-center gap-1.5 text-brand-muted hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> BACK TO REGISTRY
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-brand-muted uppercase text-[10px]">Tracking Code:</span>
          <span className="font-bold text-white text-sm">{shipment.trackingNumber}</span>
          <Badge status={shipment.status} />
        </div>
      </div>

      {/* Grid: Details Spec / Map View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Specs and Operations Control Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-brand-card border border-brand-border p-3 space-y-3">
            <h2 className="font-bold border-b border-brand-border pb-1.5 uppercase text-white tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-blue-500" />
              Cargo Specifications
            </h2>
            <div className="grid grid-cols-2 gap-2 text-[11px] leading-relaxed">
              <div>
                <p className="text-[9px] text-brand-muted">CARRIER</p>
                <p className="font-semibold text-brand-text">{shipment.carrier.name}</p>
              </div>
              <div>
                <p className="text-[9px] text-brand-muted">TRANSIT MODE</p>
                <p className="font-semibold text-brand-text">{shipment.carrier.mode} ({shipment.carrier.identifier})</p>
              </div>
              <div>
                <p className="text-[9px] text-brand-muted">ORIGIN NODE</p>
                <p className="font-semibold text-brand-text">{shipment.origin.name}</p>
              </div>
              <div>
                <p className="text-[9px] text-brand-muted">DESTINATION NODE</p>
                <p className="font-semibold text-brand-text">{shipment.destination.name}</p>
              </div>
              <div>
                <p className="text-[9px] text-brand-muted">EST. ARRIVAL</p>
                <p className="font-semibold text-brand-text">
                  {shipment.estimatedDelivery ? new Date(shipment.estimatedDelivery).toLocaleString() : 'PENDING'}
                </p>
              </div>
              <div>
                <p className="text-[9px] text-brand-muted">TELEMETRY COORDS</p>
                <p className="font-semibold text-brand-text truncate">
                  {shipment.currentCoordinates.lat.toFixed(4)}°, {shipment.currentCoordinates.lng.toFixed(4)}°
                </p>
              </div>
            </div>

            {/* Render Flexible Metadata fields */}
            {shipment.metadata && Object.keys(shipment.metadata).length > 0 && (
              <div className="border-t border-brand-border pt-2 text-[10px]">
                <p className="text-[9px] text-brand-muted mb-1.5 uppercase font-bold">Telemetry Sensor Metadata</p>
                <div className="bg-brand-bg border border-brand-border p-1.5 space-y-1">
                  {Object.entries(shipment.metadata).map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="uppercase text-brand-muted">{k.replace(/([A-Z])/g, ' $1')}:</span>
                      <span className="text-white font-bold">{v as string}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Operations Controller Form */}
          {isEligibleToUpdate && (
            <div className="bg-brand-card border border-brand-border p-3 space-y-3">
              <div className="flex items-center justify-between border-b border-brand-border pb-1.5">
                <h2 className="font-bold uppercase text-white tracking-wider flex items-center gap-1.5">
                  <Edit2 className="w-3.5 h-3.5 text-brand-yellow" />
                  Operations Console
                </h2>
                {['Admin', 'Operations Manager'].includes(user?.role || '') && (
                  <button
                    onClick={simulateMovement}
                    className="dense-btn-secondary py-0.5 px-2 text-[9px] gap-1 flex items-center bg-blue-600/10 border-blue-500/20 text-blue-400"
                  >
                    <Play className="w-2.5 h-2.5" /> GPS SIM
                  </button>
                )}
              </div>

              <form onSubmit={handleStatusSubmit} className="space-y-3">
                <div>
                  <label className="dense-label">Transit State Transition</label>
                  <select
                    required
                    value={newStatus}
                    onChange={e => setNewStatus(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border p-1 rounded text-white"
                  >
                    <option value="">Select Transit Status</option>
                    <option value="Picked Up">Picked Up</option>
                    <option value="In Transit">In Transit</option>
                    <option value="Warehouse Holding">Warehouse Holding</option>
                    <option value="Customs Processing">Customs Processing</option>
                    <option value="Customs Cleared">Customs Cleared</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Delayed">Delayed</option>
                  </select>
                </div>

                {newStatus === 'Warehouse Holding' && (
                  <div>
                    <label className="dense-label">Warehouse Terminal</label>
                    <select
                      required
                      value={targetWh}
                      onChange={e => setTargetWh(e.target.value)}
                      className="w-full bg-brand-bg border border-brand-border p-1 rounded text-white"
                    >
                      <option value="">Select Warehouse Node</option>
                      {warehouses?.map(w => (
                        <option key={w._id} value={w._id}>{w.code} - {w.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="dense-label">Location Check-in</label>
                  <input
                    type="text"
                    required
                    value={locName}
                    onChange={e => setLocName(e.target.value)}
                    placeholder="e.g. Rotterdam Terminal B"
                    className="w-full bg-brand-bg border border-brand-border p-1 rounded text-white"
                  />
                </div>

                <div>
                  <label className="dense-label">Log Entry Remarks</label>
                  <textarea
                    required
                    value={desc}
                    onChange={e => setDesc(e.target.value)}
                    placeholder="Provide incident details or cargo update remarks."
                    rows={2}
                    className="w-full bg-brand-bg border border-brand-border p-1 rounded text-white resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={updateStatusMutation.isPending}
                  className="w-full dense-btn-primary py-1.5"
                >
                  {updateStatusMutation.isPending ? 'COMMITTING ENTRY...' : 'LOG TELEMETRY EVENT'}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Live focused route map */}
        <div className="lg:col-span-2 flex flex-col h-[320px] lg:h-auto border border-brand-border bg-brand-card">
          <div className="border-b border-brand-border p-2 bg-brand-bg flex items-center gap-1.5">
            <Map className="w-4 h-4 text-blue-500" />
            <span className="font-semibold text-brand-text uppercase tracking-wider">Active Route Telemetry</span>
          </div>
          <div className="flex-1 min-h-0 relative">
            <TrackingMap shipments={[shipment]} selectedShipment={shipment} />
          </div>
        </div>
      </div>

      {/* Github-timeline layout */}
      <div className="bg-brand-card border border-brand-border p-4">
        <h2 className="font-bold border-b border-brand-border pb-1.5 mb-4 uppercase text-white tracking-wider flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-blue-400" />
          Shipment Activity Timeline
        </h2>

        {/* Vertical commit trail */}
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#243049]">
          {events.map((ev: TrackingEvent) => {
            // Colors depending on event status
            let dotColor = 'bg-blue-500';
            if (ev.status === 'Delayed') dotColor = 'bg-brand-red';
            else if (ev.status === 'In Transit') dotColor = 'bg-brand-green';
            else if (ev.status === 'Delivered') dotColor = 'bg-brand-muted';

            return (
              <div key={ev._id} className="relative group text-xs">
                {/* Timeline node dot */}
                <span className={`absolute -left-[20px] top-1 w-2.5 h-2.5 rounded-full border border-brand-bg ${dotColor}`} />
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-brand-muted uppercase whitespace-nowrap">{new Date(ev.timestamp).toLocaleString()}</span>
                  <Badge status={ev.status} />
                  <span className="text-[10px] font-bold text-white uppercase truncate flex items-center gap-1">
                    @ {ev.locationName}
                  </span>
                </div>
                <p className="text-brand-muted text-[11px] mt-1 pr-4 leading-normal">{ev.description}</p>
                <p className="text-[9px] text-brand-muted/75 mt-0.5 uppercase tracking-wide">
                  Logged by: {typeof ev.triggeredBy === 'object' && ev.triggeredBy !== null ? `${(ev.triggeredBy as any).username} (${(ev.triggeredBy as any).role})` : 'System'}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
export default ShipmentDetails;
