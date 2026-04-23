import { useEffect, useRef, useState, useCallback } from 'react';
import { useParticipants, useLocalParticipant } from '@livekit/components-react';
import { format } from 'date-fns';
import clsx from 'clsx';

export interface LogEntry {
  id: string;
  timestamp: number;
  identity: string;
  isLocal: boolean;
  type: 'tx' | 'rx' | 'system';
  durationMs?: number;
  message?: string;
}

interface RadioLogProps {
  externalEntries?: LogEntry[];
}

function LogRow({ entry }: { entry: LogEntry }) {
  const isSystem = entry.type === 'system';
  const isTx = entry.type === 'tx';

  return (
    <div className={clsx(
      'flex items-start gap-2 px-3 py-1.5 border-b border-slate-800/40 last:border-0',
      'hover:bg-slate-800/20 transition-colors duration-75',
      'animate-fade-in'
    )}>
      {/* Type badge */}
      <div className={clsx(
        'flex-shrink-0 mt-0.5 mono text-[8px] font-bold tracking-widest px-1 py-0.5 rounded',
        isSystem && 'bg-slate-800 text-slate-500',
        isTx && 'bg-red-950/60 text-red-400 border border-red-800/40',
        !isSystem && !isTx && 'bg-green-950/60 text-green-400 border border-green-800/40'
      )}>
        {isSystem ? 'SYS' : isTx ? 'TX' : 'RX'}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {!isSystem && (
          <span className={clsx(
            'mono text-[10px] font-bold mr-1.5',
            isTx ? 'text-red-400' : 'text-green-400',
            entry.isLocal && 'text-cyan-400'
          )}>
            {entry.identity}
          </span>
        )}
        {entry.message && (
          <span className="mono text-[10px] text-slate-400">{entry.message}</span>
        )}
        {entry.durationMs && (
          <span className="mono text-[9px] text-slate-600 ml-1.5">
            {(entry.durationMs / 1000).toFixed(1)}s
          </span>
        )}
      </div>

      {/* Timestamp */}
      <span className="flex-shrink-0 mono text-[9px] text-slate-600">
        {format(new Date(entry.timestamp), 'HH:mm:ss')}
      </span>
    </div>
  );
}

// ── Self-contained log that listens for speaking state changes ──
export function RadioLog({ externalEntries = [] }: RadioLogProps) {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const participants = useParticipants();
  const { localParticipant } = useLocalParticipant();
  const speakingRef = useRef<Map<string, number>>(new Map()); // sid → startTime
  const scrollRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);

  const addEntry = useCallback((entry: Omit<LogEntry, 'id'>) => {
    const newEntry: LogEntry = { ...entry, id: `${Date.now()}-${Math.random()}` };
    setEntries(prev => {
      const updated = [...prev, newEntry];
      // Keep last 200 entries
      return updated.length > 200 ? updated.slice(-200) : updated;
    });
  }, []);

  // Add system entry when participants join/leave
  useEffect(() => {
    // We watch participant count changes via a stable effect — simplified for clarity
  }, [participants.length]);

  // Watch speaking state per participant
  useEffect(() => {
    participants.forEach(p => {
      const wasStarted = speakingRef.current.has(p.sid);

      if (p.isSpeaking && !wasStarted) {
        speakingRef.current.set(p.sid, Date.now());
      } else if (!p.isSpeaking && wasStarted) {
        const startTime = speakingRef.current.get(p.sid)!;
        const durationMs = Date.now() - startTime;
        speakingRef.current.delete(p.sid);

        if (durationMs > 200) {  // filter out < 200ms blips
          addEntry({
            timestamp: startTime,
            identity: p.identity || p.sid.slice(0, 8),
            isLocal: p.sid === localParticipant?.sid,
            type: p.sid === localParticipant?.sid ? 'tx' : 'rx',
            durationMs,
          });
        }
      }
    });
  }, [participants, localParticipant, addEntry]);

  // Merge external entries
  useEffect(() => {
    if (externalEntries.length > 0) {
      setEntries(prev => {
        const ids = new Set(prev.map(e => e.id));
        const fresh = externalEntries.filter(e => !ids.has(e.id));
        return [...prev, ...fresh].sort((a, b) => a.timestamp - b.timestamp);
      });
    }
  }, [externalEntries]);

  // Auto-scroll to bottom when new entries appear (only if already at bottom)
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (isAtBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [entries]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    isAtBottomRef.current = el.scrollTop + el.clientHeight >= el.scrollHeight - 16;
  };

  const clearLog = () => setEntries([]);

  const allEntries = [...entries, ...externalEntries]
    .sort((a, b) => a.timestamp - b.timestamp)
    .filter((e, i, arr) => arr.findIndex(x => x.id === e.id) === i);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-700/50 flex-shrink-0">
        <span className="section-label">Radio Log</span>
        <div className="flex items-center gap-2">
          <span className="mono text-[9px] text-slate-600">{allEntries.length} events</span>
          <button
            onClick={clearLog}
            className="mono text-[9px] text-slate-600 hover:text-slate-400 transition-colors uppercase tracking-wider"
          >
            CLR
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto min-h-0"
      >
        {allEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-slate-700">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
            <span className="section-label">No transmissions yet</span>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/0">
            {allEntries.map(entry => (
              <LogRow key={entry.id} entry={entry} />
            ))}
          </div>
        )}
      </div>

      {/* Live indicator */}
      <div className="px-3 py-1.5 border-t border-slate-800/60 flex items-center gap-1.5 flex-shrink-0">
        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
        <span className="mono text-[9px] text-slate-600 tracking-widest uppercase">Live Recording</span>
      </div>
    </div>
  );
}