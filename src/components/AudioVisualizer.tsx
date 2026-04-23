import { useEffect, useRef } from 'react';
import type { PTTState } from '../types';

interface AudioVisualizerProps {
  waveformData: Uint8Array | null;
  frequencyData: Uint8Array | null;
  level: number;
  pttState: PTTState;
  width?: number;
  height?: number;
}

const STATE_COLORS: Record<PTTState, { stroke: string; fill: string; glow: string }> = {
  idle: {
    stroke: '#334155',
    fill: 'rgba(51, 65, 85, 0.15)',
    glow: 'transparent',
  },
  transmitting: {
    stroke: '#ef4444',
    fill: 'rgba(239, 68, 68, 0.12)',
    glow: 'rgba(239, 68, 68, 0.25)',
  },
  receiving: {
    stroke: '#22c55e',
    fill: 'rgba(34, 197, 94, 0.12)',
    glow: 'rgba(34, 197, 94, 0.25)',
  },
};

export function AudioVisualizer({
  waveformData,
  level,
  pttState,
  width = 320,
  height = 64,
}: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);
  const smoothLevelRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const colors = STATE_COLORS[pttState];
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Smooth the level for visual stability
      smoothLevelRef.current += (level - smoothLevelRef.current) * 0.25;
      const smoothLevel = smoothLevelRef.current;

      // Background gradient
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, 'rgba(15, 23, 42, 0.8)');
      bg.addColorStop(1, 'rgba(2, 6, 23, 0.9)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Grid lines
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.3)';
      ctx.lineWidth = 0.5;
      for (let i = 1; i < 4; i++) {
        const y = (height / 4) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      if (waveformData && waveformData.length > 0) {
        // Waveform path
        const sliceWidth = width / waveformData.length;

        // Glow layer
        if (smoothLevel > 0.05) {
          ctx.shadowColor = colors.glow;
          ctx.shadowBlur = 12 * smoothLevel;
        }

        ctx.beginPath();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = colors.stroke;

        let x = 0;
        for (let i = 0; i < waveformData.length; i++) {
          const v = waveformData[i] / 128.0;
          const y = (v * height) / 2;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.lineTo(width, height / 2);
        ctx.stroke();

        // Fill under waveform
        ctx.shadowBlur = 0;
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        const fillGrad = ctx.createLinearGradient(0, 0, 0, height);
        fillGrad.addColorStop(0, colors.fill);
        fillGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = fillGrad;
        ctx.fill();

      } else {
        // Idle flatline
        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = colors.stroke;
        ctx.setLineDash([4, 8]);
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.shadowBlur = 0;
      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [waveformData, level, pttState, width, height]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width, height }}
        className="waveform-canvas rounded"
      />
      {/* Level meter bar at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800/80 rounded-b overflow-hidden">
        <div
          className="meter-fill h-full"
          style={{ width: `${Math.min(100, level * 120)}%` }}
        />
      </div>
    </div>
  );
}