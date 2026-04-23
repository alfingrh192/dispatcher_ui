import { useCallback, useState, useEffect, useRef } from 'react';
import {
  LiveKitRoom,
  RoomAudioRenderer,
} from '@livekit/components-react';
import '@livekit/components-styles';

import { LoginScreen } from './components/LoginScreen';
import { DispatcherRoom } from './components/DispatcherRoom';
import { fetchToken, withRetry } from './lib/api';

// ─────────────────────────────────────────────────────────────
// Environment
// ─────────────────────────────────────────────────────────────
const LIVEKIT_URL = import.meta.env.VITE_LIVEKIT_URL ?? '';
const TOKEN_REFRESH_MS = Number(import.meta.env.VITE_TOKEN_REFRESH_MS ?? 3_000_000);

// ─────────────────────────────────────────────────────────────
// App State Machine
//  idle → connecting → connected → idle (on disconnect)
//                   ↘ error     → idle (on retry)
// ─────────────────────────────────────────────────────────────
type AppPhase = 'idle' | 'connecting' | 'connected' | 'error';

interface SessionState {
  phase: AppPhase;
  token: string | null;
  identity: string;
  room: string;
  error: string | null;
  tokenExpiresAt: number | null;
}

const initialSession: SessionState = {
  phase: 'idle',
  token: null,
  identity: '',
  room: '',
  error: null,
  tokenExpiresAt: null,
};

export default function App() {
  const [session, setSession] = useState<SessionState>(initialSession);
  const tokenRefreshRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // ── Connect: fetch token, enter connected phase ─────────────
  const handleConnect = useCallback(async (identity: string, room: string) => {
    // Cancel any in-flight request
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setSession(s => ({ ...s, phase: 'connecting', error: null, identity, room }));

    try {
      const resp = await withRetry(
        () => fetchToken({ room, identity }, abortRef.current?.signal),
        3,
        800
      );

      setSession(s => ({
        ...s,
        phase: 'connected',
        token: resp.token,
        tokenExpiresAt: resp.expiresAt,
        error: null,
      }));

      // Schedule token refresh at 90% of TTL
      const refreshIn = TOKEN_REFRESH_MS * 0.9;
      tokenRefreshRef.current = setTimeout(async () => {
        try {
          const refreshed = await fetchToken({ room, identity });
          setSession(s => ({
            ...s,
            token: refreshed.token,
            tokenExpiresAt: refreshed.expiresAt,
          }));
        } catch {
          // Non-fatal: LiveKit handles reconnect
          console.warn('Token refresh failed — room will handle reconnection');
        }
      }, refreshIn);

    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to connect to backend. Check that the server is running on port 3000.';

      setSession(s => ({ ...s, phase: 'error', error: message, token: null }));
    }
  }, []);

  // ── Disconnect ───────────────────────────────────────────────
  const handleDisconnect = useCallback(() => {
    if (tokenRefreshRef.current) clearTimeout(tokenRefreshRef.current);
    abortRef.current?.abort();
    setSession(initialSession);
  }, []);

  // ── Cleanup on unmount ────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (tokenRefreshRef.current) clearTimeout(tokenRefreshRef.current);
      abortRef.current?.abort();
    };
  }, []);

  // ── Validate env early ────────────────────────────────────────
  useEffect(() => {
    if (!LIVEKIT_URL || LIVEKIT_URL === 'wss://your-project.livekit.cloud') {
      console.error(
        '[WAVE5000] VITE_LIVEKIT_URL is not configured.\n' +
        'Copy .env.example to .env.local and fill in your LiveKit URL.'
      );
    }
  }, []);

  // ─────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────

  // Phase: idle or error → show login
  if (session.phase === 'idle' || session.phase === 'error') {
    return (
      <LoginScreen
        onConnect={handleConnect}
        isLoading={false}
        error={session.error}
      />
    );
  }

  // Phase: connecting → show login with spinner
  if (session.phase === 'connecting') {
    return (
      <LoginScreen
        onConnect={handleConnect}
        isLoading={true}
        error={null}
      />
    );
  }

  // Phase: connected → mount LiveKit room
  return (
    <LiveKitRoom
      serverUrl={LIVEKIT_URL}
      token={session.token ?? ''}
      connect={true}
      audio={true}
      video={false}
      // Start with mic muted — PTT controls it
      options={{
        publishDefaults: {
          audioPreset: {
            maxBitrate: 32_000,
          },
        },
        audioCaptureDefaults: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        // Disable simulcast for voice
        adaptiveStream: false,
        dynacast: false,
      }}
      onDisconnected={handleDisconnect}
      onError={(err) => {
        console.error('[LiveKit] Room error:', err);
        setSession(s => ({
          ...s,
          phase: 'error',
          error: `LiveKit connection error: ${err.message}`,
          token: null,
        }));
      }}
    >
      {/* Renders remote audio tracks automatically — no UI */}
      <RoomAudioRenderer />

      {/* Our dispatcher interface */}
      <DispatcherRoom
        roomName={session.room}
        identity={session.identity}
        onDisconnect={handleDisconnect}
      />
    </LiveKitRoom>
  );
}