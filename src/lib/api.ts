import type { TokenRequest, TokenResponse } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';
const TOKEN_REFRESH_MS = Number(import.meta.env.VITE_TOKEN_REFRESH_MS ?? 3_000_000);

// ── Token fetcher with retry logic ───────────────────────────
export async function fetchToken(
  req: TokenRequest,
  signal?: AbortSignal
): Promise<TokenResponse> {
  const url = new URL('/api/token', API_BASE);
  url.searchParams.set('room', req.room);
  url.searchParams.set('identity', req.identity);

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    signal,
  });

  if (!res.ok) {
    const body = await res.text().catch(() => 'Unknown error');
    throw new Error(`Token API error ${res.status}: ${body}`);
  }

  const data = await res.json();

  // Normalise – backend may return { token: "..." } or { accessToken: "..." }
  const token: string = data.token ?? data.accessToken ?? data.jwt;
  if (!token) throw new Error('Token API returned no token field');

  return {
    token,
    identity: req.identity,
    room: req.room,
    expiresAt: Date.now() + TOKEN_REFRESH_MS,
  };
}

// ── Backend health check ──────────────────────────────────────
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const url = new URL('/api/health', API_BASE);
    const res = await fetch(url.toString(), {
      method: 'GET',
      signal: AbortSignal.timeout(4000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ── Retry wrapper ─────────────────────────────────────────────
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  baseDelayMs = 1000
): Promise<T> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === maxAttempts) throw err;
      const delay = baseDelayMs * Math.pow(2, attempt - 1);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error('Max retries exceeded');
}