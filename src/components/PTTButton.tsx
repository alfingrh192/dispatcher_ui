import clsx from 'clsx';
import { usePTT } from '../hooks/usePTT';
import type { PTTState } from '../types';

interface PTTButtonProps {
  onStateChange?: (state: PTTState) => void;
  disabled?: boolean;
}

const PTT_LABELS: Record<PTTState, string> = {
  idle: 'PUSH TO TALK',
  transmitting: 'TRANSMITTING',
  receiving: 'RECEIVING',
};

const PTT_SUBLABELS: Record<PTTState, string> = {
  idle: 'Hold SPACE or Click & Hold',
  transmitting: 'Release to stop',
  receiving: 'Incoming transmission',
};

const ICON_PATHS: Record<PTTState, string> = {
  idle: 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z',
  transmitting: 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z',
  receiving: 'M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 012.828-2.828',
};

export function PTTButton({ onStateChange, disabled = false }: PTTButtonProps) {
  // Hanya mengambil state dan handler dari hook PTT
  const { pttState, buttonHandlers } = usePTT({ onStateChange });

  const isTransmitting = pttState === 'transmitting';
  const isReceiving = pttState === 'receiving';

  return (
    <div className="flex flex-col items-center gap-6 mt-8">
      {/* ── Main PTT Button ───────────────────────── */}
      <div className="relative">
        {/* Outer glow ring when active */}
        {(isTransmitting || isReceiving) && (
          <div className={clsx(
            'absolute inset-0 rounded-full',
            isTransmitting ? 'animate-ping opacity-20 bg-red-500' : 'animate-ping opacity-20 bg-green-500'
          )} style={{ transform: 'scale(1.15)' }} />
        )}

        <button
          {...buttonHandlers}
          disabled={disabled}
          aria-label={PTT_LABELS[pttState]}
          aria-pressed={isTransmitting}
          className={clsx(
            'ptt-btn rounded-full select-none outline-none relative z-10',
            'w-40 h-40', // Ukuran asli tombol raksasa
            'flex flex-col items-center justify-center gap-2',
            isTransmitting && 'ptt-transmit border-red-500 bg-red-500/10 shadow-[inset_0_0_20px_rgba(239,68,68,0.2)]',
            isReceiving && 'ptt-receive border-green-500 bg-green-500/10 shadow-[inset_0_0_20px_rgba(34,197,94,0.2)]',
            !isTransmitting && !isReceiving && 'ptt-idle border-slate-700 bg-slate-800/50 hover:bg-slate-800 hover:border-slate-500',
            disabled && 'opacity-40 cursor-not-allowed pointer-events-none'
          )}
        >
          {/* Ikon Tengah */}
          <svg
            className={clsx(
              'w-10 h-10 transition-all duration-75',
              isTransmitting && 'text-white scale-110',
              isReceiving && 'text-white',
              !isTransmitting && !isReceiving && 'text-slate-500'
            )}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={isTransmitting ? 2.5 : 1.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d={ICON_PATHS[pttState]} />
          </svg>

          <div className="text-center leading-tight">
            <div className={clsx(
              'font-display font-bold tracking-widest text-[11px] uppercase transition-colors',
              isTransmitting && 'text-white',
              isReceiving && 'text-white',
              !isTransmitting && !isReceiving && 'text-slate-400'
            )}>
              {PTT_LABELS[pttState]}
            </div>
          </div>

          {/* Transmit pulse rings */}
          {isTransmitting && (
            <>
              <div className="absolute inset-[-8px] rounded-full border border-red-500/40 animate-ping pointer-events-none" />
              <div className="absolute inset-[-16px] rounded-full border border-red-500/20 animate-ping pointer-events-none" style={{ animationDelay: '0.15s' }} />
            </>
          )}
        </button>
      </div>

      {/* ── Sub-label & Status Badges ──────────────── */}
      <div className="flex flex-col items-center gap-4">
        {/* Sub-label */}
        <p className={clsx(
          'mono text-[10px] tracking-wider transition-all duration-100 uppercase',
          isTransmitting && 'text-red-400 animate-pulse',
          isReceiving && 'text-green-400',
          !isTransmitting && !isReceiving && 'text-slate-600'
        )}>
          {PTT_SUBLABELS[pttState]}
        </p>

        {/* TX/RX status badges */}
        <div className="flex gap-3">
          <div className={clsx(
            'flex items-center gap-1.5 px-3 py-1 rounded border transition-colors',
            isTransmitting
              ? 'border-red-600 bg-red-950/50 text-red-400'
              : 'border-slate-800 bg-slate-900/50 text-slate-600'
          )}>
            <div className={clsx('w-1.5 h-1.5 rounded-full', isTransmitting ? 'bg-red-400 animate-pulse' : 'bg-slate-700')} />
            <span className="mono text-[10px] font-bold tracking-widest">TX</span>
          </div>
          <div className={clsx(
            'flex items-center gap-1.5 px-3 py-1 rounded border transition-colors',
            isReceiving
              ? 'border-green-600 bg-green-950/50 text-green-400'
              : 'border-slate-800 bg-slate-900/50 text-slate-600'
          )}>
            <div className={clsx('w-1.5 h-1.5 rounded-full', isReceiving ? 'bg-green-400 animate-pulse' : 'bg-slate-700')} />
            <span className="mono text-[10px] font-bold tracking-widest">RX</span>
          </div>
        </div>
      </div>
    </div>
  );
}