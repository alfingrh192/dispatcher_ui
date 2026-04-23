import clsx from 'clsx';
import { usePTT } from '../hooks/usePTT';
import { useAudioLevel } from '../hooks/useAudioLevel';
import { AudioVisualizer } from './AudioVisualizer';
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
  const { pttState, buttonHandlers, isMuted } = usePTT({ onStateChange });
  const { level, waveformData, frequencyData } = useAudioLevel(pttState === 'transmitting');

  const isTransmitting = pttState === 'transmitting';
  const isReceiving = pttState === 'receiving';

  return (
    <div className="flex flex-col items-center gap-4">
      {/* ── Waveform Visualizer ───────────────────── */}
      <div className="ops-panel rounded-lg overflow-hidden w-full">
        <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-800/60">
          <span className="section-label">Mic Monitor</span>
          <div className="flex items-center gap-2">
            {isMuted && (
              <span className="mono text-[9px] text-amber-500 tracking-widest">MUTED</span>
            )}
            <div className={clsx(
              'w-1.5 h-1.5 rounded-full',
              isTransmitting ? 'bg-red-400 animate-pulse' : 'bg-slate-600'
            )} />
          </div>
        </div>
        <div className="p-2">
          <AudioVisualizer
            waveformData={waveformData}
            frequencyData={frequencyData}
            level={level}
            pttState={pttState}
            width={280}
            height={56}
          />
        </div>
        {/* Level readout */}
        <div className="px-3 pb-2 flex justify-between items-center">
          <span className="section-label">INPUT LEVEL</span>
          <div className="flex items-center gap-2">
            <div className="w-32 h-1.5 meter-bar rounded">
              <div
                className="meter-fill"
                style={{ width: `${Math.min(100, level * 110)}%` }}
              />
            </div>
            <span className="mono text-[10px] text-slate-500 w-6 text-right">
              {Math.round(level * 100)}
            </span>
          </div>
        </div>
      </div>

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
            'ptt-btn rounded-full select-none outline-none',
            'w-40 h-40',
            'flex flex-col items-center justify-center gap-2',
            isTransmitting && 'ptt-transmit',
            isReceiving && 'ptt-receive',
            !isTransmitting && !isReceiving && 'ptt-idle',
            disabled && 'opacity-40 cursor-not-allowed pointer-events-none'
          )}
        >
          {/* Corner notches on square wrapper */}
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
              'font-display font-bold tracking-widest text-[11px] uppercase',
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
              <div className="absolute inset-[-8px] rounded-full border border-red-500/40 animate-ping" />
              <div className="absolute inset-[-16px] rounded-full border border-red-500/20 animate-ping" style={{ animationDelay: '0.15s' }} />
            </>
          )}
        </button>
      </div>

      {/* Sub-label */}
      <div className="text-center">
        <p className={clsx(
          'mono text-[10px] tracking-wider transition-all duration-100',
          isTransmitting && 'text-red-400 animate-pulse',
          isReceiving && 'text-green-400',
          !isTransmitting && !isReceiving && 'text-slate-600'
        )}>
          {PTT_SUBLABELS[pttState]}
        </p>
      </div>

      {/* TX/RX status badges */}
      <div className="flex gap-3">
        <div className={clsx(
          'flex items-center gap-1.5 px-3 py-1 rounded border',
          isTransmitting
            ? 'border-red-600 bg-red-950/50 text-red-400'
            : 'border-slate-700 bg-slate-900/50 text-slate-600'
        )}>
          <div className={clsx('w-1.5 h-1.5 rounded-full', isTransmitting ? 'bg-red-400 animate-pulse' : 'bg-slate-600')} />
          <span className="mono text-[10px] font-bold tracking-widest">TX</span>
        </div>
        <div className={clsx(
          'flex items-center gap-1.5 px-3 py-1 rounded border',
          isReceiving
            ? 'border-green-600 bg-green-950/50 text-green-400'
            : 'border-slate-700 bg-slate-900/50 text-slate-600'
        )}>
          <div className={clsx('w-1.5 h-1.5 rounded-full', isReceiving ? 'bg-green-400 animate-pulse' : 'bg-slate-600')} />
          <span className="mono text-[10px] font-bold tracking-widest">RX</span>
        </div>
      </div>
    </div>
  );
}