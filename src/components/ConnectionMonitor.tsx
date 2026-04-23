import clsx from 'clsx';
import { useConnectionStats, formatUptime } from '../hooks/useConnectionStats';
import { useRoomContext } from '@livekit/components-react';
import type { ConnectionState } from '../types';

function LatencyBar({ latencyMs }: { latencyMs: number | null }) {
  if (latencyMs === null) return <span className="mono text-[11px] text-slate-600">---</span>;

  const color =
    latencyMs < 80 ? 'text-green-400' :
    latencyMs < 200 ? 'text-amber-400' :
    'text-red-400';

  return (
    <span className={clsx('mono text-[11px] font-bold', color)}>
      {latencyMs}ms
    </span>
  );
}

interface ConnectionMonitorProps {
  connectionState: ConnectionState;
}

export function ConnectionMonitor({ connectionState }: ConnectionMonitorProps) {
  const stats = useConnectionStats();
  const room = useRoomContext();

  const stateLabel: Record<ConnectionState, string> = {
    connecting: 'CONNECTING',
    connected: 'CONNECTED',
    disconnected: 'OFFLINE',
    error: 'ERROR',
    reconnecting: 'RECONNECTING',
  };

  const stateColor: Record<ConnectionState, string> = {
    connecting: 'text-amber-400',
    connected: 'text-green-400',
    disconnected: 'text-slate-500',
    error: 'text-red-400',
    reconnecting: 'text-amber-400',
  };

  const dotColor: Record<ConnectionState, string> = {
    connecting: 'bg-amber-400 animate-pulse',
    connected: 'bg-green-400',
    disconnected: 'bg-slate-600',
    error: 'bg-red-500 animate-pulse',
    reconnecting: 'bg-amber-400 animate-pulse',
  };

  return (
    <div className="flex items-center gap-4">
      {/* Connection state */}
      <div className="flex items-center gap-1.5">
        <div className={clsx('status-dot', dotColor[connectionState])} />
        <span className={clsx('mono text-[10px] font-bold tracking-widest', stateColor[connectionState])}>
          {stateLabel[connectionState]}
        </span>
      </div>

      {connectionState === 'connected' && (
        <>
          {/* Divider */}
          <div className="w-px h-3 bg-slate-700" />

          {/* Latency */}
          <div className="flex items-center gap-1">
            <svg className="w-2.5 h-2.5 text-slate-500" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 2a5 5 0 110 10A5 5 0 018 3zm.75 2.75a.75.75 0 00-1.5 0V8c0 .199.079.39.22.53l2 2a.75.75 0 101.06-1.06L8.75 7.94V5.75z"/>
            </svg>
            <LatencyBar latencyMs={stats.latencyMs} />
          </div>

          {/* Divider */}
          <div className="w-px h-3 bg-slate-700" />

          {/* Uptime */}
          <div className="flex items-center gap-1">
            <span className="section-label">UP</span>
            <span className="mono text-[10px] text-slate-400">{formatUptime(stats.uptime)}</span>
          </div>

          {/* Packet loss if notable */}
          {stats.packetLoss !== null && stats.packetLoss > 1 && (
            <>
              <div className="w-px h-3 bg-slate-700" />
              <div className="flex items-center gap-1">
                <span className="section-label">LOSS</span>
                <span className={clsx('mono text-[10px]', stats.packetLoss > 5 ? 'text-red-400' : 'text-amber-400')}>
                  {stats.packetLoss}%
                </span>
              </div>
            </>
          )}

          {/* Server URL (truncated) */}
          {room?.name && (
            <>
              <div className="w-px h-3 bg-slate-700" />
              <span className="mono text-[9px] text-slate-600 truncate max-w-[120px]" title={room.name}>
                /{room.name}
              </span>
            </>
          )}
        </>
      )}
    </div>
  );
}