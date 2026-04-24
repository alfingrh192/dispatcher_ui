import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { MonitorSlot, ScanConfig, Talkgroup } from '../types/talkgroup.types';
import { GRID_SIZE } from '../types/talkgroup.types';

interface MonitorState {
  // ── Grid 10 slot ──────────────────────────────────────────
  slots: MonitorSlot[];                            // array 10 elemen
  addToSlot: (index: number, talkgroup: Talkgroup) => void;
  removeFromSlot: (index: number) => void;
  moveSlot: (fromIndex: number, toIndex: number) => void;
  clearAll: () => void;

  // ── Drag state (UI only, tidak di-persist) ────────────────
  draggingTalkgroupId: string | null;
  setDraggingTalkgroupId: (id: string | null) => void;
  dragOverSlotIndex: number | null;
  setDragOverSlotIndex: (index: number | null) => void;

  // ── Scanning ─────────────────────────────────────────────
  scanConfig: ScanConfig;
  setScanMode: (mode: ScanConfig['mode']) => void;
  setFocusedSlot: (index: number) => void;
  togglePriorityInterrupt: () => void;
  toggleScanAll: () => void;

  // ── Derived helpers ───────────────────────────────────────
  getFilledSlots: () => Array<{ index: number; talkgroup: Talkgroup }>;
  isSlotBusy: (index: number) => boolean;
  isTalkgroupInGrid: (talkgroupId: string) => boolean;
}

const defaultSlots: MonitorSlot[] = Array(GRID_SIZE).fill(null);

const defaultScanConfig: ScanConfig = {
  mode: 'all',
  focusedSlotIndex: undefined,
  priorityInterrupt: true,
};

export const useMonitorStore = create<MonitorState>()(
  devtools(
    persist(
      (set, get) => ({
        // ── Grid ───────────────────────────────────────────
        slots: defaultSlots,

        addToSlot: (index, talkgroup) => {
          if (index < 0 || index >= GRID_SIZE) return;
          set((state) => {
            const newSlots = [...state.slots];
            // Jika talkgroup sudah ada di slot lain, kosongkan dulu
            const existingIndex = newSlots.findIndex(
              (s) => s?.id === talkgroup.id
            );
            if (existingIndex !== -1) newSlots[existingIndex] = null;
            newSlots[index] = talkgroup;
            return { slots: newSlots };
          });
        },

        removeFromSlot: (index) => {
          set((state) => {
            const newSlots = [...state.slots];
            newSlots[index] = null;

            // Jika slot yang di-remove adalah focused slot, reset scan
            const newScan = { ...state.scanConfig };
            if (newScan.focusedSlotIndex === index) {
              newScan.mode = 'all';
              newScan.focusedSlotIndex = undefined;
            }
            return { slots: newSlots, scanConfig: newScan };
          });
        },

        moveSlot: (fromIndex, toIndex) => {
        if (fromIndex === toIndex) return;
        set((state) => {
            const newSlots = [...state.slots];
            const sourceTalkgroup = newSlots[fromIndex];
            
            // Logika Swap (Tukar posisi)
            newSlots[fromIndex] = newSlots[toIndex];
            newSlots[toIndex] = sourceTalkgroup;

            // Perbarui scan config jika slot yang dipindah sedang di-focus
            const newScan = { ...state.scanConfig };
            if (newScan.focusedSlotIndex === fromIndex) {
            newScan.focusedSlotIndex = toIndex;
            } else if (newScan.focusedSlotIndex === toIndex) {
            newScan.focusedSlotIndex = fromIndex;
            }

            return { slots: newSlots, scanConfig: newScan };
        });
        },

        clearAll: () =>
          set({ slots: defaultSlots, scanConfig: defaultScanConfig }),

        // ── Drag state ────────────────────────────────────
        draggingTalkgroupId: null,
        setDraggingTalkgroupId: (id) => set({ draggingTalkgroupId: id }),

        dragOverSlotIndex: null,
        setDragOverSlotIndex: (index) => set({ dragOverSlotIndex: index }),

        // ── Scanning ──────────────────────────────────────
        scanConfig: defaultScanConfig,

        setScanMode: (mode) =>
          set((state) => ({
            scanConfig: {
              ...state.scanConfig,
              mode,
              // Reset focusedSlotIndex jika bukan mode single
              focusedSlotIndex:
                mode === 'single' ? state.scanConfig.focusedSlotIndex : undefined,
            },
          })),

        setFocusedSlot: (index) =>
          set((state) => ({
            scanConfig: {
              ...state.scanConfig,
              mode: 'single',
              focusedSlotIndex: index,
            },
          })),

        togglePriorityInterrupt: () =>
          set((state) => ({
            scanConfig: {
              ...state.scanConfig,
              priorityInterrupt: !state.scanConfig.priorityInterrupt,
            },
          })),

          toggleScanAll: () =>
          set((state) => {
            const currentMode = state.scanConfig.mode;
            // Jika sedang OFF, nyalakan ke ALL. Jika ALL/SINGLE, matikan ke OFF.
            const newMode = currentMode === 'off' ? 'all' : 'off';
            
            return {
              scanConfig: {
                ...state.scanConfig,
                mode: newMode,
                // Reset slot yang di-focus saat mematikan/menyalakan ulang global scan
                focusedSlotIndex: undefined, 
              },
            };
          }),

        // ── Derived ───────────────────────────────────────
        getFilledSlots: () => {
          const { slots } = get();
          return slots.reduce<Array<{ index: number; talkgroup: Talkgroup }>>(
            (acc, slot, index) => {
              if (slot !== null) acc.push({ index, talkgroup: slot });
              return acc;
            },
            []
          );
        },

        isSlotBusy: (index) => {
          const slot = get().slots[index];
          return slot?.isBusy ?? false;
        },

        isTalkgroupInGrid: (talkgroupId) =>
          get().slots.some((s) => s?.id === talkgroupId),
      }),
      {
        name: 'wave5000-monitor-grid',   // localStorage key
        // Hanya persist slots dan scanConfig, bukan drag state
        partialize: (state) => ({
          slots: state.slots,
          scanConfig: state.scanConfig,
        }),
      }
    ),
    { name: 'MonitorStore' }
  )
);