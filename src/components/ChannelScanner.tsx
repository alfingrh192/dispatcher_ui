import clsx from 'clsx';

interface Channel {
  id: string;
  name: string;
  description: string;
  priority: 1 | 2 | 3;
  memberCount?: number;
  hasActivity?: boolean;
}

const CHANNELS: Channel[] = [
  { id: 'talkgroup-alpha',   name: 'Alpha',   description: 'Primary Command',  priority: 1 },
  { id: 'talkgroup-bravo',   name: 'Bravo',   description: 'Port Security',    priority: 2 },
  { id: 'talkgroup-charlie', name: 'Charlie', description: 'Logistics',        priority: 2 },
  { id: 'talkgroup-delta',   name: 'Delta',   description: 'Maintenance',      priority: 3 },
  { id: 'talkgroup-echo',    name: 'Echo',    description: 'Emergency',        priority: 1 },
];

const PRIORITY_COLORS: Record<number, string> = {
  1: 'text-red-400 border-red-700/40 bg-red-950/30',
  2: 'text-amber-400 border-amber-700/40 bg-amber-950/30',
  3: 'text-slate-400 border-slate-700/40 bg-slate-900/30',
};

interface ChannelScannerProps {
  activeChannel: string;
  onSwitch: (channelId: string) => void;
  disabled?: boolean;
}

export function ChannelScanner({ activeChannel, onSwitch, disabled = false }: ChannelScannerProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-700/50">
        <span className="section-label">Channel Scanner</span>
        <span className="mono text-[9px] text-slate-600 animate-pulse">● SCAN</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {CHANNELS.map(ch => {
          const isActive = ch.id === activeChannel;
          return (
            <button
              key={ch.id}
              onClick={() => !disabled && onSwitch(ch.id)}
              disabled={disabled || isActive}
              className={clsx(
                'w-full text-left px-3 py-2.5 border-b border-slate-800/40',
                'transition-all duration-100 outline-none',
                'flex items-center justify-between gap-2',
                isActive
                  ? 'bg-cyan-950/30 border-l-2 border-l-cyan-500 cursor-default'
                  : 'hover:bg-slate-800/30 cursor-pointer',
                disabled && !isActive && 'opacity-40 cursor-not-allowed'
              )}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={clsx(
                    'font-display font-bold text-xs tracking-wider uppercase',
                    isActive ? 'text-cyan-300' : 'text-slate-300'
                  )}>
                    {ch.name}
                  </span>
                  {isActive && (
                    <span className="mono text-[8px] tracking-widest text-cyan-600">ACTIVE</span>
                  )}
                  {ch.hasActivity && !isActive && (
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  )}
                </div>
                <div className="mono text-[9px] text-slate-600 truncate mt-0.5">
                  {ch.description}
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 flex-shrink-0">
                <span className={clsx(
                  'mono text-[8px] px-1 py-0.5 rounded border',
                  PRIORITY_COLORS[ch.priority]
                )}>
                  P{ch.priority}
                </span>
                {ch.memberCount !== undefined && (
                  <span className="mono text-[8px] text-slate-600">{ch.memberCount} mbr</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="px-3 py-1.5 border-t border-slate-800/60">
        <p className="mono text-[9px] text-slate-600">
          Switching will reconnect your session
        </p>
      </div>
    </div>
  );
}