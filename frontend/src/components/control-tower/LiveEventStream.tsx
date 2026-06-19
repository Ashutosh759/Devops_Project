import React, { useEffect, useState } from 'react';
import { useSocket } from '../../context/SocketContext';
import { LiveFeedEvent } from '../../types';
import { Terminal, Shield, Package, Navigation, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export const LiveEventStream: React.FC = () => {
  const { socket } = useSocket();
  const [events, setEvents] = useState<LiveFeedEvent[]>([
    {
      eventType: 'CREATED',
      title: 'Simulation Check-in',
      message: 'Network telemetry channels online. Awaiting system logs.',
      severity: 'INFO',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);

  useEffect(() => {
    if (!socket) return;

    const handleLiveFeed = (data: LiveFeedEvent) => {
      const newEvent = {
        ...data,
        timestamp: new Date().toLocaleTimeString()
      };
      setEvents(prev => [newEvent, ...prev.slice(0, 49)]); // Keep last 50 events
    };

    socket.on('event:live_feed', handleLiveFeed);

    return () => {
      socket.off('event:live_feed', handleLiveFeed);
    };
  }, [socket]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'CREATED':
        return <Package className="w-3.5 h-3.5 text-blue-400" />;
      case 'IN_TRANSIT':
      case 'PICKED_UP':
        return <Navigation className="w-3.5 h-3.5 text-brand-green" />;
      case 'CUSTOMS_SUBMITTED':
      case 'CHECK_IN_WAREHOUSE':
        return <Shield className="w-3.5 h-3.5 text-brand-yellow" />;
      case 'CUSTOMS_CLEARED':
      case 'DELIVERED':
        return <ShieldCheck className="w-3.5 h-3.5 text-brand-green" />;
      case 'DELAY_INCIDENT':
        return <AlertTriangle className="w-3.5 h-3.5 text-brand-red" />;
      default:
        return <Terminal className="w-3.5 h-3.5 text-brand-muted" />;
    }
  };

  const getBorderColor = (severity: string) => {
    if (severity === 'CRITICAL') return 'border-l-2 border-brand-red';
    if (severity === 'WARNING') return 'border-l-2 border-brand-yellow';
    return 'border-l-2 border-blue-500';
  };

  return (
    <div className="bg-brand-card border border-brand-border h-[400px] flex flex-col font-mono">
      <div className="border-b border-brand-border p-2 bg-brand-bg flex items-center justify-between">
        <span className="text-xs font-semibold text-brand-text flex items-center gap-1.5 uppercase tracking-wider">
          <Terminal className="w-4 h-4 text-brand-green animate-pulse" />
          Live Control Tower Stream
        </span>
        <span className="text-[10px] text-brand-muted uppercase">Real-Time WebSockets</span>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {events.length === 0 ? (
          <p className="text-xs text-brand-muted text-center py-8">No events currently recorded.</p>
        ) : (
          events.map((ev, idx) => (
            <div
              key={idx}
              className={`p-2 bg-brand-bg rounded ${getBorderColor(ev.severity)} transition-all duration-300`}
            >
              <div className="flex items-start justify-between gap-1.5">
                <div className="flex items-center gap-1.5">
                  {getIcon(ev.eventType)}
                  <span className="text-[11px] font-bold text-white leading-none">{ev.title}</span>
                </div>
                <span className="text-[9px] text-brand-muted">{ev.timestamp}</span>
              </div>
              <p className="text-[10px] text-brand-muted mt-1 leading-normal break-words">{ev.message}</p>
              {ev.metadata?.shipmentId && (
                <div className="mt-1 flex justify-end">
                  <Link
                    to={`/shipments/${ev.metadata.shipmentId}`}
                    className="text-[9px] text-blue-400 hover:text-blue-300 underline font-semibold uppercase"
                  >
                    Diagnose: {ev.metadata.trackingNumber}
                  </Link>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
