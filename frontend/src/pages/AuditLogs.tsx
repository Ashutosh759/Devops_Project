import React from 'react';
import { useGetAuditLogs } from '../hooks/useApi';
import { DataDenseTable } from '../components/common/DataDenseTable';
import { FileText, ShieldAlert } from 'lucide-react';
import { AuditLog } from '../types';

export const AuditLogs: React.FC = () => {
  const { data: logs, isLoading } = useGetAuditLogs();

  const columns = [
    {
      header: 'Timestamp',
      accessor: (item: AuditLog) => (
        <span className="text-brand-muted">{new Date(item.timestamp).toLocaleString()}</span>
      )
    },
    {
      header: 'Operator',
      accessor: (item: AuditLog) => <span className="font-bold text-white">{item.username}</span>
    },
    {
      header: 'Action',
      accessor: (item: AuditLog) => (
        <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-[#243049] text-brand-muted border border-brand-border font-sans uppercase">
          {item.action}
        </span>
      )
    },
    {
      header: 'Entity',
      accessor: (item: AuditLog) => (
        <span className="text-[10px]">
          {item.entityType} ({item.entityId})
        </span>
      )
    },
    {
      header: 'Filing Address (IP)',
      accessor: (item: AuditLog) => <span className="text-brand-muted text-[10px]">{item.ipAddress || 'unknown'}</span>
    }
  ];

  return (
    <div className="flex flex-col space-y-4 font-mono text-xs">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-brand-border pb-3 select-none">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-500" />
          <h1 className="font-mono text-sm font-extrabold uppercase text-white">Security Compliance Audit Log</h1>
        </div>
        <span className="text-[10px] text-brand-muted uppercase font-semibold flex items-center gap-1">
          <ShieldAlert className="w-3.5 h-3.5 text-brand-yellow" /> Immutable Chain
        </span>
      </div>

      {/* Main Registry Table */}
      <DataDenseTable
        columns={columns}
        data={logs || []}
        isLoading={isLoading}
        emptyMessage="No audit compliance files currently cataloged."
      />
    </div>
  );
};
export default AuditLogs;
