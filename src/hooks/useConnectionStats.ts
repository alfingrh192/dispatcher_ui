import { useEffect, useRef, useState } from 'react';
import { useRoomContext } from '@livekit/components-react';
import { ConnectionQuality } from 'livekit-client';
import type { ConnectionStats } from '../types';

const PING_INTERVAL_MS = Number(import.meta.env.VITE_PING_INTERVAL_MS ?? 5000);

const initialStats: ConnectionStats = {
  latencyMs: null,
  jitterMs: null,
  packetLoss: null,
  uptime: 0,
  quality: 'unknown',
};

export function useConnectionStats(): ConnectionStats {
  const room = useRoomContext();
  const [stats, setStats] = useState<ConnectionStats>(initialStats);
  const connectedAtRef = useRef<number | null>(null);
  const uptimeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const statsIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!room) return;

    const startUptime = () => {
      connectedAtRef.current = Date.now();
      uptimeIntervalRef.current = setInterval(() => {
        if (connectedAtRef.current) {
          setStats(s => ({
            ...s,
            uptime: Math.floor((Date.now() - connectedAtRef.current!) / 1000),
          }));
        }
      }, 1000);
    };

    const pollStats = async () => {
      try {
        // LiveKit exposes getStats via RTCPeerConnection
        const engine = (room as unknown as { engine?: { publisher?: { pc?: RTCPeerConnection } } }).engine;
        const pc = engine?.publisher?.pc;
        if (!pc) return;

        const reports = await pc.getStats();
        let rttMs: number | null = null;
        let jitter: number | null = null;
        let packetsLost: number | null = null;
        let packetsReceived: number | null = null;

        reports.forEach((report) => {
          if (report.type === 'remote-inbound-rtp' && typeof report.roundTripTime === 'number') {
            rttMs = Math.round(report.roundTripTime * 1000);
          }
          if (report.type === 'inbound-rtp') {
            if (typeof report.jitter === 'number') {
              jitter = Math.round(report.jitter * 1000);
            }
            if (typeof report.packetsLost === 'number') {
              packetsLost = report.packetsLost;
            }
            if (typeof report.packetsReceived === 'number') {
              packetsReceived = report.packetsReceived;
            }
          }
        });

        const loss =
          packetsLost !== null && packetsReceived !== null && packetsReceived > 0
            ? Math.round((packetsLost / (packetsLost + packetsReceived)) * 100 * 10) / 10
            : null;

        const quality = rttMs === null
          ? 'unknown'
          : rttMs < 80
            ? 'excellent'
            : rttMs < 200
              ? 'good'
              : 'poor';

        setStats(s => ({
          ...s,
          latencyMs: rttMs,
          jitterMs: jitter,
          packetLoss: loss,
          quality,
        }));
      } catch {
        // Silent — stats are informational only
      }
    };

    // LiveKit room events
    room.on('connected', () => {
      startUptime();
      statsIntervalRef.current = setInterval(pollStats, PING_INTERVAL_MS);
      pollStats();
    });

    room.on('disconnected', () => {
      connectedAtRef.current = null;
      if (uptimeIntervalRef.current) clearInterval(uptimeIntervalRef.current);
      if (statsIntervalRef.current) clearInterval(statsIntervalRef.current);
      setStats(initialStats);
    });

    // Sync with connection quality events from LiveKit
    room.on('connectionQualityChanged', (quality: ConnectionQuality) => {
      const map: Record<ConnectionQuality, ConnectionStats['quality']> = {
        [ConnectionQuality.Excellent]: 'excellent',
        [ConnectionQuality.Good]: 'good',
        [ConnectionQuality.Poor]: 'poor',
        [ConnectionQuality.Unknown]: 'unknown',
        [ConnectionQuality.Lost]: 'poor',
      };
      setStats(s => ({ ...s, quality: map[quality] ?? 'unknown' }));
    });

    // If already connected when hook mounts
    if (room.state === 'connected' && !connectedAtRef.current) {
      startUptime();
      statsIntervalRef.current = setInterval(pollStats, PING_INTERVAL_MS);
      pollStats();
    }

    return () => {
      if (uptimeIntervalRef.current) clearInterval(uptimeIntervalRef.current);
      if (statsIntervalRef.current) clearInterval(statsIntervalRef.current);
    };
  }, [room]);

  return stats;
}

// ── Format uptime as HH:MM:SS ─────────────────────────────────
export function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
  const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${h}:${m}:${s}`;
}