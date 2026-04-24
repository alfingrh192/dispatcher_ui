/**
 * hooks/useLocationHistory.ts
 *
 * Fetch history GPS satu user dari backend, manage replay state.
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { useLocationStore } from '../stores/useLocationStore';
import type { LocationHistory, LocationPoint } from '../types/location.types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

// Interval antar frame saat replay (ms)
const REPLAY_INTERVAL_MS = 600;

interface FetchHistoryOptions {
  userId: string;
  fromMs?: number;   // default: 24 jam lalu
  toMs?: number;     // default: sekarang
}

interface UseLocationHistoryReturn {
  history: LocationHistory | null;
  isLoading: boolean;
  error: string | null;
  fetchHistory: (opts: FetchHistoryOptions) => Promise<void>;
  // Replay controls
  replayIndex: number;
  isReplaying: boolean;
  currentPoint: LocationPoint | null;
  startReplay: () => void;
  pauseReplay: () => void;
  resetReplay: () => void;
  setReplayIndex: (i: number) => void;
  // Export
  exportCSV: () => void;
}

export function useLocationHistory(): UseLocationHistoryReturn {
  const {
    historyCache,
    setHistory,
    replayUserId,
    replayIndex,
    isReplaying,
    setReplayUser,
    setReplayIndex,
    setIsReplaying,
    stepReplay,
  } = useLocationStore();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const replayTimerRef            = useRef<ReturnType<typeof setInterval> | null>(null);

  // History yang sedang aktif (milik replayUserId)
  const history = replayUserId ? (historyCache[replayUserId] ?? null) : null;

  // Titik yang sedang ditampilkan saat ini
  const currentPoint = history?.points[replayIndex] ?? null;

  // ── Fetch dari backend ───────────────────────────────────────
  const fetchHistory = useCallback(async (opts: FetchHistoryOptions) => {
    const { userId, fromMs, toMs } = opts;
    const from = fromMs ?? Date.now() - 24 * 60 * 60 * 1000;
    const to   = toMs   ?? Date.now();

    setIsLoading(true);
    setError(null);

    try {
      const url = new URL(`/api/location-history/${userId}`, API_BASE);
      url.searchParams.set('from', from.toString());
      url.searchParams.set('to',   to.toString());

      const res = await fetch(url.toString(), { signal: AbortSignal.timeout(8000) });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data: { points: LocationPoint[]; displayName: string } = await res.json();

      // Hitung total jarak (approx haversine)
      let totalDistanceMeters = 0;
      for (let i = 1; i < data.points.length; i++) {
        totalDistanceMeters += haversineMeters(
          data.points[i - 1].lat, data.points[i - 1].lng,
          data.points[i].lat,     data.points[i].lng
        );
      }

      const locationHistory: LocationHistory = {
        userId,
        displayName:   data.displayName,
        points:        data.points,
        startTime:     data.points[0]?.timestamp ?? from,
        endTime:       data.points[data.points.length - 1]?.timestamp ?? to,
        totalDistanceMeters,
      };

      setHistory(userId, locationHistory);
      setReplayUser(userId);

    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch location history';
      setError(msg);

      // Fallback: buat mock data supaya map tetap bisa ditampilkan
      // TODO: hapus ini saat backend siap
      setHistory(userId, makeMockHistory(userId));
      setReplayUser(userId);
    } finally {
      setIsLoading(false);
    }
  }, [setHistory, setReplayUser]);

  // ── Replay controls ──────────────────────────────────────────
  const startReplay = useCallback(() => {
    if (!history || history.points.length === 0) return;
    // Kalau sudah di akhir, mulai dari awal
    if (replayIndex >= history.points.length - 1) {
      setReplayIndex(0);
    }
    setIsReplaying(true);
  }, [history, replayIndex, setReplayIndex, setIsReplaying]);

  const pauseReplay = useCallback(() => {
    setIsReplaying(false);
  }, [setIsReplaying]);

  const resetReplay = useCallback(() => {
    setIsReplaying(false);
    setReplayIndex(0);
  }, [setIsReplaying, setReplayIndex]);

  // Auto-advance saat isReplaying = true
  useEffect(() => {
    if (!isReplaying) {
      if (replayTimerRef.current) clearInterval(replayTimerRef.current);
      return;
    }
    replayTimerRef.current = setInterval(() => {
      stepReplay();
    }, REPLAY_INTERVAL_MS);

    return () => {
      if (replayTimerRef.current) clearInterval(replayTimerRef.current);
    };
  }, [isReplaying, stepReplay]);

  // ── Export CSV ───────────────────────────────────────────────
  const exportCSV = useCallback(() => {
    if (!history) return;

    const header = 'timestamp,lat,lng,accuracy,speed,heading,battery\n';
    const rows = history.points.map(p =>
      [
        new Date(p.timestamp).toISOString(),
        p.lat.toFixed(7),
        p.lng.toFixed(7),
        p.accuracy.toFixed(1),
        (p.speed ?? '').toString(),
        (p.heading ?? '').toString(),
        (p.batteryLevel ?? '').toString(),
      ].join(',')
    ).join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `location_history_${history.userId}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [history]);

  return {
    history,
    isLoading,
    error,
    fetchHistory,
    replayIndex,
    isReplaying,
    currentPoint,
    startReplay,
    pauseReplay,
    resetReplay,
    setReplayIndex,
    exportCSV,
  };
}

// ─────────────────────────────────────────────────────────────────
// Utilities
// ─────────────────────────────────────────────────────────────────

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R   = 6_371_000;
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Mock history untuk testing (hapus saat backend siap)
function makeMockHistory(userId: string): LocationHistory {
  // Pelabuhan Tanjung Priok, Jakarta sebagai center
  const centerLat = -6.1050;
  const centerLng = 106.8900;
  const count = 20;
  const now = Date.now();

  const points: LocationPoint[] = Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    const angle = t * Math.PI * 1.5;
    const r = 0.003 * t;
    return {
      userId,
      lat:          centerLat + Math.cos(angle) * r,
      lng:          centerLng + Math.sin(angle) * r,
      accuracy:     5 + Math.random() * 10,
      speed:        1 + Math.random() * 3,
      heading:      (angle * 180 / Math.PI) % 360,
      timestamp:    now - (count - i) * 3 * 60_000,   // tiap 3 menit
      batteryLevel: Math.max(10, 90 - i * 3),
    };
  });

  let dist = 0;
  for (let i = 1; i < points.length; i++) {
    dist += haversineMeters(points[i-1].lat, points[i-1].lng, points[i].lat, points[i].lng);
  }

  return {
    userId,
    displayName:         userId,
    points,
    startTime:           points[0].timestamp,
    endTime:             points[points.length - 1].timestamp,
    totalDistanceMeters: dist,
  };
}