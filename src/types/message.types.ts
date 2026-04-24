// ─────────────────────────────────────────────────────────────
// Messaging types
// ─────────────────────────────────────────────────────────────

export type MessageType = 'text' | 'image' | 'document' | 'voice_note' | 'location';
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
export type ThreadType = 'contact' | 'talkgroup';

export interface Attachment {
  id: string;
  type: 'image' | 'document' | 'voice_note';
  filename: string;
  mimeType: string;
  sizeBytes: number;         // max 5MB = 5_242_880
  url: string;               // URL dari storage (MinIO / S3)
  thumbnailUrl?: string;     // hanya untuk image
  durationSec?: number;      // hanya untuk voice_note
  width?: number;            // hanya untuk image
  height?: number;           // hanya untuk image
}

export interface LocationShare {
  lat: number;
  lng: number;
  accuracy: number;
  address?: string;          // reverse geocoded
}

export interface Message {
  id: string;
  threadId: string;
  senderId: string;          // contact.identity
  senderName: string;
  senderInitials: string;
  isOutgoing: boolean;       // dikirim oleh dispatcher ini
  type: MessageType;
  text?: string;
  attachment?: Attachment;
  location?: LocationShare;
  status: MessageStatus;
  timestamp: number;         // unix ms
  editedAt?: number;
}

export interface Thread {
  id: string;                // format: "contact:{id}" atau "group:{id}"
  type: ThreadType;
  targetId: string;          // contactId atau talkgroupId
  targetName: string;
  targetInitials: string;
  lastMessage?: Pick<Message, 'text' | 'type' | 'timestamp' | 'senderName'>;
  unreadCount: number;
  isPinned: boolean;
}

// Upload state untuk file yang sedang dikirim
export interface UploadingFile {
  localId: string;           // temp ID sebelum server confirm
  file: File;
  progress: number;          // 0-100
  previewUrl?: string;       // object URL untuk preview
  error?: string;
}

// Validasi attachment
export const ATTACHMENT_LIMITS = {
  maxSizeBytes: 5 * 1024 * 1024,   // 5MB
  allowedImages: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  allowedDocs:   ['application/pdf'],
  allowedAudio:  ['audio/webm', 'audio/ogg', 'audio/mpeg', 'audio/mp4'],
} as const;