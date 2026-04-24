import clsx from 'clsx';
import { useMonitorStore } from '../../stores/useMonitorStore';
import { TalkgroupSlot } from './TalkgroupSlot';
import { EmptySlot } from '../shared/EmptySlot';
import type { Talkgroup } from '../../types/talkgroup.types';

export function MonitoredTalkgroups() {
  // Ambil state dan actions dari MonitorStore
  const slots = useMonitorStore((state) => state.slots);
  const scanConfig = useMonitorStore((state) => state.scanConfig);
  const addToSlot = useMonitorStore((state) => state.addToSlot);
  const toggleScanAll = useMonitorStore((state) => state.toggleScanAll);
  
  // Drag states untuk visual cues
  const setDragOverSlotIndex = useMonitorStore((state) => state.setDragOverSlotIndex);

  // ── Handlers untuk Drag and Drop ──
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault(); // Wajib agar onDrop bisa trigger
    e.dataTransfer.dropEffect = 'move'; // Harus 'move', bukan 'copy' — TalkgroupRow & TalkgroupSlot set effectAllowed='move'
    setDragOverSlotIndex(index);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOverSlotIndex(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    setDragOverSlotIndex(null);

    try {
      // Key harus 'talkgroupData' — sesuai yang di-set oleh TalkgroupRow.handleDragStart
      const data = e.dataTransfer.getData('talkgroupData');
      if (data) {
        const talkgroup: Talkgroup = JSON.parse(data);
        addToSlot(index, talkgroup);
      }
    } catch (error) {
      console.error('[Drop] Failed to parse talkgroup data:', error);
    }
  };
  

  return (
    <div className="h-[40%] min-h-[250px] border-b border-slate-700/50 flex flex-col bg-slate-950 relative overflow-hidden">
      {/* Grid Pattern Background */}
      <div 
        className="absolute inset-0 opacity-[0.02]" 
        style={{ backgroundImage: 'linear-gradient(rgba(6,182,212,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.5) 1px, transparent 1px)', backgroundSize: '32px 32px' }} 
      />

      {/* ── Header & Scanning Controls ── */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800/80 bg-slate-900/50 relative z-10 flex-shrink-0">
        <span className="section-label">MONITORED TALKGROUPS</span>
        
        {/* Toggle Scan Button */}
        <button 
          onClick={toggleScanAll}
          className={clsx(
            "flex items-center gap-2 px-2 py-1 rounded border transition-colors outline-none",
            scanConfig.mode === 'all' 
              ? "bg-cyan-500/20 border-cyan-500 text-cyan-400" 
              : "bg-slate-800 border-slate-700 text-slate-500 hover:text-slate-300"
          )}
          title="Toggle Global Scanning (Listen to all filled slots)"
        >
          <div className={clsx(
            "w-2 h-2 rounded-full",
            scanConfig.mode === 'all' ? "bg-cyan-400 animate-pulse" : "bg-slate-600"
          )} />
          <span className="mono text-[10px] font-bold tracking-widest uppercase">
            SCAN: {scanConfig.mode === 'all' ? 'ON' : 'OFF'}
          </span>
        </button>
      </div>

      {/* ── Main 10-Slot Grid ── */}
      <div className="flex-1 p-3 relative z-10 overflow-y-auto">
        <div className="grid grid-cols-5 grid-rows-2 gap-2 h-full min-h-[180px]">
          {slots.map((slot, index) => (
            <div 
              key={index}
              className="h-full relative"
              onDragOver={(e) => handleDragOver(e, index)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, index)}
            >
              {slot ? (
                <TalkgroupSlot index={index} talkgroup={slot} />
              ) : (
                <EmptySlot index={index} />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}