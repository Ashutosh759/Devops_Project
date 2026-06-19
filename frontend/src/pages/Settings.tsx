import React from 'react';
import { Settings, ToggleLeft, ShieldAlert } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  return (
    <div className="flex flex-col space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-brand-border pb-3 select-none">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-500" />
          <h1 className="font-mono text-sm font-extrabold uppercase text-white">System Settings Console</h1>
        </div>
        <span className="text-[10px] text-brand-muted uppercase font-semibold">Config Node</span>
      </div>

      <div className="bg-brand-card border border-brand-border p-4 max-w-xl space-y-4">
        <h3 className="font-bold border-b border-brand-border pb-1.5 text-white uppercase flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-brand-yellow" /> Telemetry Channels Config
        </h3>

        <div className="space-y-3 pt-2 text-[11px] leading-relaxed">
          <div className="flex justify-between items-center bg-brand-bg border border-brand-border p-2">
            <div>
              <p className="font-bold text-white uppercase">WebSocket Telemetry Autostart</p>
              <p className="text-brand-muted text-[10px]">Initialize tracking pipeline instantly on browser session startup.</p>
            </div>
            <ToggleLeft className="w-8 h-8 text-brand-green cursor-pointer shrink-0" />
          </div>

          <div className="flex justify-between items-center bg-brand-bg border border-brand-border p-2">
            <div>
              <p className="font-bold text-white uppercase">Automated Cargo Audit Logging</p>
              <p className="text-brand-muted text-[10px]">Record all GPS shifts and customs reviews in log database.</p>
            </div>
            <ToggleLeft className="w-8 h-8 text-brand-green cursor-pointer shrink-0" />
          </div>
        </div>
      </div>
    </div>
  );
};
export default SettingsPage;
