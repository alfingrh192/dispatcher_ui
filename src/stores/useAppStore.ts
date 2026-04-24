import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { Contact } from '../types/contact.types';
import type { Talkgroup } from '../types/talkgroup.types';
import type { SystemAlert } from '../types';
import type { LogEntry } from '../types/log.types';
import type { PTTState } from '../types';

// Tab aktif di content area bawah kanan
export type ActiveTab = 'map' | 'messages' | 'location_history' | 'log';

// Entity yang sedang dipilih (untuk context semua tab)
export type SelectedEntityType = 'contact' | 'talkgroup' | null;

export interface SelectedEntity {
  type: SelectedEntityType;
  id: string;
  label: string;
}

// Tab aktif di left panel
export type LeftTab = 'stars' | 'contacts' | 'talkgroups' | 'messages';

interface AppState {
  // ── Session ────────────────────────────────────────────────
  operatorIdentity: string;
  currentRoom: string;
  setSession: (identity: string, room: string) => void;

  // ── Left Panel ─────────────────────────────────────────────
  leftTab: LeftTab;
  setLeftTab: (tab: LeftTab) => void;

  // ── Content Area (kanan bawah) ─────────────────────────────
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;

  // ── Logs (Baru) ───────────────────────────────────────────
  logs: LogEntry[];
  addLogEntry: (entry: LogEntry) => void;
  clearLogs: () => void;

  // ── Selected Entity ────────────────────────────────────────
  // Entity yang "di-focus" → menentukan konten semua tab
  selectedEntity: SelectedEntity | null;
  selectContact: (contact: Contact) => void;
  selectTalkgroup: (talkgroup: Talkgroup) => void;
  clearSelection: () => void;

  // ── PTT Call Target ────────────────────────────────────────
  // Siapa yang sedang di-call saat PTT aktif
  pttTarget: { id: string; label: string; type: 'contact' | 'talkgroup' } | null;
  setPttTarget: (target: AppState['pttTarget']) => void;

  // ── System Alerts ──────────────────────────────────────────
  alerts: SystemAlert[];
  addAlert: (alert: Omit<SystemAlert, 'id' | 'timestamp'>) => void;
  dismissAlert: (id: string) => void;

  // ── Sidebar widths (bisa di-resize nanti) ─────────────────
  leftPanelWidth: number;
  setLeftPanelWidth: (w: number) => void;

  

  // ── Favorites (Baru) ──────────────────────────────────────
  updateContactFavorite: (id: string, isFavorite: boolean) => void;
  updateTalkgroupFavorite: (id: string, isFavorite: boolean) => void;

  // ── Talkgroups (Baru) ─────────────────────────────────────
  talkgroups: Record<string, Talkgroup>;
  setTalkgroups: (talkgroupsList: Talkgroup[]) => void;
  updateTalkgroupMembers: (id: string, memberCount: number) => void;
  updateTalkgroupSpeakers: (id: string, activeSpeakers: string[]) => void;

  // ── Contacts (Baru) ───────────────────────────────────────
  contacts: Record<string, Contact>;
  setContacts: (contactsList: Contact[]) => void;
  updateContactPresence: (id: string, presence: Contact['presence'], lastSeen?: number) => void;
  updateContactLocation: (id: string, location: Contact['lastLocation']) => void;

  // ── PTT
  pttState: 'idle' | 'transmitting' | 'receiving';
  setPttState: (state: 'idle' | 'transmitting' | 'receiving') => void;
}

