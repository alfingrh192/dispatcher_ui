// ─────────────────────────────────────────────────────────────
// Location & GPS tracking types
// ─────────────────────────────────────────────────────────────

export type TrackingMode = 'off' | 'contact' | 'talkgroup';

export interface LocationPoint {
  userId: string;            // contact.identity
  lat: number;
  lng: number;
  accuracy: number;          // meter
  altitude?: number;
  speed?: number;            // meter/second
  heading?: number;          // 0-360 derajat
  timestamp: number;         // unix ms
  batteryLevel?: number;     // 0-100
}

export interface LocationHistory {
  userId: string;
  displayName: string;
  points: LocationPoint[];
  startTime: number;
  endTime: number;
  totalDistanceMeters?: number;
}

export interface TrackingTarget {
  mode: TrackingMode;
  contactId?: string;        // jika mode === 'contact'
  talkgroupId?: string;      // jika mode === 'talkgroup'
  label: string;             // nama yang ditampilkan di map
}

// State posisi live semua user yang sedang di-track
export type LivePositions = Record<string, LocationPoint>; // key = userId

// Config interval update dari mobile client
export interface LocationConfig {
  intervalSec: number;       // 30–300 detik
  highAccuracy: boolean;
  backgroundEnabled: boolean;
}