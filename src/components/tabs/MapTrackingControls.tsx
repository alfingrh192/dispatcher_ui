/**
 * components/tabs/MapTrackingControls.tsx
 *
 * Toolbar di atas map:
 *  - Badge target yang sedang di-track
 *  - Toggle: Track User vs Track Talkgroup
 *  - Slider daftar member talkgroup (muncul jika mode talkgroup)
 *  - Tombol stop tracking
 */

import clsx from 'clsx';
import { useLocationStore } from '../../stores/useLocationStore';
import { useLocationTracking } from '../../hooks/useLocationTracking';
import type { Contact } from '../../types/contact.types';
import type { Talkgroup } from '../../types/talkgroup.types';
import { format } from 'date-fns';

interface MapTrackingControlsProps {
  // Daftar kontak yang bisa dipilih saat mode talkgroup
  talkgroupMembers?: Contact[];
  // Posisi terakhir tiap user (untuk last seen label)
  onSelectMember?: (contact: Contact) => void;
}

export function MapTrackingControls({
  talkgroupMembers = [],
  onSelectMember,
}: MapTrackingControlsProps) {
  const trackingTarget  = useLocationStore(s => s.trackingTarget);
  const livePositions   = useLocationStore(s => s.livePositions);
  const { stopTracking } = useLocationTracking();

  if (!trackingTarget || trackingTarget.mode === 'off') {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-slate-900/80 border-b border-slate-800">
        <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
        <span className="mono text-[10px] text-slate-600 tracking-widest uppercase">
          No tracking active — click GPS button on a contact or talkgroup
        </span>
      </div>
    );
  }

  const isContactMode   = trackingTarget.mode === 'contact';
  const isTalkgroupMode = trackingTarget.mode === 'talkgroup';
  const onlineCount     = Object.keys(livePositions).length;

  return (
    <div className="flex flex-col bg-slate-900/90 border-b border-slate-700/60 flex-shrink-0">

      {/* ── Main Toolbar ────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-3 py-1.5">

        {/* Mode badge */}
        <div className={clsx(
          'flex items-center gap-1.5 px-2 py-1 rounded border',
          isContactMode
            ? 'bg-cyan-950/40 border-cyan-700/50 text-cyan-400'
            : 'bg-amber-950/40 border-amber-700/50 text-amber-400'
        )}>
          {/* Icon */}
          {isContactMode ? (
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
          ) : (
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
          )}
          <span className="mono text-[10px] font-bold tracking-widest uppercase">
            {isContactMode ? 'USER' : 'GROUP'}
          </span>
        </div>

        {/* Target label */}
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="mono text-[11px] text-slate-200 font-bold truncate">
            {trackingTarget.label}
          </span>
          {isTalkgroupMode && (
            <span className="mono text-[9px] text-slate-500">
              {onlineCount} online
            </span>
          )}
        </div>

        {/* Stop button */}
        <button
          onClick={stopTracking}
          className="flex items-center gap-1 px-2 py-1 rounded border border-slate-700 text-slate-500 hover:border-red-700 hover:text-red-400 hover:bg-red-950/20 transition-all mono text-[9px] uppercase tracking-widest"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
          </svg>
          Stop
        </button>
      </div>

      {/* ── Member slider (hanya mode talkgroup) ─────────────────── */}
      {isTalkgroupMode && talkgroupMembers.length > 0 && (
        <div className="flex gap-1.5 px-3 pb-2 overflow-x-auto scrollbar-thin">
          {talkgroupMembers.map(member => {
            const pos = livePositions[member.id];
            const isOnline = Boolean(pos);
            const lastSeen = pos
              ? format(new Date(pos.timestamp), 'HH:mm')
              : member.lastSeen
                ? format(new Date(member.lastSeen), 'HH:mm')
                : null;

            return (
              <button
                key={member.id}
                onClick={() => onSelectMember?.(member)}
                className={clsx(
                  'flex flex-col items-center gap-0.5 px-2 py-1.5 rounded border flex-shrink-0 transition-all',
                  isOnline
                    ? 'border-green-700/50 bg-green-950/20 hover:bg-green-950/40'
                    : 'border-slate-700/50 bg-slate-900/50 hover:bg-slate-800/50'
                )}
              >
                {/* Avatar circle */}
                <div className={clsx(
                  'w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold relative',
                  isOnline ? 'bg-green-900/50 text-green-300' : 'bg-slate-800 text-slate-500'
                )}>
                  {member.avatarInitials}
                  {/* Online dot */}
                  <div className={clsx(
                    'absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-slate-900',
                    isOnline ? 'bg-green-400' : 'bg-slate-600'
                  )} />
                </div>

                <span className="mono text-[9px] text-slate-400 max-w-[48px] truncate">
                  {member.displayName.split(' ')[0]}
                </span>

                {lastSeen && (
                  <span className="mono text-[8px] text-slate-600">{lastSeen}</span>
                )}

                {/* Battery */}
                {pos?.batteryLevel !== undefined && (
                  <span className={clsx(
                    'mono text-[8px]',
                    pos.batteryLevel < 20 ? 'text-red-400' : 'text-slate-600'
                  )}>
                    🔋{pos.batteryLevel}%
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}