export const useAppStore = create<AppState>()(
  devtools(
    (set, get) => ({
      // ── Session ──────────────────────────────────────────
      operatorIdentity: '',
      currentRoom: '',
      setSession: (identity, room) => set({ operatorIdentity: identity, currentRoom: room }),

      // ── Left Panel ────────────────────────────────────────
      leftTab: 'stars',
      setLeftTab: (tab) => set({ leftTab: tab }),

      // ── Content Tabs ─────────────────────────────────────
      activeTab: 'log',
      setActiveTab: (tab) => set({ activeTab: tab }),

      // ── Selected Entity ───────────────────────────────────
      selectedEntity: null,

      selectContact: (contact) => {
        set({
          selectedEntity: {
            type: 'contact',
            id: contact.id,
            label: contact.displayName,
          },
        });
      },

      selectTalkgroup: (talkgroup) => {
        set({
          selectedEntity: {
            type: 'talkgroup',
            id: talkgroup.id,
            label: talkgroup.name,
          },
        });
      },

      clearSelection: () => set({ selectedEntity: null }),

      // ── PTT Target ────────────────────────────────────────
      pttTarget: null,
      setPttTarget: (target) => set({ pttTarget: target }),
      pttState: 'idle',
      setPttState: (state) => set({ pttState: state }),

      // ── Alerts ───────────────────────────────────────────
      alerts: [],

      addAlert: (alert) => {
        const newAlert: SystemAlert = {
          ...alert,
          id: `alert-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          timestamp: Date.now(),
        };
        set((state) => ({ alerts: [...state.alerts, newAlert] }));

        // Auto-dismiss info alerts setelah 5 detik
        if (alert.severity === 'info') {
          setTimeout(() => get().dismissAlert(newAlert.id), 5000);
        }
      },

      dismissAlert: (id) =>
        set((state) => ({ alerts: state.alerts.filter((a) => a.id !== id) })),

      // ── Sidebar ───────────────────────────────────────────
      leftPanelWidth: 280,
      setLeftPanelWidth: (w) => set({ leftPanelWidth: Math.max(240, Math.min(400, w)) }),

      // ── Contacts (Baru) ───────────────────────────────────
      contacts: {},

      setContacts: (contactsList) => {
        const contactsMap = contactsList.reduce((acc, contact) => {
          acc[contact.id] = contact;
          return acc;
        }, {} as Record<string, Contact>);
        
        set({ contacts: contactsMap });
      },

      updateContactPresence: (id, presence, lastSeen) => {
        set((state) => {
          const contact = state.contacts[id];
          if (!contact) return state; // Abaikan jika kontak tidak ditemukan

          return {
            contacts: {
              ...state.contacts,
              [id]: { ...contact, presence, lastSeen: lastSeen ?? contact.lastSeen },
            },
          };
        });
      },

      updateContactLocation: (id, location) => {
        set((state) => {
          const contact = state.contacts[id];
          if (!contact) return state;

          return {
            contacts: {
              ...state.contacts,
              [id]: { ...contact, lastLocation: location },
            },
          };
        });
      },

      // ── Talkgroups (Baru) ─────────────────────────────────
      talkgroups: {},

      setTalkgroups: (talkgroupsList) => {
        const tgMap = talkgroupsList.reduce((acc, tg) => {
          acc[tg.id] = tg;
          return acc;
        }, {} as Record<string, Talkgroup>);
        set({ talkgroups: tgMap });
      },

      updateTalkgroupMembers: (id, memberCount) => {
        set((state) => {
          const tg = state.talkgroups[id];
          if (!tg) return state;

          return {
            talkgroups: {
              ...state.talkgroups,
              [id]: { ...tg, memberCount },
            },
          };
        });
      },

      updateTalkgroupSpeakers: (id, activeSpeakers) => {
        set((state) => {
          const tg = state.talkgroups[id];
          if (!tg) return state;

          // derives `isBusy` secara otomatis jika ada setidaknya 1 speaker
          const isBusy = activeSpeakers.length > 0;

          return {
            talkgroups: {
              ...state.talkgroups,
              [id]: { ...tg, activeSpeakers, isBusy },
            },
          };
        });
      },

      // ── Favorites (Baru) ──────────────────────────────────
      updateContactFavorite: (id, isFavorite) => {
        set((state) => {
          const contact = state.contacts[id];
          if (!contact) return state;

          return {
            contacts: {
              ...state.contacts,
              [id]: { ...contact, isFavorite },
            },
          };
        });
      },

      updateTalkgroupFavorite: (id, isFavorite) => {
        set((state) => {
          const tg = state.talkgroups[id];
          if (!tg) return state;

          return {
            talkgroups: {
              ...state.talkgroups,
              [id]: { ...tg, isFavorite },
            },
          };
        });
      },

      // ── Logs (Baru) ───────────────────────────────────────
      logs: [],

      addLogEntry: (entry) => {
        set((state) => {
          const updatedLogs = [...state.logs, entry];
          // Simpan maksimal 500 log terakhir di memory untuk performa
          return {
            logs: updatedLogs.length > 500 ? updatedLogs.slice(-500) : updatedLogs,
          };
        });
      },

      clearLogs: () => set({ logs: [] }),
    }),
    { name: 'AppStore' }
  )
);