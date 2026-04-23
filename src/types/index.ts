// ── Operational Status Types ──────────────────────────────────
export type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error' | 'reconnecting';

export type PTTState = 'idle' | 'transmitting' | 'receiving';

export interface TokenResponse {
  token: string;
  identity: string;
  room: string;
  expiresAt: number;
}

export interface TokenRequest {
  room: string;
  identity: string;
}

// ── Participant / Member types ────────────────────────────────
export interface DispatcherParticipant {
  sid: string;
  identity: string;
  name?: string;
  isSpeaking: boolean;
  audioLevel: number; // 0–1
  isLocal: boolean;
  joinedAt: number;
  connectionQuality?: 'excellent' | 'good' | 'poor' | 'unknown';
}

// ── Connection Monitor ────────────────────────────────────────
export interface ConnectionStats {
  latencyMs: number | null;
  jitterMs: number | null;
  packetLoss: number | null; // percentage 0–100
  uptime: number;           // seconds since connected
  quality: 'excellent' | 'good' | 'poor' | 'unknown';
}

// ── Talkgroup Channel ─────────────────────────────────────────
export interface TalkgroupChannel {
  id: string;
  name: string;
  description?: string;
  priority: 1 | 2 | 3;   // 1 = highest
  encrypted: boolean;
  memberCount: number;
}

// ── System Alerts ─────────────────────────────────────────────
export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface SystemAlert {
  id: string;
  severity: AlertSeverity;
  message: string;
  timestamp: number;
  dismissible: boolean;
}

// ── Audio Visualizer ──────────────────────────────────────────
export interface AudioVisualizerProps {
  stream: MediaStream | null;
  isActive: boolean;
  mode: 'waveform' | 'bar';
  width?: number;
  height?: number;
}