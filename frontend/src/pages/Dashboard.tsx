import React from 'react';
import { useGetKPIs, useGetShipments, useGetWarehouses } from '../hooks/useApi';
import { GlobalKPIs } from '../components/control-tower/GlobalKPIs';
import { LiveEventStream } from '../components/control-tower/LiveEventStream';
import { InfraHealthCard } from '../components/control-tower/InfraHealthCard';
import { TrackingMap } from '../components/map/TrackingMap';
import { VolumeChart } from '../components/charts/VolumeChart';
import { Activity, ShieldCheck, MapIcon } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { data: kpis, isLoading: isKpisLoading } = useGetKPIs();
  const { data: shipmentsData, isLoading: isShipmentsLoading } = useGetShipments();
  const { data: warehouses, isLoading: isWarehousesLoading } = useGetWarehouses();

  const shipments = shipmentsData?.shipments || [];

  return (
    <div className="flex flex-col space-y-4">
      {/* 1. KPI Panel */}
      <GlobalKPIs kpis={kpis} isLoading={isKpisLoading} />

      {/* 2. Main Radar Map and Live Stream Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Radar Map */}
        <div className="lg:col-span-3 h-[450px] border border-brand-border bg-brand-card flex flex-col">
          <div className="border-b border-brand-border p-2 bg-brand-bg flex items-center gap-1.5 font-mono text-xs select-none">
            <MapIcon className="w-4 h-4 text-brand-green" />
            <span className="font-semibold text-brand-text uppercase tracking-wider">Active Global Operations Radar</span>
            <span className="text-[10px] text-brand-muted">| LIVE POSITIONAL TRACKING</span>
          </div>
          <div className="flex-1 min-h-0 relative">
            <TrackingMap
              shipments={shipments}
              warehouses={warehouses}
            />
          </div>
        </div>

        {/* Live Event Feed */}
        <div className="lg:col-span-1 flex flex-col">
          <LiveEventStream />
        </div>
      </div>

      {/* 3. Operational Analytics & Infrastructure Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Infrastructure telemetry */}
        <div className="lg:col-span-1">
          <InfraHealthCard />
        </div>

        {/* Operational Throughput chart */}
        <div className="lg:col-span-2 bg-brand-card border border-brand-border p-3 flex flex-col justify-between font-mono text-xs">
          <div className="border-b border-brand-border pb-1.5 mb-2.5 flex items-center gap-1.5 select-none">
            <Activity className="w-4 h-4 text-blue-500" />
            <span className="font-semibold text-brand-text uppercase tracking-wider">Network Throughput Volume Trend</span>
          </div>
          <div className="flex-1 h-36">
            <VolumeChart />
          </div>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
