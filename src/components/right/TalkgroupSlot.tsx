import clsx from 'clsx';
import { useMonitorStore } from '../../stores/useMonitorStore';
import { useAppStore } from '../../stores/useAppStore';
import { usePTT } from '../../hooks/usePTT';
import { PRIORITY_COLOR, PRIORITY_LABEL, type Talkgroup } from '../../types/talkgroup.types';

interface TalkgroupSlotProps {
  index: number;
  talkgroup: Talkgroup;
}

export function TalkgroupSlot({ index, talkgroup }: TalkgroupSlotProps) {
  // ── 1. Store Monitors ──
  const removeFromSlot = useMonitorStore(state => state.removeFromSlot);
  const setFocusedSlot = useMonitorStore(state => state.setFocusedSlot);
  const scanConfig = useMonitorStore(state => state.scanConfig);
  const dragOverSlotIndex = useMonitorStore(state => state.dragOverSlotIndex);
  const moveSlot = useMonitorStore(state => state.moveSlot);
  const addToSlot = useMonitorStore(state => state.addToSlot);
  const setDragOverSlotIndex = useMonitorStore(state => state.setDragOverSlotIndex);
  
  // ── 2. Store App & Targets ──
  const setPttTarget = useAppStore(state => state.setPttTarget);
  // PASTIKAN BARIS INI ADA: Ambil data target saat ini
  const pttTarget = useAppStore(state => state.pttTarget); 

  // ── 3. PTT Hook & State ──
  const { pttState, buttonHandlers } = usePTT({});
  // SEKARANG BARIS INI AMAN KARENA pttState & pttTarget SUDAH DIDEKLARASIKAN DI ATASNYA
  const isTransmitting = pttState === 'transmitting' && pttTarget?.id === talkgroup.id;

  // ── 4. UI States ──

 // ── LOGIK DRAG UNTUK MOVE/SWAP ──
  const handleDragStart = (e: React.DragEvent) => {
    // Simpan informasi bahwa yang di-drag berasal dari INDEX slot tertentu
    e.dataTransfer.setData('sourceSlotIndex', index.toString());
    e.dataTransfer.setData('talkgroupData', JSON.stringify(talkgroup));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverSlotIndex(null);
    
    // 1. Cek apakah ini perpindahan antar slot (Move)
    const sourceSlotIndexStr = e.dataTransfer.getData('sourceSlotIndex');
    
    // 2. Cek apakah ini drag baru dari list kiri (Add)
    const talkgroupDataStr = e.dataTransfer.getData('talkgroupData');

    if (sourceSlotIndexStr !== "") {
        // EKSEKUSI MOVE/SWAP
        const fromIndex = parseInt(sourceSlotIndexStr);
        if (fromIndex !== index) {
        moveSlot(fromIndex, index);
        }
    } else if (talkgroupDataStr) {
        // EKSEKUSI ADD DARI LIST
        try {
        const tg = JSON.parse(talkgroupDataStr);
        addToSlot(index, tg);
        } catch (err) {
        console.error("Gagal parsing data drop:", err);
        }
    }
  };
  const isDragOver = dragOverSlotIndex === index;
  const isFocused = scanConfig.mode === 'single' && scanConfig.focusedSlotIndex === index;
  const isScanning = scanConfig.mode === 'all' || isFocused;
  
  const prioColor = PRIORITY_COLOR[talkgroup.priority];

  

return (
    <div 
      // ── KRUSIAL: Tambahkan 5 atribut ini ──
      draggable={true} 
      onDragStart={handleDragStart}
      onDragOver={(e) => {
        e.preventDefault(); // Wajib agar drop berfungsi
        e.dataTransfer.dropEffect = 'move'; // Harus cocok dengan effectAllowed='move'
        if (dragOverSlotIndex !== index) setDragOverSlotIndex(index);
      }}
      onDragLeave={() => setDragOverSlotIndex(null)}
      onDrop={handleDrop}
      // ──────────────────────────────────────
      className={clsx(
        "relative flex flex-col h-full rounded border transition-all overflow-hidden cursor-grab active:cursor-grabbing",
        isFocused ? "border-cyan-500 bg-cyan-950/20" : 
        isDragOver ? "border-amber-500 bg-amber-950/30" : 
        talkgroup.isBusy ? "border-amber-700/50 bg-slate-900/60" : "border-slate-700/50 bg-slate-900/40"
      )}
    >
      {talkgroup.isBusy && (
        <div className="absolute inset-0 bg-amber-500/5 animate-pulse pointer-events-none" />
      )}

      {/* ── Header Slot ── */}
      <div className="flex items-center justify-between px-2 py-1.5 border-b border-slate-800/60 bg-slate-900/80">
        <div className="flex items-center gap-1.5 min-w-0">
          <div 
            className="flex-shrink-0 flex h-4 w-4 items-center justify-center rounded-sm font-mono text-[8px] font-bold text-slate-950"
            style={{ backgroundColor: prioColor }}
          >
            {PRIORITY_LABEL[talkgroup.priority]}
          </div>
          <span className={clsx(
            "truncate font-bold text-[11px] uppercase tracking-wide",
            isFocused ? "text-cyan-400" : "text-slate-300"
          )}>
            {talkgroup.name}
          </span>
        </div>

        <button 
          // Stop propagation agar klik remove tidak mentrigger drag
          onMouseDown={(e) => e.stopPropagation()} 
          onClick={(e) => {
            e.stopPropagation();
            removeFromSlot(index);
          }}
          className="flex-shrink-0 text-slate-600 hover:text-red-400 transition-colors outline-none relative z-20"
          title="Remove from Grid"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* ── Body Slot ── */}
      {/* Gunakan onPointerDown stopPropagation agar interaksi tombol PTT tidak bentrok dengan drag */}
      <div className="flex-1 flex items-center justify-between px-2 p-1.5 relative z-10" onPointerDown={(e) => e.stopPropagation()}>
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <div className={clsx(
              "w-1.5 h-1.5 rounded-full flex-shrink-0",
              talkgroup.isBusy ? "bg-amber-400 animate-pulse" : "bg-slate-600"
            )} />
            <span className={clsx(
              "mono text-[9px] font-bold tracking-widest uppercase truncate max-w-[70px]",
              talkgroup.isBusy ? "text-amber-400" : "text-slate-500"
            )}>
              {talkgroup.isBusy 
                ? (talkgroup.activeSpeakers?.[0] || 'ACTIVE') 
                : 'CLEAR'}
            </span>
          </div>
          <span className="mono text-[9px] text-slate-500 mt-0.5">
            {talkgroup.memberCount} OPR
          </span>
        </div>

        <div className="flex items-center gap-1">
          {/* 1. Tombol Focus / Listen */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setFocusedSlot(index);
            }}
            className={clsx(
              "flex items-center justify-center p-1.5 rounded border transition-colors outline-none",
              isFocused ? "bg-cyan-500/20 border-cyan-500 text-cyan-400" : "bg-slate-800 border-slate-700 text-slate-500 hover:bg-slate-700 hover:text-cyan-400"
            )}
            title={isFocused ? "Listening Exclusively (Solo)" : "Focus & Listen"}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 012.828-2.828" />
            </svg>
          </button>

          {/* 2. Tombol PTT Slot */}
          <button
            onPointerDown={(e) => {
              e.stopPropagation(); // Mencegah drag terpicu saat ingin PTT
              setPttTarget({ id: talkgroup.id, label: talkgroup.name, type: 'talkgroup' });
              if (buttonHandlers.onPointerDown) buttonHandlers.onPointerDown(e);
            }}
            onPointerUp={buttonHandlers.onPointerUp}
            onPointerLeave={buttonHandlers.onPointerLeave}
            onPointerCancel={buttonHandlers.onPointerCancel}
            className={clsx(
              "flex items-center justify-center p-1.5 rounded border transition-all outline-none cursor-pointer active:scale-95",
              isTransmitting ? "bg-red-500/20 border-red-500 text-red-400 shadow-[inset_0_0_10px_rgba(239,68,68,0.3)] animate-pulse" :
              talkgroup.isBusy ? "bg-amber-500/20 border-amber-500 text-amber-400" : 
              "bg-slate-800 border-slate-700 text-slate-400 hover:bg-emerald-500/20 hover:text-emerald-400 hover:border-emerald-500/50"
            )}
            title="Press & Hold to Talk"
          >
            <span className="mono text-[8px] font-bold tracking-widest mr-0.5">
               {isTransmitting ? 'TX' : 'PTT'}
            </span>
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Status Bar / Progress Indicator ── */}
      <div className="h-0.5 w-full bg-slate-900/50 absolute bottom-0 left-0">
        <div className={clsx(
          "h-full transition-all duration-300",
          isScanning ? "bg-cyan-500" : "bg-slate-700",
          talkgroup.isBusy && "bg-amber-400"
        )} style={{ width: isScanning ? '100%' : '30%' }} /> 
      </div>
    </div>
  );
}