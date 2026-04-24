// ─────────────────────────────────────────────────────────────
// Contact & Presence types
// ─────────────────────────────────────────────────────────────

export type PresenceStatus = 'available' | 'busy' | 'dnd' | 'offline' | 'on_duty' | 'off_duty';

export interface Contact {
  id: string;
  identity: string;          // LiveKit identity / username
  displayName: string;
  avatarInitials: string;    // e.g. "JD" dari "John Doe"
  role?: string;             // e.g. "Port Security", "Logistics"
  department?: string;
  presence: PresenceStatus;
  lastSeen?: number;         // unix ms
  isFavorite: boolean;
  deviceType?: 'android' | 'ios' | 'dispatch' | 'radio';
  // GPS
  hasLocationEnabled: boolean;
  lastLocation?: {
    lat: number;
    lng: number;
    accuracy: number;
    timestamp: number;
  };
}

export interface ContactGroup {
  id: string;
  name: string;
  members: string[];         // array of contact ids
}

// presence color mapping helper
export const PRESENCE_COLOR: Record<PresenceStatus, string> = {
  available:  '#22c55e',
  busy:       '#f59e0b',
  dnd:        '#ef4444',
  offline:    '#4b5563',
  on_duty:    '#06b6d4',
  off_duty:   '#6b7280',
};

export const PRESENCE_LABEL: Record<PresenceStatus, string> = {
  available:  'Available',
  busy:       'Busy',
  dnd:        'Do Not Disturb',
  offline:    'Offline',
  on_duty:    'On Duty',
  off_duty:   'Off Duty',
};