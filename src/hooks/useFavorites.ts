import { useState, useCallback } from 'react';
import { useAppStore } from '../stores/useAppStore';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

export type FavoriteType = 'contact' | 'talkgroup';

export interface FavoriteItem {
  id: string;
  type: FavoriteType;
}

export function useFavorites() {
  const [isSyncing, setIsSyncing] = useState(false);

  // Zustand actions
  const updateContactFavorite = useAppStore((state) => state.updateContactFavorite);
  const updateTalkgroupFavorite = useAppStore((state) => state.updateTalkgroupFavorite);

  // 1. Fetch seluruh list favorit saat awal login
  const fetchFavorites = useCallback(async () => {
    setIsSyncing(true);
    try {
      const response = await fetch(`${API_BASE}/api/favorites`);
      if (!response.ok) throw new Error('Failed to fetch favorites');
      
      const favorites: FavoriteItem[] = await response.json();
      
      // Update global store berdasarkan data dari server
      favorites.forEach((fav) => {
        if (fav.type === 'contact') {
          updateContactFavorite(fav.id, true);
        } else if (fav.type === 'talkgroup') {
          updateTalkgroupFavorite(fav.id, true);
        }
      });
    } catch (err) {
      console.error('[useFavorites] Error fetching favorites:', err);
    } finally {
      setIsSyncing(false);
    }
  }, [updateContactFavorite, updateTalkgroupFavorite]);

  // 2. Tambahkan ke favorit (Optimistic Update)
  const addFavorite = useCallback(async (id: string, type: FavoriteType) => {
    // Optimistic UI Update: Langsung ubah state lokal agar UI merespons instan
    if (type === 'contact') updateContactFavorite(id, true);
    else updateTalkgroupFavorite(id, true);

    try {
      const response = await fetch(`${API_BASE}/api/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, type }),
      });

      if (!response.ok) throw new Error('Failed to save favorite to server');
    } catch (err) {
      console.error('[useFavorites] Rollback addFavorite:', err);
      // Rollback jika gagal
      if (type === 'contact') updateContactFavorite(id, false);
      else updateTalkgroupFavorite(id, false);
    }
  }, [updateContactFavorite, updateTalkgroupFavorite]);

  // 3. Hapus dari favorit (Optimistic Update)
  const removeFavorite = useCallback(async (id: string, type: FavoriteType) => {
    // Optimistic UI Update
    if (type === 'contact') updateContactFavorite(id, false);
    else updateTalkgroupFavorite(id, false);

    try {
      // Menggunakan query string atau body tergantung preferensi backend Anda
      const response = await fetch(`${API_BASE}/api/favorites?id=${id}&type=${type}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to remove favorite from server');
    } catch (err) {
      console.error('[useFavorites] Rollback removeFavorite:', err);
      // Rollback jika gagal
      if (type === 'contact') updateContactFavorite(id, true);
      else updateTalkgroupFavorite(id, true);
    }
  }, [updateContactFavorite, updateTalkgroupFavorite]);

  // Helper function untuk toggle
  const toggleFavorite = useCallback(async (id: string, type: FavoriteType, isCurrentlyFavorite: boolean) => {
    if (isCurrentlyFavorite) {
      await removeFavorite(id, type);
    } else {
      await addFavorite(id, type);
    }
  }, [addFavorite, removeFavorite]);

  return {
    fetchFavorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isSyncing,
  };
}