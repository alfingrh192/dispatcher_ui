// ─────────────────────────────────────────────────────────────
// Activity Log types
// ─────────────────────────────────────────────────────────────

export type LogEventType =
  | 'ptt_call'               // PTT call selesai
  | 'message_sent'           // pesan teks dikirim
  | 'message_received'       // pesan teks diterima
  | 'file_shared'            // file/gambar/voice note
  | 'location_update'        // update GPS diterima
  | 'member_joined'          // user masuk talkgroup
  | 'member_left'            // user keluar talkgroup
  | 'conn_established'       // koneksi ke LiveKit berhasil
  | 'conn_dropped'           // koneksi terputus
  | 'scan_started'           // scanning diaktifkan
  | 'scan_stopped';          // scanning dimatikan

export type LogFilterType = 'all' | 'calls' | 'messages' | 'location' | 'system';

// Mapping event → filter category
export const LOG_EVENT_CATEGORY: Record<LogEventType, LogFilterType> = {
  ptt_call:           'calls',
  message_sent:       'messages',
  message_received:   'messages',
  file_shared:        'messages',
  location_update:    'location',
  member_joined:      'system',
  member_left:        'system',
  conn_established:   'system',
  conn_dropped:       'system',
  scan_started:       'system',
  scan_stopped:       'system',
};

export interface CallMeta {
  durationMs: number;
  roomId: string;
  codec?: string;
  avgLatencyMs?: number;
  packetLoss?: number;
}

export interface FileMeta {
  filename: string;
  sizeBytes: number;
  mimeType: string;
  url: string;
}

export interface LogEntry {
  id: string;
  eventType: LogEventType;
  timestamp: number;         // unix ms
  // Siapa yang melakukan aksi
  actorId: string;           // contact.identity
  actorName: string;
  isLocal: boolean;          // true jika dispatcher ini yang melakukan
  // Target (bisa kontak atau talkgroup)
  targetId?: string;
  targetName?: string;
  targetType?: 'contact' | 'talkgroup';
  // Detail tambahan per event type
  callMeta?: CallMeta;       // untuk ptt_call
  fileMeta?: FileMeta;       // untuk file_shared
  messagePreview?: string;   // 50 char pertama untuk message events
  // UI
  acknowledged: boolean;
}