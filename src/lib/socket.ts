const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

// Secara otomatis mengonversi http:// -> ws:// dan https:// -> wss://
const WS_BASE = API_BASE.replace(/^http/, 'ws');

type EventCallback = (payload: any) => void;

class WebSocketClient {
  private socket: WebSocket | null = null;
  private url: string = '';
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 7; // Sekitar 2 menit total retry sebelum menyerah
  private baseDelayMs: number = 1000;
  private isIntentionalDisconnect: boolean = false;
  
  // Heartbeat configuration
  private pingInterval: ReturnType<typeof setInterval> | null = null;
  private pingTimeout: ReturnType<typeof setTimeout> | null = null;
  private readonly PING_INTERVAL_MS = 30000; // Kirim ping setiap 30 detik
  private readonly PONG_TIMEOUT_MS = 10000; // Tunggu pong maksimal 10 detik

  // Pub/Sub system
  private listeners: Map<string, Set<EventCallback>> = new Map();

  /**
   * Inisiasi koneksi ke server. Biasanya dipanggil setelah token LiveKit didapat.
   * Kita kirim identitas/token sebagai query param agar server bisa memvalidasi.
   */
  public connect(token: string, identity: string): void {
    if (this.socket && (this.socket.readyState === WebSocket.CONNECTING || this.socket.readyState === WebSocket.OPEN)) {
      console.warn('[WSS] Already connected or connecting.');
      return;
    }

    this.isIntentionalDisconnect = false;
    
    // Construct URL: ws://localhost:3000/ws?token=...&identity=...
    const wsUrl = new URL('/ws', WS_BASE);
    wsUrl.searchParams.set('token', token);
    wsUrl.searchParams.set('identity', identity);
    
    this.url = wsUrl.toString();
    this.establishConnection();
  }

  private establishConnection(): void {
    console.log(`[WSS] Connecting to ${this.url}...`);
    this.socket = new WebSocket(this.url);

    this.socket.onopen = this.handleOpen.bind(this);
    this.socket.onmessage = this.handleMessage.bind(this);
    this.socket.onclose = this.handleClose.bind(this);
    this.socket.onerror = this.handleError.bind(this);
  }

  /**
   * Tutup koneksi secara sengaja (saat operator logout/disconnect).
   */
  public disconnect(): void {
    this.isIntentionalDisconnect = true;
    this.stopHeartbeat();
    if (this.socket) {
      this.socket.close(1000, 'Client disconnected');
      this.socket = null;
    }
  }

  // ── Pub/Sub Methods ─────────────────────────────────────────

  public on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  public off(event: string, callback: EventCallback): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(callback);
      if (eventListeners.size === 0) {
        this.listeners.delete(event);
      }
    }
  }

  public send(event: string, payload: any = {}): void {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      const message = JSON.stringify({ event, payload });
      this.socket.send(message);
    } else {
      console.warn(`[WSS] Cannot send event '${event}'. Socket is not open.`);
      // TODO: Implement offline queue here if needed for mission-critical messaging
    }
  }

  private emit(event: string, payload: any): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(callback => {
        try {
          callback(payload);
        } catch (err) {
          console.error(`[WSS] Error in listener for event '${event}':`, err);
        }
      });
    }
  }

  // ── Connection Handlers ─────────────────────────────────────

  private handleOpen(): void {
    console.log('[WSS] Connected securely.');
    this.reconnectAttempts = 0;
    this.startHeartbeat();
    this.emit('system:connected', null);
  }

  private handleMessage(messageEvent: MessageEvent): void {
    try {
      const data = JSON.parse(messageEvent.data);
      
      // Handle Heartbeat (Pong)
      if (data.event === 'pong') {
        this.handlePong();
        return;
      }

      // Route event ke spesifik listeners
      if (data.event) {
        this.emit(data.event, data.payload);
      }
    } catch (err) {
      console.error('[WSS] Failed to parse incoming message:', err);
    }
  }

  private handleClose(event: CloseEvent): void {
    this.stopHeartbeat();
    this.emit('system:disconnected', { code: event.code, reason: event.reason });
    
    if (this.isIntentionalDisconnect) {
      console.log('[WSS] Connection closed intentionally.');
      return;
    }

    console.warn(`[WSS] Connection dropped (Code: ${event.code}). Initiating reconnect sequence...`);
    this.attemptReconnect();
  }

  private handleError(event: Event): void {
    console.error('[WSS] WebSocket error observed:', event);
    // onclose akan dipanggil otomatis setelah onerror oleh browser, 
    // jadi reconnect logic cukup ditangani di handleClose.
  }

  // ── Reconnection Logic (Exponential Backoff) ────────────────

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[WSS] Max reconnection attempts reached. Dispatcher must check network.');
      this.emit('system:reconnect_failed', null);
      return;
    }

    // Hitung delay: 1s, 2s, 4s, 8s, 16s, dst.
    const delay = this.baseDelayMs * Math.pow(2, this.reconnectAttempts);
    this.reconnectAttempts++;

    console.log(`[WSS] Reconnecting in ${delay}ms... (Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    
    setTimeout(() => {
      this.establishConnection();
    }, delay);
  }

  // ── Heartbeat Mechanism (Ping/Pong) ─────────────────────────

  private startHeartbeat(): void {
    this.stopHeartbeat(); // Clear existing
    this.pingInterval = setInterval(() => {
      this.sendPing();
    }, this.PING_INTERVAL_MS);
  }

  private stopHeartbeat(): void {
    if (this.pingInterval) clearInterval(this.pingInterval);
    if (this.pingTimeout) clearTimeout(this.pingTimeout);
    this.pingInterval = null;
    this.pingTimeout = null;
  }

  private sendPing(): void {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ event: 'ping' }));
      
      // Jika dalam 10 detik tidak ada jawaban 'pong', bunuh koneksi secara paksa
      this.pingTimeout = setTimeout(() => {
        console.warn('[WSS] Heartbeat timeout. Server is unreachable. Dropping connection...');
        this.socket?.close(); // Akan men-trigger handleClose dan memulai reconnect logic
      }, this.PONG_TIMEOUT_MS);
    }
  }

  private handlePong(): void {
    // Clear timeout kematian karena server merespon tepat waktu
    if (this.pingTimeout) {
      clearTimeout(this.pingTimeout);
      this.pingTimeout = null;
    }
  }
}

// Export sebagai Singleton agar state koneksi global dan tidak terduplikasi
export const wsClient = new WebSocketClient();