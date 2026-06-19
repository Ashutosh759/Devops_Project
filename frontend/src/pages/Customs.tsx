import React, { useState } from 'react';
import { useGetCustomsRecords, useUpdateCustomsStatus } from '../hooks/useApi';
import { DataDenseTable } from '../components/common/DataDenseTable';
import { useAuth } from '../context/AuthContext';
import { Shield, FileCheck, X, AlertTriangle, CheckSquare } from 'lucide-react';
import { CustomsRecord } from '../types';

export const Customs: React.FC = () => {
  const { user } = useAuth();
  const [selectedRecord, setSelectedRecord] = useState<CustomsRecord | null>(null);
  const [noteText, setNoteText] = useState('');
  const { data: records, isLoading } = useGetCustomsRecords();
  const updateMutation = useUpdateCustomsStatus();

  const handleClearance = (status: 'Cleared' | 'Rejected' | 'Detained') => {
    if (!selectedRecord) return;

    updateMutation.mutate(
      {
        id: selectedRecord._id,
        statusData: { status, noteText }
      },
      {
        onSuccess: () => {
          setSelectedRecord(null);
          setNoteText('');
        }
      }
    );
  };

  const getStatusColor = (val: string) => {
    switch (val) {
      case 'Cleared':
        return 'text-brand-green bg-brand-green/10 border border-brand-green/20';
      case 'Pending':
        return 'text-brand-yellow bg-brand-yellow/10 border border-brand-yellow/20';
      case 'Under Review':
        return 'text-blue-400 bg-blue-500/10 border border-blue-500/20';
      default:
        return 'text-brand-red bg-brand-red/10 border border-brand-red/20';
    }
  };

  const columns = [
    {
      header: 'Shipment Tracking',
      accessor: (item: CustomsRecord) => (
        <span className="font-bold text-white">
          {typeof item.shipmentId === 'object' ? item.shipmentId.trackingNumber : 'N/A'}
        </span>
      )
    },
    {
      header: 'Entry Port Checkpoint',
      accessor: (item: CustomsRecord) => <span>{item.entryPort}</span>
    },
    {
      header: 'Declaration Value',
      accessor: (item: CustomsRecord) => (
        <span>
          {item.declarationValue.amount.toLocaleString()} {item.declarationValue.currency}
        </span>
      )
    },
    {
      header: 'HS Codes',
      accessor: (item: CustomsRecord) => (
        <span className="text-[10px] text-brand-muted">{item.hsCodes.join(', ') || 'None'}</span>
      )
    },
    {
      header: 'Customs Status',
      accessor: (item: CustomsRecord) => (
        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${getStatusColor(item.status)}`}>
          {item.status}
        </span>
      )
    }
  ];

  const isOfficer = ['Admin', 'Customs Officer'].includes(user?.role || '');

  return (
    <div className="flex flex-col space-y-4 font-mono text-xs relative h-full">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-brand-border pb-3 select-none">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-500" />
          <h1 className="font-mono text-sm font-extrabold uppercase text-white">Customs Processing Control</h1>
        </div>
        <span className="text-[10px] text-brand-muted uppercase">Clearance Checkpoints</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {/* Registry Table */}
        <div className="lg:col-span-2">
          <DataDenseTable
            columns={columns}
            data={records || []}
            isLoading={isLoading}
            onRowClick={(item) => setSelectedRecord(item)}
            emptyMessage="No customs filings logged in this region."
          />
        </div>

        {/* Review Sidebar widget */}
        <div className="lg:col-span-1">
          {selectedRecord ? (
            <div className="bg-brand-card border border-brand-border p-4 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-brand-border pb-2">
                <span className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-brand-green" />
                  Examination Console
                </span>
                <button onClick={() => setSelectedRecord(null)} className="text-brand-muted hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 text-[11px] leading-relaxed">
                <div>
                  <span className="text-[9px] text-brand-muted uppercase block">CARGO INVOICE VALUE</span>
                  <span className="text-white font-bold text-sm">
                    {selectedRecord.declarationValue.amount.toLocaleString()} {selectedRecord.declarationValue.currency}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-brand-muted uppercase block">DECLARATION CODES (HS)</span>
                  <span className="text-brand-text font-bold">{selectedRecord.hsCodes.join(' | ') || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[9px] text-brand-muted uppercase block">CHECKPOINT PORT</span>
                  <span className="text-brand-text font-bold">{selectedRecord.entryPort}</span>
                </div>
              </div>

              {/* Uploaded Documents List */}
              {selectedRecord.documents.length > 0 && (
                <div className="bg-brand-bg border border-brand-border p-2">
                  <span className="text-[9px] text-brand-muted uppercase font-bold block mb-1">Attached Filing Documents</span>
                  <div className="space-y-1">
                    {selectedRecord.documents.map((doc, idx) => (
                      <div key={idx} className="flex justify-between text-[10px] text-blue-400 hover:text-blue-300 underline cursor-pointer">
                        <span>{doc.name}</span>
                        <span className="text-[8px] text-brand-muted no-underline">PDF</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Clearance action controls */}
              {isOfficer && selectedRecord.status !== 'Cleared' ? (
                <div className="space-y-3 pt-2 border-t border-brand-border">
                  <div>
                    <label className="dense-label">Examination Remarks / Notes</label>
                    <textarea
                      value={noteText}
                      onChange={e => setNoteText(e.target.value)}
                      placeholder="Add official customs notes. Required if holding or rejecting cargo."
                      rows={3}
                      className="w-full bg-brand-bg border border-brand-border p-1 rounded text-white resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleClearance('Cleared')}
                      className="bg-brand-green hover:bg-emerald-600 text-white font-bold py-1.5 rounded flex items-center justify-center gap-1 cursor-pointer"
                    >
                      CLEAR
                    </button>
                    <button
                      onClick={() => handleClearance('Detained')}
                      className="bg-brand-yellow text-brand-bg hover:bg-amber-600 font-bold py-1.5 rounded flex items-center justify-center gap-1 cursor-pointer"
                    >
                      HOLD
                    </button>
                    <button
                      onClick={() => handleClearance('Rejected')}
                      className="bg-brand-red hover:bg-rose-700 text-white font-bold py-1.5 rounded flex items-center justify-center gap-1 cursor-pointer"
                    >
                      REJECT
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-brand-bg border border-brand-border p-2.5 text-center text-brand-muted text-[10px] font-mono">
                  {selectedRecord.status === 'Cleared'
                    ? 'Declaration audit finalized: CARGO RELEASED.'
                    : 'Examination console locked: Authentication restricted.'}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-brand-card border border-brand-border p-4 text-center text-brand-muted py-12">
              <CheckSquare className="w-8 h-8 text-brand-muted/40 mx-auto mb-2" />
              Select a customs declaration record to start review examination procedures.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default Customs;
