import { useCallback, useState } from 'react';
import { useRoomContext, useConnectionState, useParticipants } from '@livekit/components-react';
import { ConnectionState as LKConnectionState } from 'livekit-client';
import clsx from 'clsx';

// Update imports
import { LeftPanel } from './left/LeftPanel';
import { CenterColumn } from './layout/CenterColumn';
import { ConnectionMonitor } from './ConnectionMonitor';
import { AlertBanner } from './AlertBanner';
import { SystemClock } from './SystemClock';

import { useCallLog } from '../hooks/useCallLog';

import type { PTTState, SystemAlert, ConnectionState } from '../types';

function mapLKState(state: LKConnectionState): ConnectionState {
  switch (state) {
    case LKConnectionState.Connecting: return 'connecting';
    case LKConnectionState.Connected: return 'connected';
    case LKConnectionState.Disconnected: return 'disconnected';
    case LKConnectionState.Reconnecting: return 'reconnecting';
    default: return 'disconnected';
  }
}

interface DispatcherRoomProps {
  roomName: string;
  identity: string;
  onDisconnect: () => void;
}

export function DispatcherRoom({ roomName, identity, onDisconnect }: DispatcherRoomProps) {
  useCallLog();

  const room = useRoomContext();
  const lkState = useConnectionState(room);
  const connectionState = mapLKState(lkState);
  const participants = useParticipants();

  const [pttState, setPTTState] = useState<PTTState>('idle');
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);

  const dismissAlert = useCallback((id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  }, []);

  const handlePTTStateChange = useCallback((state: PTTState) => {
    setPTTState(state);
  }, []);

  const handleDisconnect = useCallback(async () => {
    await room.disconnect();
    onDisconnect();
  }, [room, onDisconnect]);

  const speakingCount = participants.filter(p => p.isSpeaking).length;
  const isChannelBusy = speakingCount > 0;

  return (
    <div className="flex flex-col h-screen bg-slate-950 overflow-hidden">
      <div className="crt-overlay" />

      {/* ── Header Bar (Tetap utuh) ─────────────────────────────────── */}
      <header className="flex-shrink-0 flex items-center justify-between px-4 py-2 bg-slate-900/90 border-b border-slate-700/50 backdrop-blur-sm z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="relative w-7 h-7">
              <div className="absolute inset-0 rounded bg-cyan-500/10 border border-cyan-500/30" />
              <svg className="absolute inset-0.5 text-cyan-400 w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
              </svg>
            </div>
            <div>
              <div className="font-display font-bold text-white text-sm tracking-widest uppercase leading-none">
                WAVE <span className="text-cyan-400">5000</span>
              </div>
              <div className="mono text-[8px] text-slate-500 tracking-[0.2em]">DISPATCH CONSOLE</div>
            </div>
          </div>
          <div className="w-px h-6 bg-slate-700" />
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="section-label">CHANNEL</span>
              <span className="mono text-[11px] text-cyan-400 font-bold tracking-wider uppercase">{roomName}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="section-label">OPR</span>
              <span className="mono text-[10px] text-slate-400">{identity}</span>
            </div>
          </div>
          <div className="w-px h-6 bg-slate-700" />
          <div className={clsx('flex items-center gap-1.5 px-2 py-1 rounded transition-all duration-100', isChannelBusy ? 'bg-amber-950/50 border border-amber-700/50' : 'bg-slate-900/50 border border-slate-800')}>
            <div className={clsx('w-1.5 h-1.5 rounded-full', isChannelBusy ? 'bg-amber-400 animate-pulse' : 'bg-slate-600')} />
            <span className={clsx('mono text-[9px] font-bold tracking-widest', isChannelBusy ? 'text-amber-400' : 'text-slate-600')}>
              {isChannelBusy ? `CH BUSY (${speakingCount})` : 'CH CLEAR'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <ConnectionMonitor connectionState={connectionState} />
          <div className="w-px h-6 bg-slate-700" />
          <SystemClock />
          <div className="w-px h-6 bg-slate-700" />
          <button onClick={handleDisconnect} className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-700 text-slate-500 hover:border-red-700 hover:text-red-400 hover:bg-red-950/30 transition-all duration-150 mono text-[9px] tracking-widest uppercase">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Disconnect
          </button>
        </div>
      </header>

      {alerts.length > 0 && (
        <div className="flex-shrink-0 px-4 pt-2 z-10">
          <AlertBanner alerts={alerts} onDismiss={dismissAlert} />
        </div>
      )}

      {/* ── NEW MAIN LAYOUT (3-Panel UI) ────────────────────────────── */}
      <main className="flex-1 flex overflow-hidden min-h-0">
        <LeftPanel />
        <CenterColumn 
          roomName={roomName}
          pttState={pttState}
          onPTTStateChange={handlePTTStateChange}
          connectionState={connectionState}
        />
      </main>

      {/* ── Status Bar (Tetap utuh) ─────────────────────────────────── */}
      <footer className="flex-shrink-0 flex items-center justify-between px-4 py-1 bg-slate-900/80 border-t border-slate-800/60 z-10">
        <div className="flex items-center gap-3">
          <span className="mono text-[9px] text-slate-600 tracking-widest uppercase">Motorola WAVE 5000 Clone — Dispatch Console v1.0</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="section-label">Powered by LiveKit</span>
          <div className="w-px h-3 bg-slate-700" />
          <span className="mono text-[9px] text-slate-600">{new Date().getFullYear()} — SECURE CHANNEL</span>
          <div className="flex items-center gap-1">
            <svg className="w-2.5 h-2.5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/>
            </svg>
            <span className="mono text-[9px] text-green-600">E2E ENC</span>
          </div>
        </div>
      </footer>
    </div>
  );
}