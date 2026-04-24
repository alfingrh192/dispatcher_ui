import { useEffect, useRef, useCallback } from 'react';
import { useParticipants, useLocalParticipant } from '@livekit/components-react';
import { useAppStore } from '../stores/useAppStore';
import type { LogEntry } from '../types/log.types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

export function useCallLog() {
  const participants = useParticipants();
  const { localParticipant } = useLocalParticipant();
  
  // Zustand actions & state
  const addLogEntry = useAppStore((state) => state.addLogEntry);
  const currentRoom = useAppStore((state) => state.currentRoom);
  const operatorIdentity = useAppStore((state) => state.operatorIdentity);

  // sid -> startTime (menyimpan waktu mulai bicara per partisipan tanpa memicu re-render)
  const speakingRef = useRef<Map<string, number>>(new Map());

  // Fungsi untuk mengirim log PTT ke backend
  const pushLogToBackend = useCallback(async (entry: LogEntry) => {
    try {
      const response = await fetch(`${API_BASE}/api/logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });

      if (!response.ok) {
        console.warn('[useCallLog] Failed to persist log entry to backend.');
      }
    } catch (error) {
      console.error('[useCallLog] Error sending log to backend:', error);
    }
  }, []);

  // Memantau event speaking per partisipan LiveKit
  useEffect(() => {
    participants.forEach((p) => {
      const wasStarted = speakingRef.current.has(p.sid);

      // Partisipan mulai bicara
      if (p.isSpeaking && !wasStarted) {
        speakingRef.current.set(p.sid, Date.now());
      } 
      // Partisipan selesai bicara
      else if (!p.isSpeaking && wasStarted) {
        const startTime = speakingRef.current.get(p.sid)!;
        const durationMs = Date.now() - startTime;
        speakingRef.current.delete(p.sid);

        // Filter blips (< 200ms) untuk menghindari log spam dari noise
        if (durationMs > 200) {
          const isLocal = p.sid === localParticipant?.sid;
          const identity = p.identity || p.sid.slice(0, 8);

          // Construct standar LogEntry sesuai dengan log.types.ts
          const newEntry: LogEntry = {
            id: `log-ptt-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            eventType: 'ptt_call',
            timestamp: startTime,
            actorId: identity,
            actorName: identity, // Fallback, sebaiknya di mapping ke nama lengkap nanti
            isLocal: isLocal,
            targetId: currentRoom,
            targetName: currentRoom,
            targetType: 'talkgroup', // Default context adalah currentRoom/talkgroup
            callMeta: {
              durationMs,
              roomId: currentRoom,
            },
            acknowledged: false,
          };

          // 1. Simpan ke Global State (UI akan otomatis update)
          addLogEntry(newEntry);

          // 2. Kirim ke Server Backend
          pushLogToBackend(newEntry);
        }
      }
    });
  }, [participants, localParticipant, currentRoom, addLogEntry, pushLogToBackend]);

  // Hook ini bersifat headless (tidak me-return UI properties)
}