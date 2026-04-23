import { useState, FormEvent } from 'react';
import clsx from 'clsx';

interface LoginScreenProps {
  onConnect: (identity: string, room: string) => void;
  isLoading: boolean;
  error: string | null;
}

const DEFAULT_ROOM = import.meta.env.VITE_DEFAULT_ROOM ?? 'talkgroup-alpha';
const DEFAULT_IDENTITY = import.meta.env.VITE_DEFAULT_IDENTITY ?? 'dispatcher-01';

const PRESET_CHANNELS = [
  { id: 'talkgroup-alpha', name: 'Alpha', priority: 1, desc: 'Primary Command' },
  { id: 'talkgroup-bravo', name: 'Bravo', priority: 2, desc: 'Port Security' },
  { id: 'talkgroup-charlie', name: 'Charlie', priority: 2, desc: 'Logistics' },
  { id: 'talkgroup-delta', name: 'Delta', priority: 3, desc: 'Maintenance' },
];

export function LoginScreen({ onConnect, isLoading, error }: LoginScreenProps) {
  const [identity, setIdentity] = useState(DEFAULT_IDENTITY);
  const [room, setRoom] = useState(DEFAULT_ROOM);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!identity.trim() || !room.trim()) return;
    onConnect(identity.trim(), room.trim());
  };

  return (
    <div className="h-screen bg-slate-950 flex items-center justify-center overflow-hidden">
      {/* CRT overlay */}
      <div className="crt-overlay" />

      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(6,182,212,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.5) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10 w-full max-w-md px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-cyan-500/10 border border-cyan-500/20 mb-4 relative">
            <svg className="w-8 h-8 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
            </svg>
            {/* Corner notches */}
            <div className="corner-notch tl" />
            <div className="corner-notch tr" />
            <div className="corner-notch bl" />
            <div className="corner-notch br" />
          </div>
          <h1 className="font-display font-bold text-3xl tracking-[0.25em] text-white uppercase">
            WAVE <span className="text-cyan-400">5000</span>
          </h1>
          <p className="mono text-[10px] text-slate-500 tracking-[0.3em] mt-1 uppercase">
            Dispatch Console — Authenticate
          </p>
        </div>

        {/* Login Form */}
        <div className="ops-panel rounded-xl p-6 relative">
          {/* Corner notches */}
          <div className="corner-notch tl" />
          <div className="corner-notch tr" />
          <div className="corner-notch bl" />
          <div className="corner-notch br" />

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Operator Identity */}
            <div className="space-y-1.5">
              <label className="section-label block">Operator Identity</label>
              <input
                type="text"
                value={identity}
                onChange={e => setIdentity(e.target.value)}
                placeholder="dispatcher-01"
                autoComplete="off"
                spellCheck={false}
                disabled={isLoading}
                className={clsx(
                  'w-full px-3 py-2.5 rounded',
                  'bg-slate-900 border border-slate-700',
                  'mono text-sm text-slate-200 placeholder-slate-600',
                  'focus:outline-none focus:border-cyan-600 focus:bg-slate-900',
                  'transition-colors duration-150',
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
              />
            </div>

            {/* Channel Selection */}
            <div className="space-y-2">
              <label className="section-label block">Talkgroup Channel</label>
              <div className="grid grid-cols-2 gap-1.5">
                {PRESET_CHANNELS.map(ch => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setRoom(ch.id)}
                    disabled={isLoading}
                    className={clsx(
                      'text-left px-3 py-2 rounded border transition-all duration-100',
                      'disabled:opacity-50 disabled:cursor-not-allowed',
                      room === ch.id
                        ? 'border-cyan-600 bg-cyan-950/50 text-cyan-300'
                        : 'border-slate-700 bg-slate-900/50 text-slate-400 hover:border-slate-600 hover:text-slate-300'
                    )}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-display font-bold text-xs tracking-wider uppercase">
                        {ch.name}
                      </span>
                      <span className={clsx(
                        'mono text-[8px] px-1 rounded',
                        ch.priority === 1 ? 'bg-red-900/50 text-red-400' :
                        ch.priority === 2 ? 'bg-amber-900/50 text-amber-400' :
                        'bg-slate-800 text-slate-500'
                      )}>
                        P{ch.priority}
                      </span>
                    </div>
                    <div className="mono text-[9px] text-slate-500">{ch.desc}</div>
                  </button>
                ))}
              </div>

              {/* Custom channel input */}
              <div className="flex items-center gap-2">
                <div className="flex-1 h-px bg-slate-800" />
                <span className="section-label">or enter custom</span>
                <div className="flex-1 h-px bg-slate-800" />
              </div>
              <input
                type="text"
                value={room}
                onChange={e => setRoom(e.target.value)}
                placeholder="custom-channel-id"
                autoComplete="off"
                spellCheck={false}
                disabled={isLoading}
                className={clsx(
                  'w-full px-3 py-2 rounded',
                  'bg-slate-900 border border-slate-700',
                  'mono text-xs text-slate-300 placeholder-slate-600',
                  'focus:outline-none focus:border-cyan-600',
                  'transition-colors duration-150',
                  'disabled:opacity-50'
                )}
              />
            </div>

            {/* Error message */}
            {error && (
              <div className="flex items-start gap-2 px-3 py-2 rounded border border-red-700/50 bg-red-950/30">
                <svg className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="mono text-[10px] text-red-400 leading-relaxed">{error}</span>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoading || !identity.trim() || !room.trim()}
              className={clsx(
                'w-full py-3 rounded font-display font-bold tracking-[0.2em] text-sm uppercase',
                'transition-all duration-150 outline-none',
                'disabled:opacity-40 disabled:cursor-not-allowed',
                isLoading
                  ? 'bg-slate-700 text-slate-400 cursor-wait'
                  : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)]'
              )}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Authenticating…
                </span>
              ) : 'Connect to Channel'}
            </button>
          </form>
        </div>

        <p className="text-center mono text-[9px] text-slate-700 mt-4 tracking-wider">
          SECURE RADIO OVER IP — AUTHORIZED OPERATORS ONLY
        </p>
      </div>
    </div>
  );
}