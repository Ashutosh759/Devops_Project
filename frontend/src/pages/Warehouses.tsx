import React from 'react';
import { useGetWarehouses } from '../hooks/useApi';
import { Warehouse, Home, MapPin, Mail, Phone, ShieldCheck } from 'lucide-react';

export const Warehouses: React.FC = () => {
  const { data: warehouses, isLoading, error } = useGetWarehouses();

  if (isLoading) {
    return <div className="bg-brand-card border border-brand-border h-96 animate-pulse p-4 font-mono text-xs">Awaiting warehouse nodes...</div>;
  }

  if (error || !warehouses) {
    return <div className="font-mono text-xs text-brand-red p-4 border border-brand-border bg-brand-card">Error: Cannot load warehouse telemetry.</div>;
  }

  return (
    <div className="flex flex-col space-y-4 font-mono text-xs">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-brand-border pb-3 select-none">
        <div className="flex items-center gap-2">
          <Warehouse className="w-5 h-5 text-blue-500" />
          <h1 className="font-mono text-sm font-extrabold uppercase text-white">Global Warehouse Nodes</h1>
        </div>
        <span className="text-[10px] text-brand-muted uppercase">Inventory telemetry</span>
      </div>

      {/* Grid of Warehouses */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {warehouses.map(wh => {
          // Color coding for occupancy levels
          let progressColor = 'bg-brand-green';
          if (wh.occupancy.percentage >= 85) progressColor = 'bg-brand-red';
          else if (wh.occupancy.percentage >= 65) progressColor = 'bg-brand-yellow';

          return (
            <div key={wh._id} className="bg-brand-card border border-brand-border p-4 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-white text-sm leading-tight uppercase">{wh.name}</h3>
                    <p className="text-[9px] text-brand-muted mt-0.5">CODE ID: {wh.code}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                    wh.status === 'Operational' ? 'bg-brand-green/10 text-brand-green' : 'bg-brand-red/10 text-brand-red'
                  }`}>
                    {wh.status}
                  </span>
                </div>

                <div className="mt-3.5 space-y-1.5 text-brand-muted text-[11px] leading-relaxed">
                  <p className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 shrink-0" /> {wh.location.address}
                  </p>
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 shrink-0" /> {wh.contactDetails.email || 'N/A'}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 shrink-0" /> {wh.contactDetails.phone || 'N/A'}
                  </p>
                </div>
              </div>

              {/* Occupancy Progress */}
              <div className="border-t border-brand-border pt-3.5">
                <div className="flex justify-between items-center text-[10px] text-brand-muted mb-1.5">
                  <span className="uppercase font-bold">Space Occupancy</span>
                  <span className="text-white font-bold">{wh.occupancy.currentPallets} / {wh.capacity.maxPallets} Pallets ({wh.occupancy.percentage}%)</span>
                </div>
                <div className="w-full bg-brand-bg h-2 border border-brand-border rounded overflow-hidden">
                  <div
                    className={`${progressColor} h-full transition-all duration-300`}
                    style={{ width: `${wh.occupancy.percentage}%` }}
                  />
                </div>
                {wh.managerId && (
                  <p className="text-[9px] text-brand-muted mt-2 uppercase">
                    Facility Manager: {typeof wh.managerId === 'object' ? wh.managerId.profile.fullName : wh.managerId}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default Warehouses;
