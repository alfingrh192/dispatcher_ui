import { useAppStore } from '../../stores/useAppStore';
import { MapTab } from '../tabs/MapTab';
import type { PTTState, ConnectionState } from '../../types';

interface TabContentAreaProps {
  roomName: string;
  pttState: PTTState;
  onPTTStateChange: (state: PTTState) => void;
  connectionState: ConnectionState;
}

export function TabContentArea(props: TabContentAreaProps) {
  // Dengarkan state activeTab dari global store untuk menentukan tab apa yang dirender
  const activeTab = useAppStore(state => state.activeTab);

  return (
    <div className="flex-1 flex overflow-hidden bg-slate-950 relative border-t border-slate-800/60">
      
      {/* ── MAP TAB ── */}
      {activeTab === 'map' && (
        <MapTab />
      )}

      {/* ── LOG TAB (WIP) ── */}
      {activeTab === 'log' && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <svg className="w-12 h-12 text-slate-700 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span className="mono text-[12px] text-slate-500 font-bold uppercase tracking-widest">
            System Event Log
          </span>
          <span className="mono text-[10px] text-slate-600 mt-1">Status: Standby / Module WIP</span>
        </div>
      )}

      {/* ── MESSAGES TAB (WIP) ── */}
      {activeTab === 'messages' && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <svg className="w-12 h-12 text-slate-700 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span className="mono text-[12px] text-slate-500 font-bold uppercase tracking-widest">
            Secure Messaging
          </span>
          <span className="mono text-[10px] text-slate-600 mt-1">Status: Standby / Module WIP</span>
        </div>
      )}

    </div>
  );
}