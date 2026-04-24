import { useEffect, useState, useCallback } from 'react';
import { useAppStore } from '../stores/useAppStore';
import { wsClient } from '../lib/socket';
import type { Contact, PresenceStatus } from '../types/contact.types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

export function useContacts() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Ambil state dan actions dari Zustand
  const contacts = useAppStore((state) => state.contacts);
  const setContacts = useAppStore((state) => state.setContacts);
  const updateContactPresence = useAppStore((state) => state.updateContactPresence);

  // Derivasi data: ubah Record menjadi Array untuk keperluan rendering List
  const contactsList = Object.values(contacts);

  // 1. Fetch data awal via HTTP
  const fetchContacts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/api/contacts`);
      if (!response.ok) {
        throw new Error(`Failed to fetch contacts: ${response.status}`);
      }
      
      const data: Contact[] = await response.json();
      setContacts(data);
    } catch (err) {
      console.error('[useContacts] Error fetching contacts:', err);
      setError(err instanceof Error ? err.message : 'Unknown error fetching contacts');
    } finally {
      setIsLoading(false);
    }
  }, [setContacts]);

  // 2. Setup WebSocket Listeners untuk real-time updates
  useEffect(() => {
    // Handler untuk event presence change
    const handlePresenceChange = (payload: { userId: string; status: PresenceStatus; lastSeen: number }) => {
      // console.log('[useContacts] Presence changed:', payload);
      updateContactPresence(payload.userId, payload.status, payload.lastSeen);
    };

    // Handler opsional jika user baru ditambahkan/dihapus saat session aktif
    const handleContactUpdated = (payload: Contact) => {
       // Kita re-fetch saja untuk keamanan, atau bisa update store langsung
       // Di sini kita pilih update store langsung untuk performa
       useAppStore.setState((state) => ({
           contacts: {
               ...state.contacts,
               [payload.id]: payload
           }
       }));
    }

    // Subscribe ke WebSocket event (menggunakan singleton wsClient dari Fase 0.4)
    wsClient.on('presence_changed', handlePresenceChange);
    wsClient.on('contact_updated', handleContactUpdated);

    // Initial fetch
    fetchContacts();

    // Cleanup: Unsubscribe saat komponen unmount
    return () => {
      wsClient.off('presence_changed', handlePresenceChange);
      wsClient.off('contact_updated', handleContactUpdated);
    };
  }, [fetchContacts, updateContactPresence]);

  // Expose helper methods jika komponen butuh fungsi spesifik
  const getContact = useCallback((id: string) => contacts[id], [contacts]);
  
  // Fungsi untuk update presence diri sendiri secara manual (jika diperlukan)
  const setMyPresence = useCallback(async (status: PresenceStatus) => {
      // Kirim via WS agar lebih cepat, atau via HTTP POST /api/presence
      wsClient.send('update_presence', { status });
  }, []);

  return {
    contacts: contactsList, // Array of contacts untuk di-map di UI
    contactsMap: contacts,  // Record object untuk O(1) lookup
    isLoading,
    error,
    getContact,
    setMyPresence,
    refresh: fetchContacts
  };
}