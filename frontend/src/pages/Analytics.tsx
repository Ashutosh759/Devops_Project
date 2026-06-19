import React from 'react';
import { VolumeChart } from '../components/charts/VolumeChart';
import { Activity, Landmark, Package, Truck } from 'lucide-react';

export const Analytics: React.FC = () => {
  return (
    <div className="flex flex-col space-y-4 font-mono text-xs">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-brand-border pb-3 select-none">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-500" />
          <h1 className="font-mono text-sm font-extrabold uppercase text-white">Operational Analytics Tower</h1>
        </div>
        <span className="text-[10px] text-brand-muted uppercase">Deep Report TIMELINES</span>
      </div>

      {/* Primary Analytics Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Core Throughput */}
        <div className="lg:col-span-2 bg-brand-card border border-brand-border p-4 flex flex-col justify-between">
          <h3 className="font-bold border-b border-brand-border pb-1.5 mb-3 uppercase text-white tracking-wider">
            Network Cargo Volume Throughput (CBM)
          </h3>
          <div className="h-64">
            <VolumeChart />
          </div>
        </div>

        {/* Carrier Distribution */}
        <div className="lg:col-span-1 bg-brand-card border border-brand-border p-4 flex flex-col justify-between">
          <h3 className="font-bold border-b border-brand-border pb-1.5 mb-3 uppercase text-white tracking-wider">
            Transit Mode Allocation
          </h3>
          <div className="space-y-4 pt-4 text-[11px] leading-relaxed">
            <div>
              <div className="flex justify-between text-brand-muted mb-1">
                <span className="flex items-center gap-1.5 font-semibold"><Landmark className="w-3.5 h-3.5" /> SEA FREIGHT</span>
                <span className="font-bold text-white">46%</span>
              </div>
              <div className="w-full bg-brand-bg h-2 border border-brand-border rounded overflow-hidden">
                <div className="bg-blue-500 h-full" style={{ width: '46%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-brand-muted mb-1">
                <span className="flex items-center gap-1.5 font-semibold"><Package className="w-3.5 h-3.5" /> AIR FREIGHT</span>
                <span className="font-bold text-white">34%</span>
              </div>
              <div className="w-full bg-brand-bg h-2 border border-brand-border rounded overflow-hidden">
                <div className="bg-brand-green h-full" style={{ width: '34%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-brand-muted mb-1">
                <span className="flex items-center gap-1.5 font-semibold"><Truck className="w-3.5 h-3.5" /> ROAD / RAIL</span>
                <span className="font-bold text-white">20%</span>
              </div>
              <div className="w-full bg-brand-bg h-2 border border-brand-border rounded overflow-hidden">
                <div className="bg-brand-yellow h-full" style={{ width: '20%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Analytics;
