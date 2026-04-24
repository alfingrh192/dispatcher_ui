import clsx from 'clsx';
import { ReactNode } from 'react';

export type ActionType = 'ptt' | 'msg' | 'gps' | 'star';

interface ActionButtonProps {
  type: ActionType;
  icon: ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  // Tambahkan Handler Pointer untuk PTT
  onPointerDown?: (e: React.PointerEvent) => void;
  onPointerUp?: (e: React.PointerEvent) => void;
  onPointerLeave?: (e: React.PointerEvent) => void;
  onPointerCancel?: (e: React.PointerEvent) => void;
  active?: boolean; 
  disabled?: boolean;
  title?: string;
}

export function ActionButton({ 
  type, 
  icon, 
  onClick, 
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  active, 
  disabled, 
  title 
}: ActionButtonProps) {
  const baseClasses = "flex items-center justify-center rounded p-1.5 transition-all duration-150 outline-none";
  
  const typeClasses = {
    ptt: active 
      ? 'bg-red-500/20 text-red-400 border border-red-500/50 animate-pulse shadow-[inset_0_0_10px_rgba(239,68,68,0.2)]' 
      : 'bg-slate-800 text-slate-400 hover:bg-emerald-500/20 hover:text-emerald-400 border border-transparent',
    msg: active
      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
      : 'bg-slate-800 text-slate-400 hover:bg-cyan-500/20 hover:text-cyan-400 border border-transparent',
    gps: active
      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
      : 'bg-slate-800 text-slate-400 hover:bg-blue-500/20 hover:text-blue-400 border border-transparent',
    star: active
      ? 'text-yellow-400 hover:text-yellow-300'
      : 'text-slate-600 hover:text-yellow-400/50',
  };

  return (
    <button
      // Handler Utama
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick(e);
        }
      }}
      // Handler Pointer untuk fungsi Press & Hold PTT
      onPointerDown={(e) => {
        if (onPointerDown) {
          e.stopPropagation();
          onPointerDown(e);
        }
      }}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerLeave}
      onPointerCancel={onPointerCancel}
      
      disabled={disabled}
      title={title}
      className={clsx(
        baseClasses,
        typeClasses[type],
        disabled && 'opacity-30 cursor-not-allowed hover:bg-slate-800 hover:text-slate-400'
      )}
    >
      {icon}
    </button>
  );
}