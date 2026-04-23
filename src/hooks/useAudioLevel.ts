import { useEffect, useRef, useState } from 'react';

interface UseAudioLevelReturn {
  level: number;          // 0–1 normalised RMS level
  frequencyData: Uint8Array | null;
  waveformData: Uint8Array | null;
  stream: MediaStream | null;
  isActive: boolean;
}

/**
 * Continuously samples audio level from the user's microphone.
 * Uses Web Audio API for accurate, low-latency metering.
 */
export function useAudioLevel(enabled: boolean): UseAudioLevelReturn {
  const [level, setLevel] = useState(0);
  const [frequencyData, setFrequencyData] = useState<Uint8Array | null>(null);
  const [waveformData, setWaveformData] = useState<Uint8Array | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const contextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!enabled) {
      // Smooth decay to zero when not transmitting
      setLevel(prev => {
        if (prev < 0.01) return 0;
        return prev * 0.85;
      });
      return;
    }

    let mounted = true;

    const setup = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            sampleRate: 48000,
          },
          video: false,
        });

        if (!mounted) {
          mediaStream.getTracks().forEach(t => t.stop());
          return;
        }

        streamRef.current = mediaStream;
        setStream(mediaStream);

        const ctx = new AudioContext({ sampleRate: 48000 });
        contextRef.current = ctx;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.6;
        analyserRef.current = analyser;

        const source = ctx.createMediaStreamSource(mediaStream);
        sourceRef.current = source;
        source.connect(analyser);

        const freqBuf = new Uint8Array(analyser.frequencyBinCount);
        const waveBuf = new Uint8Array(analyser.fftSize);

        const tick = () => {
          if (!mounted) return;

          analyser.getByteFrequencyData(freqBuf);
          analyser.getByteTimeDomainData(waveBuf);

          // RMS level calculation
          let sum = 0;
          for (let i = 0; i < waveBuf.length; i++) {
            const norm = (waveBuf[i] - 128) / 128;
            sum += norm * norm;
          }
          const rms = Math.sqrt(sum / waveBuf.length);

          setLevel(rms * 3.5);  // scale to 0-1 range for typical voice
          setFrequencyData(new Uint8Array(freqBuf));
          setWaveformData(new Uint8Array(waveBuf));

          animFrameRef.current = requestAnimationFrame(tick);
        };

        animFrameRef.current = requestAnimationFrame(tick);
      } catch (err) {
        console.warn('Microphone access denied or unavailable:', err);
      }
    };

    setup();

    return () => {
      mounted = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (sourceRef.current) sourceRef.current.disconnect();
      if (contextRef.current) contextRef.current.close();
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      setStream(null);
      setLevel(0);
      setFrequencyData(null);
      setWaveformData(null);
    };
  }, [enabled]);

  return {
    level: Math.min(1, level),
    frequencyData,
    waveformData,
    stream,
    isActive: enabled && level > 0.01,
  };
}