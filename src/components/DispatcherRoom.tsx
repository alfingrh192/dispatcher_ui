import { useCallback, useState } from 'react';
import { useRoomContext, useConnectionState, useParticipants } from '@livekit/components-react';
import { ConnectionState as LKConnectionState } from 'livekit-client';
import clsx from 'clsx';

import { PTTButton } from './PTTButton';
import { MemberList } from './MemberList';
import { ConnectionMonitor } from './ConnectionMonitor';
import { AlertBanner } from './AlertBanner';
import { SystemClock } from './SystemClock';
import { RadioLog } from './RadioLog';
import { ChannelScanner } from './ChannelScanner';
import { KeyboardShortcuts, useKeyboardShortcutsPanel } from './KeyboardShortcuts';

import type { PTTState, SystemAlert, ConnectionState } from '../types';

// Map LiveKit's connection state to our type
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
  const room = useRoomContext();
  const lkState = useConnectionState(room);
  const connectionState = mapLKState(lkState);
  const participants = useParticipants();

  const [pttState, setPTTState] = useState<PTTState>('idle');
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);
  const [leftTab, setLeftTab] = useState<'members' | 'scanner'>('members');
  const [rightTab, setRightTab] = useState<'stats' | 'log'>('log');
  const { isOpen: shortcutsOpen, close: closeShortcuts } = useKeyboardShortcutsPanel();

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
      {/* CRT scanline effect */}
      <div className="crt-overlay" />

      {/* ── Header Bar ─────────────────────────────────────────── */}
      <header className="flex-shrink-0 flex items-center justify-between px-4 py-2 bg-slate-900/90 border-b border-slate-700/50 backdrop-blur-sm z-10">
        <div className="flex items-center gap-4">
          {/* Logo / Wordmark */}
          <div className="flex items-center gap-2">
            <div className="relative w-7 h-7">
              <div className="absolute inset-0 rounded bg-cyan-500/10 border border-cyan-500/30" />
              <svg className="absolute inset-0.5 text-cyan-400 w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
              </svg>
            </div>
            <div>
              <div className="font-display font-bold text-white text-sm tracking-widest uppercase leading-none">
                WAVE <span className="text-cyan-400">5000</span>
              </div>
              <div className="mono text-[8px] text-slate-500 tracking-[0.2em]">DISPATCH CONSOLE</div>
            </div>
          </div>

          {/* Separator */}
          <div className="w-px h-6 bg-slate-700" />

          {/* Channel info */}
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="section-label">CHANNEL</span>
              <span className="mono text-[11px] text-cyan-400 font-bold tracking-wider uppercase">
                {roomName}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="section-label">OPR</span>
              <span className="mono text-[10px] text-slate-400">{identity}</span>
            </div>
          </div>

          {/* Separator */}
          <div className="w-px h-6 bg-slate-700" />

          {/* Channel busy indicator */}
          <div className={clsx(
            'flex items-center gap-1.5 px-2 py-1 rounded transition-all duration-100',
            isChannelBusy
              ? 'bg-amber-950/50 border border-amber-700/50'
              : 'bg-slate-900/50 border border-slate-800'
          )}>
            <div className={clsx(
              'w-1.5 h-1.5 rounded-full',
              isChannelBusy ? 'bg-amber-400 animate-pulse' : 'bg-slate-600'
            )} />
            <span className={clsx(
              'mono text-[9px] font-bold tracking-widest',
              isChannelBusy ? 'text-amber-400' : 'text-slate-600'
            )}>
              {isChannelBusy ? `CH BUSY (${speakingCount})` : 'CH CLEAR'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <ConnectionMonitor connectionState={connectionState} />
          <div className="w-px h-6 bg-slate-700" />
          <SystemClock />
          <div className="w-px h-6 bg-slate-700" />
          {/* Disconnect button */}
          <button
            onClick={handleDisconnect}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-700 text-slate-500 hover:border-red-700 hover:text-red-400 hover:bg-red-950/30 transition-all duration-150 mono text-[9px] tracking-widest uppercase"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Disconnect
          </button>
        </div>
      </header>

      {/* ── Alert Banner ────────────────────────────────────────── */}
      {alerts.length > 0 && (
        <div className="flex-shrink-0 px-4 pt-2 z-10">
          <AlertBanner alerts={alerts} onDismiss={dismissAlert} />
        </div>
      )}

      {/* ── Main Content Area ────────────────────────────────────── */}
      <main className="flex-1 flex overflow-hidden min-h-0">

        {/* ── Left Panel: Member List ─────────────────────────── */}
        <aside className="w-56 flex-shrink-0 ops-panel border-r border-slate-700/50 flex flex-col overflow-hidden">
          <MemberList />
        </aside>

        {/* ── Center: PTT Station ────────────────────────────── */}
        <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">
          {/* Background grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: 'linear-gradient(rgba(6,182,212,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.5) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

          {/* PTT State glow background */}
          <div className={clsx(
            'absolute inset-0 transition-all duration-200 pointer-events-none',
            pttState === 'transmitting' && 'bg-red-950/10',
            pttState === 'receiving' && 'bg-green-950/10',
          )} />

          {/* Main PTT section */}
          <div className="relative flex flex-col items-center gap-6 p-8">
            {/* Status header */}
            <div className="text-center">
              <div className={clsx(
                'font-display font-bold text-4xl tracking-[0.2em] uppercase transition-all duration-100',
                pttState === 'transmitting' && 'text-red-400',
                pttState === 'receiving' && 'text-green-400',
                pttState === 'idle' && 'text-slate-600'
              )}>
                {pttState === 'transmitting' ? '● ON AIR' :
                 pttState === 'receiving' ? '▶ RECEIVING' :
                 '◯ STANDBY'}
              </div>
              <div className="section-label mt-1">
                Push-to-Talk Station — {roomName.toUpperCase()}
              </div>
            </div>

            {/* PTT Button */}
            <PTTButton
              onStateChange={handlePTTStateChange}
              disabled={connectionState !== 'connected'}
            />

            {/* Keyboard shortcut reminder */}
            <div className="flex items-center gap-2 opacity-40">
              <kbd className="mono text-[9px] px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400">
                SPACE
              </kbd>
              <span className="section-label">to transmit</span>
            </div>
          </div>
        </div>

        {/* ── Right Panel: System Info ────────────────────────── */}
        <aside className="w-56 flex-shrink-0 ops-panel border-l border-slate-700/50 flex flex-col overflow-hidden">
          {/* Quick stats */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-700/50">
            <span className="section-label">System Status</span>
          </div>

          <div className="flex-1 p-3 space-y-3 overflow-y-auto">
            {/* Connection state card */}
            <div className="ops-panel rounded p-2.5 space-y-2">
              <div className="section-label">LIVEKIT ENGINE</div>
              <div className={clsx(
                'mono text-xs font-bold uppercase tracking-widest',
                connectionState === 'connected' ? 'text-green-400' :
                connectionState === 'connecting' ? 'text-amber-400' : 'text-red-400'
              )}>
                {connectionState}
              </div>
            </div>

            {/* Talkgroup card */}
            <div className="ops-panel rounded p-2.5 space-y-2">
              <div className="section-label">TALKGROUP</div>
              <div className="mono text-xs text-cyan-400 font-bold uppercase tracking-wide truncate">{roomName}</div>
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Members</span>
                <span className="mono text-slate-300">{participants.length}</span>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Speaking</span>
                <span className={clsx('mono', speakingCount > 0 ? 'text-amber-400' : 'text-slate-400')}>
                  {speakingCount}
                </span>
              </div>
            </div>

            {/* Operator card */}
            <div className="ops-panel rounded p-2.5 space-y-2">
              <div className="section-label">OPERATOR</div>
              <div className="mono text-xs text-slate-300 truncate">{identity}</div>
              <div className="flex items-center gap-1.5 mt-1">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                <span className="mono text-[9px] text-green-400 tracking-widest">ONLINE</span>
              </div>
            </div>

            {/* Quick audio check */}
            <div className="ops-panel rounded p-2.5">
              <div className="section-label mb-2">PTT MODE</div>
              <div className="space-y-1">
                {[
                  { label: 'Mouse/Touch', active: true },
                  { label: 'Spacebar', active: true },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-1.5">
                    <div className={clsx('w-1 h-1 rounded-full', item.active ? 'bg-green-400' : 'bg-slate-600')} />
                    <span className="mono text-[9px] text-slate-400">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* ── Status Bar ──────────────────────────────────────────── */}
      <footer className="flex-shrink-0 flex items-center justify-between px-4 py-1 bg-slate-900/80 border-t border-slate-800/60">
        <div className="flex items-center gap-3">
          <span className="mono text-[9px] text-slate-600 tracking-widest uppercase">
            Motorola WAVE 5000 Clone — Dispatch Console v1.0
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="section-label">Powered by LiveKit</span>
          <div className="w-px h-3 bg-slate-700" />
          <span className="mono text-[9px] text-slate-600">
            {new Date().getFullYear()} — SECURE CHANNEL
          </span>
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