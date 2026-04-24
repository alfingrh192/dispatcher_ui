import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { Message, Thread, UploadingFile } from '../types/message.types';

interface MessageState {
  // ── Threads index ─────────────────────────────────────────
  threads: Record<string, Thread>;             // key = thread.id
  setThread: (thread: Thread) => void;
  updateThreadLastMessage: (threadId: string, msg: Message) => void;
  markThreadRead: (threadId: string) => void;
  getTotalUnread: () => number;

  // ── Messages per thread ───────────────────────────────────
  messages: Record<string, Message[]>;         // key = threadId
  setMessages: (threadId: string, msgs: Message[]) => void;
  appendMessage: (threadId: string, msg: Message) => void;
  updateMessageStatus: (threadId: string, msgId: string, status: Message['status']) => void;

  // ── Active thread ─────────────────────────────────────────
  activeThreadId: string | null;
  setActiveThreadId: (id: string | null) => void;

  // ── Upload queue ──────────────────────────────────────────
  uploadQueue: Record<string, UploadingFile>;  // key = localId
  addToUploadQueue: (file: UploadingFile) => void;
  updateUploadProgress: (localId: string, progress: number) => void;
  removeFromUploadQueue: (localId: string) => void;
}

export const useMessageStore = create<MessageState>()(
  devtools(
    (set, get) => ({
      // ── Threads ───────────────────────────────────────────
      threads: {},

      setThread: (thread) =>
        set((state) => ({
          threads: { ...state.threads, [thread.id]: thread },
        })),

      updateThreadLastMessage: (threadId, msg) =>
        set((state) => {
          const thread = state.threads[threadId];
          if (!thread) return {};
          return {
            threads: {
              ...state.threads,
              [threadId]: {
                ...thread,
                lastMessage: {
                  text:        msg.text,
                  type:        msg.type,
                  timestamp:   msg.timestamp,
                  senderName:  msg.senderName,
                },
                // Increment unread hanya jika bukan thread aktif dan bukan pesan outgoing
                unreadCount:
                  state.activeThreadId !== threadId && !msg.isOutgoing
                    ? thread.unreadCount + 1
                    : thread.unreadCount,
              },
            },
          };
        }),

      markThreadRead: (threadId) =>
        set((state) => {
          const thread = state.threads[threadId];
          if (!thread) return {};
          return {
            threads: {
              ...state.threads,
              [threadId]: { ...thread, unreadCount: 0 },
            },
          };
        }),

      getTotalUnread: () => {
        const { threads } = get();
        return Object.values(threads).reduce((sum, t) => sum + t.unreadCount, 0);
      },

      // ── Messages ──────────────────────────────────────────
      messages: {},

      setMessages: (threadId, msgs) =>
        set((state) => ({
          messages: { ...state.messages, [threadId]: msgs },
        })),

      appendMessage: (threadId, msg) =>
        set((state) => {
          const existing = state.messages[threadId] ?? [];
          // Cegah duplikat (bisa terjadi kalau echo dari WebSocket)
          if (existing.some((m) => m.id === msg.id)) return {};
          return {
            messages: {
              ...state.messages,
              [threadId]: [...existing, msg],
            },
          };
        }),

      updateMessageStatus: (threadId, msgId, status) =>
        set((state) => {
          const msgs = state.messages[threadId];
          if (!msgs) return {};
          return {
            messages: {
              ...state.messages,
              [threadId]: msgs.map((m) =>
                m.id === msgId ? { ...m, status } : m
              ),
            },
          };
        }),

      // ── Active thread ─────────────────────────────────────
      activeThreadId: null,
      setActiveThreadId: (id) => {
        set({ activeThreadId: id });
        // Auto mark as read saat thread dibuka
        if (id) get().markThreadRead(id);
      },

      // ── Upload queue ──────────────────────────────────────
      uploadQueue: {},

      addToUploadQueue: (file) =>
        set((state) => ({
          uploadQueue: { ...state.uploadQueue, [file.localId]: file },
        })),

      updateUploadProgress: (localId, progress) =>
        set((state) => {
          const file = state.uploadQueue[localId];
          if (!file) return {};
          return {
            uploadQueue: {
              ...state.uploadQueue,
              [localId]: { ...file, progress },
            },
          };
        }),

      removeFromUploadQueue: (localId) =>
        set((state) => {
          const { [localId]: _, ...rest } = state.uploadQueue;
          return { uploadQueue: rest };
        }),
    }),
    { name: 'MessageStore' }
  )
);