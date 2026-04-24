// ─────────────────────────────────────────────────────────────
// Talkgroup & Monitor Grid types
// ─────────────────────────────────────────────────────────────

export type TalkgroupPriority = 1 | 2 | 3;  // 1 = highest (merah), 2 (kuning), 3 (abu)

export interface Talkgroup {
  id: string;
  name: string;
  description?: string;
  priority: TalkgroupPriority;
  encrypted: boolean;
  memberCount: number;
  activeSpeakers: string[];  // array userId yang sedang transmit
  isBusy: boolean;           // shorthand: activeSpeakers.length > 0
  isFavorite: boolean;
  color?: string;            // warna kustom untuk marker di map
}

// Satu slot di monitor grid (null = kosong)
export type MonitorSlot = Talkgroup | null;

export type ScanMode =
  | 'off'                    // tidak ada audio
  | 'all'                    // semua slot yang terisi didengarkan
  | 'single';                // hanya 1 slot spesifik

export interface ScanConfig {
  mode: ScanMode;
  focusedSlotIndex?: number; // index 0-9, hanya relevan saat mode === 'single'
  // Priority interrupt: jika slot P1 transmit, semua lain di-mute otomatis
  priorityInterrupt: boolean;
}

// Persisted config per operator
export interface MonitorGridConfig {
  operatorId: string;
  slots: MonitorSlot[];      // array 10 elemen
  scanConfig: ScanConfig;
}

export const PRIORITY_COLOR: Record<TalkgroupPriority, string> = {
  1: '#ef4444',  // merah
  2: '#f59e0b',  // kuning
  3: '#6b7280',  // abu
};

export const PRIORITY_LABEL: Record<TalkgroupPriority, string> = {
  1: 'P1',
  2: 'P2',
  3: 'P3',
};

export const GRID_SIZE = 10;  // 5 kolom × 2 baris