import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type {
  LocationPoint,
  LocationHistory,
  LivePositions,
  TrackingTarget,
} from '../types/location.types';

interface LocationState {
  // ── Live positions (real-time dari WebSocket) ─────────────
  livePositions: LivePositions;                // key = userId
  updatePosition: (point: LocationPoint) => void;
  removePosition: (userId: string) => void;
  getPosition: (userId: string) => LocationPoint | undefined;

  // ── Tracking target ───────────────────────────────────────
  // Siapa yang sedang di-track di MapTab
  trackingTarget: TrackingTarget | null;
  setTrackingTarget: (target: TrackingTarget | null) => void;

  // ── Location history cache ────────────────────────────────
  historyCache: Record<string, LocationHistory>;  // key = userId
  setHistory: (userId: string, history: LocationHistory) => void;
  clearHistory: (userId: string) => void;

  // ── History replay state ──────────────────────────────────
  replayUserId: string | null;
  replayIndex: number;
  isReplaying: boolean;
  setReplayUser: (userId: string | null) => void;
  setReplayIndex: (index: number) => void;
  setIsReplaying: (playing: boolean) => void;
  stepReplay: () => void;    // advance 1 step
}

export const useLocationStore = create<LocationState>()(
  devtools(
    (set, get) => ({
      // ── Live positions ────────────────────────────────────
      livePositions: {},

      updatePosition: (point) =>
        set((state) => ({
          livePositions: {
            ...state.livePositions,
            [point.userId]: point,
          },
        })),

      removePosition: (userId) =>
        set((state) => {
          const { [userId]: _, ...rest } = state.livePositions;
          return { livePositions: rest };
        }),

      getPosition: (userId) => get().livePositions[userId],

      // ── Tracking target ───────────────────────────────────
      trackingTarget: null,
      setTrackingTarget: (target) => set({ trackingTarget: target }),

      // ── History cache ─────────────────────────────────────
      historyCache: {},

      setHistory: (userId, history) =>
        set((state) => ({
          historyCache: { ...state.historyCache, [userId]: history },
        })),

      clearHistory: (userId) =>
        set((state) => {
          const { [userId]: _, ...rest } = state.historyCache;
          return { historyCache: rest };
        }),

      // ── Replay ───────────────────────────────────────────
      replayUserId: null,
      replayIndex: 0,
      isReplaying: false,

      setReplayUser: (userId) =>
        set({ replayUserId: userId, replayIndex: 0, isReplaying: false }),

      setReplayIndex: (index) => set({ replayIndex: index }),

      setIsReplaying: (playing) => set({ isReplaying: playing }),

      stepReplay: () => {
        const { replayUserId, replayIndex, historyCache } = get();
        if (!replayUserId) return;
        const history = historyCache[replayUserId];
        if (!history) return;
        const nextIndex = replayIndex + 1;
        if (nextIndex >= history.points.length) {
          // Selesai
          set({ isReplaying: false, replayIndex: history.points.length - 1 });
        } else {
          set({ replayIndex: nextIndex });
        }
      },
    }),
    { name: 'LocationStore' }
  )
);