import clsx from 'clsx';
import { useAppStore } from '../../stores/useAppStore';
import { LeftPanelTabs } from './LeftPanelTabs';
import { StarsList } from './StarsList';
import { ContactsList } from './ContactsList';
import { TalkgroupsList } from './TalkgroupsList';
import { MessagesTab } from './MessagesTab';
import { LastCallLog } from './LastCallLog';
import { PTTButton } from '../PTTButton';

export function LeftPanel() {
  const leftTab = useAppStore(state => state.leftTab);
  
  // ── AMBIL DATA TARGET PTT SAAT INI ──
  const pttTarget = useAppStore(state => state.pttTarget);
  // Jika belum ada yang di-set khusus untuk PTT, fallback ke entity yang sedang di-select, atau 'NO TARGET'
  const activeTargetName = pttTarget?.label || 'NO TARGET';

  return (
    <aside className="w-[320px] flex-shrink-0 ops-panel border-r border-slate-700/50 flex flex-col overflow-hidden bg-slate-950 z-10">
      
      {/* ── Quick Group Call ── */}
      <div className="flex-shrink-0 p-3 border-b border-slate-800 bg-slate-900/40 flex flex-col items-center">
        
        <div className="flex items-center justify-between w-full mb-2">
          <span className="section-label flex items-center gap-1.5">
            <svg className="w-3 h-3 text-cyan-500" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
            </svg>
            QUICK CALL
          </span>
        </div>

        {/* ── LAYAR INDIKATOR TARGET CHANNEL ── */}
        <div className="w-full bg-slate-950/80 border border-slate-800/80 rounded py-1.5 px-3 mb-3 flex flex-col items-center text-center shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]">
          <span className="mono text-[8px] text-slate-500 tracking-widest mb-0.5">
            ACTIVE PTT
          </span>
          <span className={clsx(
            "mono text-[12px] font-bold truncate w-full uppercase tracking-wider transition-colors",
            activeTargetName !== 'NO TARGET' ? "text-cyan-400" : "text-slate-600"
          )}>
            {activeTargetName}
          </span>
        </div>
        
        {/* ── TOMBOL PTT ── */}
        {/* Anda bisa mengatur scale-[0.95] atau menghapusnya sesuai selera ukuran */}
        <div className="w-full flex justify-center -mt-1 mb-1 origin-top scale-[0.95] transition-transform">
          <PTTButton />
        </div>
      </div>

      {/* ── Tab Navigation Bar ── */}
      <LeftPanelTabs />

      {/* ── Dynamic Main List Area ── */}
      <div className="flex-1 overflow-hidden flex flex-col min-h-0 bg-slate-900/20">
        {leftTab === 'talkgroups' && <TalkgroupsList />}
        {leftTab === 'contacts' && <ContactsList />}
        {leftTab === 'stars' && <StarsList />}
        {leftTab === 'messages' && <MessagesTab />}
      </div>

      {/* ── Recent Calls (Fixed Bottom Area) ── */}
      <div className="h-48 border-t border-slate-700/50 flex flex-col flex-shrink-0 bg-slate-950">
        <div className="px-3 py-1.5 bg-slate-900/80 border-b border-slate-800 flex justify-between items-center flex-shrink-0">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
            <span className="section-label">RECENT CALLS</span>
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          <LastCallLog />
        </div>
      </div>
      
    </aside>
  );
}