import React from 'react';
import { TrendingUp, AlertTriangle, CheckCircle, ShieldAlert, Navigation } from 'lucide-react';

interface KPIsData {
  activeShipments: number;
  delayedShipments: number;
  deliveredShipments: number;
  customsBacklog: number;
}

interface GlobalKPIsProps {
  kpis?: KPIsData;
  isLoading: boolean;
}

export const GlobalKPIs: React.FC<GlobalKPIsProps> = ({ kpis, isLoading }) => {
  if (isLoading || !kpis) {
    return (
      <div className="grid grid-cols-4 gap-4 mb-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-brand-card border border-brand-border h-16 animate-pulse" />
        ))}
      </div>
    );
  }

  const items = [
    {
      title: 'Active Shipments',
      value: kpis.activeShipments,
      icon: Navigation,
      color: 'text-brand-green',
      bg: 'bg-brand-green/10'
    },
    {
      title: 'Delayed Transits',
      value: kpis.delayedShipments,
      icon: AlertTriangle,
      color: 'text-brand-red',
      bg: 'bg-brand-red/10'
    },
    {
      title: 'Total Delivered',
      value: kpis.deliveredShipments,
      icon: CheckCircle,
      color: 'text-brand-muted',
      bg: 'bg-brand-border/30'
    },
    {
      title: 'Customs Backlog',
      value: kpis.customsBacklog,
      icon: ShieldAlert,
      color: 'text-brand-yellow',
      bg: 'bg-brand-yellow/10'
    }
  ];

  return (
    <div className="grid grid-cols-4 gap-4 mb-4">
      {items.map((item, idx) => {
        const Icon = item.icon;
        return (
          <div
            key={idx}
            className="bg-brand-card border border-brand-border p-3 flex items-center justify-between font-mono"
          >
            <div>
              <p className="text-[10px] uppercase font-semibold text-brand-muted tracking-wider">{item.title}</p>
              <p className="text-xl font-bold text-brand-text mt-0.5">{item.value.toLocaleString()}</p>
            </div>
            <div className={`p-2 rounded ${item.bg}`}>
              <Icon className={`w-4 h-4 ${item.color}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
