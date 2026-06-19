import React from 'react';
import { useGetInfraHealth } from '../../hooks/useApi';
import { Activity, ShieldAlert, Cpu, Database, Network } from 'lucide-react';

export const InfraHealthCard: React.FC = () => {
  const { data: health, isLoading, error } = useGetInfraHealth();

  if (error) {
    return (
      <div className="bg-brand-card border border-brand-border p-3 flex items-center gap-2 font-mono text-xs text-brand-red">
        <ShieldAlert className="w-4 h-4" /> Telemetry Offline: Cannot connect to metrics server.
      </div>
    );
  }

  if (isLoading || !health) {
    return (
      <div className="bg-brand-card border border-brand-border p-4 animate-pulse h-32" />
    );
  }

  const { system, network, database } = health;

  return (
    <div className="bg-brand-card border border-brand-border font-mono p-3">
      <div className="border-b border-brand-border pb-1.5 mb-2.5 flex items-center justify-between">
        <span className="text-xs font-semibold text-brand-text flex items-center gap-1.5 uppercase tracking-wider">
          <Activity className="w-4 h-4 text-brand-green" />
          Infrastructure Telemetry
        </span>
        <span className="text-[10px] text-brand-green uppercase font-bold flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-green inline-block animate-ping"></span> Operational
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 text-xs mb-2">
        {/* CPU & Memory Card */}
        <div className="bg-brand-bg border border-brand-border p-2">
          <p className="text-[9px] text-brand-muted uppercase font-bold flex items-center gap-1 mb-1">
            <Cpu className="w-3 h-3" /> System Health
          </p>
          <div className="space-y-1 text-[10px]">
            <div>
              <div className="flex justify-between text-[9px] text-brand-muted mb-0.5">
                <span>CPU UTILIZATION</span>
                <span>{system.cpuUsagePercentage}%</span>
              </div>
              <div className="w-full bg-[#243049] h-1 rounded overflow-hidden">
                <div
                  className="bg-brand-green h-full transition-all duration-300"
                  style={{ width: `${system.cpuUsagePercentage}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[9px] text-brand-muted mb-0.5">
                <span>RAM (HEAP)</span>
                <span>{system.memoryHeapUsedMB} / {system.memoryHeapTotalMB} MB</span>
              </div>
              <div className="w-full bg-[#243049] h-1 rounded overflow-hidden">
                <div
                  className="bg-blue-500 h-full transition-all duration-300"
                  style={{ width: `${(system.memoryHeapUsedMB / system.memoryHeapTotalMB) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Database Telemetry */}
        <div className="bg-brand-bg border border-brand-border p-2 flex flex-col justify-between">
          <div>
            <p className="text-[9px] text-brand-muted uppercase font-bold flex items-center gap-1 mb-1">
              <Database className="w-3 h-3" /> Database Node
            </p>
            <div className="flex justify-between text-[10px]">
              <span>STATUS:</span>
              <span className={database.status === 'Connected' ? 'text-brand-green font-bold' : 'text-brand-red'}>
                {database.status.toUpperCase()}
              </span>
            </div>
          </div>
          <div className="flex justify-between text-[10px] mt-1 border-t border-brand-border pt-1.5">
            <span>LATENCY:</span>
            <span className="font-bold text-white">{database.dbLatencyMs} ms</span>
          </div>
        </div>

        {/* Network Throughput */}
        <div className="bg-brand-bg border border-brand-border p-2 flex flex-col justify-between">
          <div>
            <p className="text-[9px] text-brand-muted uppercase font-bold flex items-center gap-1 mb-1">
              <Network className="w-3 h-3" /> Traffic Telemetry
            </p>
            <div className="flex justify-between text-[10px]">
              <span>RX RATE:</span>
              <span className="text-white font-bold">{network.rxKBs} KB/s</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span>TX RATE:</span>
              <span className="text-white font-bold">{network.txKBs} KB/s</span>
            </div>
          </div>
          <div className="flex justify-between text-[10px] mt-1 border-t border-brand-border pt-1.5">
            <span>OPS/SEC:</span>
            <span className="font-bold text-brand-yellow">{network.activeRequestsPerSecond} req</span>
          </div>
        </div>
      </div>
    </div>
  );
};
