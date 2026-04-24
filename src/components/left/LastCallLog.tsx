import { useAppStore } from '../../stores/useAppStore';
import clsx from 'clsx';

export function LastCallLog() {
  const logs = useAppStore(state => state.logs);

  // Ambil hanya log PTT, urutkan dari yang paling baru
  const recentCalls = [...logs]
    .filter(log => log.eventType === 'ptt_call')
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 50); // Tampilkan 50 terakhir saja di sidebar

  if (recentCalls.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <span className="mono text-[10px] uppercase tracking-widest text-slate-600">
          No Recent Calls
        </span>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-slate-900/30">
      <div className="flex-1 overflow-y-auto min-h-0">
        <div className="divide-y divide-slate-800/40">
          {recentCalls.map((call) => {
            const isTx = call.isLocal;
            
            // Format waktu sederhana (HH:MM:SS)
            const timeString = new Date(call.timestamp).toLocaleTimeString('en-US', {
              hour12: false,
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit'
            });

            return (
              <div key={call.id} className="flex items-center justify-between px-3 py-2 hover:bg-slate-800/40 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Ikon arah panah (TX merah keluar, RX hijau masuk) */}
                  <div className={clsx(
                    "flex-shrink-0 h-6 w-6 flex items-center justify-center rounded border",
                    isTx ? "bg-red-950/30 border-red-900/50 text-red-500" : "bg-green-950/30 border-green-900/50 text-green-500"
                  )}>
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isTx ? "M5 10l7-7m0 0l7 7m-7-7v18" : "M19 14l-7 7m0 0l-7-7m7 7V3"} />
                    </svg>
                  </div>
                  
                  <div className="flex flex-col min-w-0">
                    <span className="truncate font-bold text-[12px] text-slate-200">
                      {call.actorName}
                    </span>
                    <span className="truncate mono text-[9px] text-slate-500">
                      TO: {call.targetName}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end flex-shrink-0 ml-2">
                  <span className="mono text-[10px] text-slate-400">{timeString}</span>
                  <span className="mono text-[9px] text-slate-600">
                    {call.callMeta?.durationMs ? `${(call.callMeta.durationMs / 1000).toFixed(1)}s` : '0.0s'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}