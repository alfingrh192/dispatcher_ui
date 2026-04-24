import { useEffect, useState, useCallback } from 'react';
import { useAppStore } from '../stores/useAppStore';
import { wsClient } from '../lib/socket';
import type { Talkgroup } from '../types/talkgroup.types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

const MOCK_TALKGROUPS: Talkgroup[] = [
  { id: 'tg-1', name: 'ALPHA-COMMAND', priority: 1, encrypted: true, memberCount: 12, activeSpeakers: [], isBusy: false, isFavorite: true },
  { id: 'tg-2', name: 'BRAVO-SECURITY', priority: 1, encrypted: true, memberCount: 32, activeSpeakers: ['user-1'], isBusy: true, isFavorite: true },
  { id: 'tg-3', name: 'CHARLIE-LOGISTICS', priority: 2, encrypted: false, memberCount: 18, activeSpeakers: [], isBusy: false, isFavorite: false },
  { id: 'tg-4', name: 'DELTA-MEDICAL', priority: 1, encrypted: true, memberCount: 8, activeSpeakers: [], isBusy: false, isFavorite: false },
  { id: 'tg-5', name: 'ECHO-MAINTENANCE', priority: 3, encrypted: false, memberCount: 45, activeSpeakers: [], isBusy: false, isFavorite: false },
  { id: 'tg-6', name: 'FOXTROT-PORT-OPS', priority: 2, encrypted: false, memberCount: 22, activeSpeakers: ['user-2', 'user-3'], isBusy: true, isFavorite: true },
];

// Type payload internal untuk WebSocket event.
// Silakan sesuaikan jika struktur payload backend Anda berbeda.
interface MemberPayload {
  groupId: string;
  userId: string;
  memberCount: number;
}

interface BusyPayload {
  groupId: string;
  activeSpeakers: string[]; // array of userId
}

export function useTalkgroups() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Zustand bindings
  const talkgroupsMap = useAppStore((state) => state.talkgroups);
  const setTalkgroups = useAppStore((state) => state.setTalkgroups);
  const updateTalkgroupMembers = useAppStore((state) => state.updateTalkgroupMembers);
  const updateTalkgroupSpeakers = useAppStore((state) => state.updateTalkgroupSpeakers);

  // Derivasi data ke array untuk mempermudah render .map() di komponen UI
  const talkgroupsList = Object.values(talkgroupsMap);

  // 1. Initial HTTP Fetch
  const fetchTalkgroups = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/api/talkgroups`);
      if (!response.ok) {
        throw new Error(`Failed to fetch talkgroups: ${response.status}`);
      }
      
      const data: Talkgroup[] = await response.json();
      setTalkgroups(data);
    } catch (err) {
      // ── INJEKSI MOCK DATA DI SINI ──
      console.warn('[useTalkgroups] Backend belum siap. Menggunakan MOCK DATA.');
      setTalkgroups(MOCK_TALKGROUPS);
      // Jangan set error agar UI tidak menampilkan pesan error merah
      // setError(err instanceof Error ? err.message : 'Unknown error'); 
    } finally {
      setIsLoading(false);
    }
  }, [setTalkgroups]);

  // 2. WebSocket Listeners
  useEffect(() => {
    const handleMemberJoined = (payload: MemberPayload) => {
      // console.log(`[Talkgroup] ${payload.userId} joined ${payload.groupId}`);
      updateTalkgroupMembers(payload.groupId, payload.memberCount);
    };

    const handleMemberLeft = (payload: MemberPayload) => {
      // console.log(`[Talkgroup] ${payload.userId} left ${payload.groupId}`);
      updateTalkgroupMembers(payload.groupId, payload.memberCount);
    };

    const handleChannelBusy = (payload: BusyPayload) => {
      updateTalkgroupSpeakers(payload.groupId, payload.activeSpeakers);
    };

    // Pasang listeners
    wsClient.on('member_joined', handleMemberJoined);
    wsClient.on('member_left', handleMemberLeft);
    wsClient.on('channel_busy', handleChannelBusy);

    // Ambil data pertama kali saat mount
    fetchTalkgroups();

    // Cleanup: copot listeners saat komponen di-unmount
    return () => {
      wsClient.off('member_joined', handleMemberJoined);
      wsClient.off('member_left', handleMemberLeft);
      wsClient.off('channel_busy', handleChannelBusy);
    };
  }, [fetchTalkgroups, updateTalkgroupMembers, updateTalkgroupSpeakers]);

  // Expose helper untuk pencarian individual
  const getTalkgroup = useCallback((id: string) => talkgroupsMap[id], [talkgroupsMap]);

  return {
    talkgroups: talkgroupsList,
    talkgroupsMap,
    isLoading,
    error,
    getTalkgroup,
    refresh: fetchTalkgroups
  };
}