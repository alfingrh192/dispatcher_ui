import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocalParticipant } from '@livekit/components-react';
import type { PTTState } from '../types';
import { useAppStore } from '../stores/useAppStore';

interface UsePTTOptions {
  /** Keyboard key to trigger PTT. Defaults to Space. */
  hotkey?: string;
  /** Prevent accidental double-trigger window (ms). Default 80ms. */
  debouncePressMs?: number;
  /** Callback when PTT state changes */
  onStateChange?: (state: PTTState) => void;
}

interface UsePTTReturn {
  pttState: PTTState;
  isMuted: boolean;
  startTransmit: () => void;
  stopTransmit: () => void;
  /** Bind to a button element for pointer events */
  buttonHandlers: {
    onPointerDown: (e: React.PointerEvent) => void;
    onPointerUp: (e: React.PointerEvent) => void;
    onPointerLeave: (e: React.PointerEvent) => void;
    onPointerCancel: (e: React.PointerEvent) => void;
  };
}

interface UsePTTOptions {
  onStateChange?: (state: PTTState) => void;
}

/**
 * Mission-Critical PTT Hook
 * Targets < 50ms visual feedback by using synchronous state updates
 * and bypassing React batching for the transmit flag.
 */
export function usePTT(options: UsePTTOptions = {}): UsePTTReturn {
  const { hotkey = ' ', debouncePressMs = 80, onStateChange } = options;
  const { localParticipant } = useLocalParticipant();

  const pttState = useAppStore(state => state.pttState);
  const setPTTState = useAppStore(state => state.setPttState);
  const transmittingRef = useRef(false);   // synchronous flag, no re-render lag
  const keyDownRef = useRef(false);        // prevent key-repeat
  const pointerDownRef = useRef(false);    // track pointer hold
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Mute tracking ─────────────────────────────────────────
  const [isMuted, setIsMuted] = useState(true);
  useEffect(() => {
    if (!localParticipant) return;
    const update = () => setIsMuted(!localParticipant.isMicrophoneEnabled);
    localParticipant.on('trackMuted', update);
    localParticipant.on('trackUnmuted', update);
    localParticipant.on('trackPublished', update);
    return () => {
      localParticipant.off('trackMuted', update);
      localParticipant.off('trackUnmuted', update);
      localParticipant.off('trackPublished', update);
    };
  }, [localParticipant]);

  // ── Core transmit logic ───────────────────────────────────
  const startTransmit = useCallback(() => {
    if (transmittingRef.current || !localParticipant) return;
    transmittingRef.current = true;

    // Set state synchronously in the same microtask tick
    setPTTState('transmitting');
    onStateChange?.('transmitting');

    // Unmute microphone immediately
    localParticipant.setMicrophoneEnabled(true).catch(console.error);
  }, [localParticipant, onStateChange]);

  const stopTransmit = useCallback(() => {
    if (!transmittingRef.current || !localParticipant) return;
    transmittingRef.current = false;

    setPTTState('idle');
    onStateChange?.('idle');

    // Re-mute immediately
    localParticipant.setMicrophoneEnabled(false).catch(console.error);
  }, [localParticipant, onStateChange]);

  // ── Keyboard events ───────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore key repeat, modifier combos, and input fields
      if (e.repeat || keyDownRef.current) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key !== hotkey) return;

      e.preventDefault();
      keyDownRef.current = true;

      // Clear any pending debounce
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        if (keyDownRef.current) startTransmit();
      }, debouncePressMs);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key !== hotkey) return;
      e.preventDefault();

      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }

      keyDownRef.current = false;
      stopTransmit();
    };

    // Failsafe: release on window blur (e.g., alt-tab during transmit)
    const handleBlur = () => {
      keyDownRef.current = false;
      pointerDownRef.current = false;
      stopTransmit();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [hotkey, debouncePressMs, startTransmit, stopTransmit]);

  // ── Pointer events (mouse & touch) ────────────────────────
  const buttonHandlers = {
    onPointerDown: (e: React.PointerEvent) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      pointerDownRef.current = true;
      startTransmit();
    },
    onPointerUp: (_e: React.PointerEvent) => {
      if (!pointerDownRef.current) return;
      pointerDownRef.current = false;
      stopTransmit();
    },
    onPointerLeave: (_e: React.PointerEvent) => {
      if (!pointerDownRef.current) return;
      pointerDownRef.current = false;
      stopTransmit();
    },
    onPointerCancel: (_e: React.PointerEvent) => {
      pointerDownRef.current = false;
      stopTransmit();
    },
  };

  return { pttState, isMuted, startTransmit, stopTransmit, buttonHandlers };
}