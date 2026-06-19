import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetShipments, useCreateShipment, useGetWarehouses } from '../hooks/useApi';
import { DataDenseTable } from '../components/common/DataDenseTable';
import { Badge } from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import { Navigation, Plus, Search, Filter, X } from 'lucide-react';
import { Shipment } from '../types';

export const Shipments: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const { data: dataShipments, isLoading } = useGetShipments({ search, status });
  const { data: warehouses } = useGetWarehouses();
  const createMutation = useCreateShipment();

  const shipments = dataShipments?.shipments || [];

  // Form states
  const [shipperName, setShipperName] = useState('');
  const [shipperAddr, setShipperAddr] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientAddr, setRecipientAddr] = useState('');
  const [carrierName, setCarrierName] = useState('Maersk');
  const [carrierMode, setCarrierMode] = useState<'Air' | 'Sea' | 'Rail' | 'Road'>('Sea');
  const [carrierId, setCarrierId] = useState('');
  const [originWarehouse, setOriginWarehouse] = useState('');
  const [destWarehouse, setDestWarehouse] = useState('');

  const isEligibleToCreate = ['Admin', 'Operations Manager'].includes(user?.role || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedOrigin = warehouses?.find(w => w._id === originWarehouse);
    const selectedDest = warehouses?.find(w => w._id === destWarehouse);

    if (!selectedOrigin || !selectedDest) {
      alert('Please select valid origin and destination warehouses.');
      return;
    }

    createMutation.mutate(
      {
        shipper: { name: shipperName, address: shipperAddr },
        recipient: { name: recipientName, address: recipientAddr },
        origin: {
          name: selectedOrigin.name,
          coordinates: selectedOrigin.location.coordinates,
          warehouseId: selectedOrigin._id
        },
        destination: {
          name: selectedDest.name,
          coordinates: selectedDest.location.coordinates,
          warehouseId: selectedDest._id
        },
        carrier: {
          name: carrierName,
          mode: carrierMode,
          identifier: carrierId
        }
      },
      {
        onSuccess: () => {
          setIsOpen(false);
          // Reset form
          setShipperName('');
          setShipperAddr('');
          setRecipientName('');
          setRecipientAddr('');
          setCarrierId('');
        }
      }
    );
  };

  const columns = [
    {
      header: 'Tracking Number',
      accessor: (item: Shipment) => (
        <span className="font-bold text-white hover:underline cursor-pointer" onClick={() => navigate(`/shipments/${item._id}`)}>
          {item.trackingNumber}
        </span>
      )
    },
    {
      header: 'Shipper',
      accessor: (item: Shipment) => <span>{item.shipper.name}</span>
    },
    {
      header: 'Recipient',
      accessor: (item: Shipment) => <span>{item.recipient.name}</span>
    },
    {
      header: 'Carrier Mode',
      accessor: (item: Shipment) => (
        <span className="text-[10px] text-brand-muted">
          {item.carrier.name} ({item.carrier.mode})
        </span>
      )
    },
    {
      header: 'Status',
      accessor: (item: Shipment) => <Badge status={item.status} />
    },
    {
      header: 'Est. Delivery',
      accessor: (item: Shipment) => (
        <span>{item.estimatedDelivery ? new Date(item.estimatedDelivery).toLocaleDateString() : 'N/A'}</span>
      )
    }
  ];

  return (
    <div className="flex flex-col space-y-4">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-brand-border pb-3">
        <div className="flex items-center gap-2">
          <Navigation className="w-5 h-5 text-blue-500" />
          <h1 className="font-mono text-sm font-extrabold uppercase text-white">Global Shipment Registry</h1>
        </div>
        {isEligibleToCreate && (
          <button onClick={() => setIsOpen(true)} className="dense-btn-primary">
            <Plus className="w-4 h-4" /> Declare New Shipment
          </button>
        )}
      </div>

      {/* Query Filters */}
      <div className="bg-brand-card border border-brand-border p-3 grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs">
        <div className="relative">
          <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-brand-muted" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tracking, shipper, recipient..."
            className="w-full bg-brand-bg border border-brand-border pl-8 pr-3 py-1.5 rounded focus:outline-none focus:border-blue-500 text-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-brand-muted shrink-0" />
          <select
            value={status}
            onChange={e => setStatus(e.target.value)}
            className="w-full bg-brand-bg border border-brand-border px-2 py-1.5 rounded focus:outline-none focus:border-blue-500 text-brand-muted"
          >
            <option value="">Filter Status: All</option>
            <option value="Created">Created</option>
            <option value="Picked Up">Picked Up</option>
            <option value="In Transit">In Transit</option>
            <option value="Warehouse Holding">Warehouse Holding</option>
            <option value="Customs Processing">Customs Processing</option>
            <option value="Customs Cleared">Customs Cleared</option>
            <option value="Delivered">Delivered</option>
            <option value="Delayed">Delayed</option>
          </select>
        </div>
      </div>

      {/* Main registry table */}
      <DataDenseTable
        columns={columns}
        data={shipments}
        isLoading={isLoading}
        onRowClick={(item) => navigate(`/shipments/${item._id}`)}
        emptyMessage="No shipments found in control tower registry."
      />

      {/* Creation Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-brand-card border border-brand-border w-full max-w-lg p-5 rounded shadow-2xl font-mono text-xs">
            <div className="flex items-center justify-between border-b border-brand-border pb-2.5 mb-4">
              <span className="font-bold text-white uppercase tracking-wider">Declare Cargo Shipment</span>
              <button onClick={() => setIsOpen(false)} className="text-brand-muted hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {/* Origin/Dest select */}
                <div>
                  <label className="dense-label">Origin Facility Hub</label>
                  <select
                    required
                    value={originWarehouse}
                    onChange={e => setOriginWarehouse(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                  >
                    <option value="">Select Origin</option>
                    {warehouses?.map(w => (
                      <option key={w._id} value={w._id}>{w.code} - {w.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="dense-label">Destination Facility Hub</label>
                  <select
                    required
                    value={destWarehouse}
                    onChange={e => setDestWarehouse(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                  >
                    <option value="">Select Destination</option>
                    {warehouses?.map(w => (
                      <option key={w._id} value={w._id}>{w.code} - {w.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Shipper Details */}
                <div>
                  <label className="dense-label">Shipper Name</label>
                  <input
                    type="text"
                    required
                    value={shipperName}
                    onChange={e => setShipperName(e.target.value)}
                    placeholder="e.g. Apple Logistics"
                    className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                  />
                </div>
                <div>
                  <label className="dense-label">Shipper Address</label>
                  <input
                    type="text"
                    required
                    value={shipperAddr}
                    onChange={e => setShipperAddr(e.target.value)}
                    placeholder="City, Country"
                    className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Recipient Details */}
                <div>
                  <label className="dense-label">Recipient Name</label>
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={e => setRecipientName(e.target.value)}
                    placeholder="e.g. TSMC Factory"
                    className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                  />
                </div>
                <div>
                  <label className="dense-label">Recipient Address</label>
                  <input
                    type="text"
                    required
                    value={recipientAddr}
                    onChange={e => setRecipientAddr(e.target.value)}
                    placeholder="City, Country"
                    className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                  />
                </div>
              </div>

              {/* Carrier details */}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="dense-label">Carrier Name</label>
                  <input
                    type="text"
                    required
                    value={carrierName}
                    onChange={e => setCarrierName(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                  />
                </div>
                <div>
                  <label className="dense-label">Transit Mode</label>
                  <select
                    value={carrierMode}
                    onChange={e => setCarrierMode(e.target.value as any)}
                    className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                  >
                    <option value="Air">Air</option>
                    <option value="Sea">Sea</option>
                    <option value="Rail">Rail</option>
                    <option value="Road">Road</option>
                  </select>
                </div>
                <div>
                  <label className="dense-label">Carrier ID</label>
                  <input
                    type="text"
                    required
                    value={carrierId}
                    onChange={e => setCarrierId(e.target.value)}
                    placeholder="e.g. MAERSK-MC-101"
                    className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-brand-border">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="dense-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="dense-btn-primary"
                >
                  {createMutation.isPending ? 'CREATING...' : 'CONFIRM DECLARATION'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Shipments;
