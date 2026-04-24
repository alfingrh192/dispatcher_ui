import clsx from 'clsx';
import { useMonitorStore } from '../../stores/useMonitorStore';

interface EmptySlotProps {
  index: number;
}

export function EmptySlot({ index }: EmptySlotProps) {
  // Kita ambil state drag UI dari store Anda
  const dragOverSlotIndex = useMonitorStore(state => state.dragOverSlotIndex);
  const isDragOver = dragOverSlotIndex === index;

  return (
    <div className={clsx(
      "flex flex-col items-center justify-center h-full border border-dashed rounded transition-colors duration-200",
      isDragOver 
        ? "border-cyan-500 bg-cyan-950/30" // Nyala saat ada item ditarik di atasnya
        : "border-slate-700/50 bg-slate-900/20"
    )}>
      <span className="mono text-[10px] text-slate-600 mb-1">SLOT {index + 1}</span>
      <span className={clsx(
        "mono text-[9px] uppercase tracking-widest",
        isDragOver ? "text-cyan-400" : "text-slate-700"
      )}>
        {isDragOver ? 'Drop Here' : 'Drag Talkgroup'}
      </span>
    </div>
  );
}