import { WS_RECONNECT_DELAY_MS, WS_MAX_RECONNECT_ATTEMPTS } from '@/constants/app.constants';
import { WS_EVENTS, type WSEvent, type WSMessage } from './ws.events';

type EventHandler<T = unknown> = (data: T) => void;
type EventMap = Map<WSEvent, Set<EventHandler>>;

class PAHALWebSocketClient {
  private ws: WebSocket | null = null;
  private url: string = '';
  private token: string | null = null;
  private eventHandlers: EventMap = new Map();
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private isConnecting = false;
  private shouldReconnect = true;

  connect(url: string, token: string): void {
    this.url = url;
    this.token = token;
    this.shouldReconnect = true;
    this._connect();
  }

  private _connect(): void {
    if (this.isConnecting || this.ws?.readyState === WebSocket.OPEN) return;

    this.isConnecting = true;
    const wsUrl = `${this.url}?token=${this.token}`;

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this._emit(WS_EVENTS.CONNECT, { connected: true });
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data as string) as WSMessage;
          this._emit(message.event, message.data);
        } catch {
          console.warn('[WS] Failed to parse message:', event.data);
        }
      };

      this.ws.onerror = (error) => {
        this.isConnecting = false;
        this._emit(WS_EVENTS.ERROR, { error });
      };

      this.ws.onclose = () => {
        this.isConnecting = false;
        this._emit(WS_EVENTS.DISCONNECT, { reconnecting: this.shouldReconnect });
        if (this.shouldReconnect) this._scheduleReconnect();
      };
    } catch (error) {
      this.isConnecting = false;
      if (this.shouldReconnect) this._scheduleReconnect();
    }
  }

  private _scheduleReconnect(): void {
    if (this.reconnectAttempts >= WS_MAX_RECONNECT_ATTEMPTS) {
      console.warn('[WS] Max reconnect attempts reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = WS_RECONNECT_DELAY_MS * this.reconnectAttempts;

    this.reconnectTimer = setTimeout(() => {
      this._connect();
    }, delay);
  }

  disconnect(): void {
    this.shouldReconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  send<T>(event: WSEvent, data: T, roomId?: string): void {
    if (this.ws?.readyState !== WebSocket.OPEN) {
      console.warn('[WS] Cannot send — not connected');
      return;
    }

    const message: WSMessage<T> = {
      event,
      data,
      timestamp: new Date().toISOString(),
      roomId,
    };

    this.ws.send(JSON.stringify(message));
  }

  on<T>(event: WSEvent, handler: EventHandler<T>): () => void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler as EventHandler);

    // Return unsubscribe function
    return () => this.off(event, handler as EventHandler);
  }

  off(event: WSEvent, handler: EventHandler): void {
    this.eventHandlers.get(event)?.delete(handler);
  }

  private _emit<T>(event: WSEvent, data: T): void {
    this.eventHandlers.get(event)?.forEach((handler) => {
      try {
        handler(data);
      } catch (err) {
        console.error('[WS] Handler error:', err);
      }
    });
  }

  joinRoom(roomId: string): void {
    this.send(WS_EVENTS.JOIN_ROOM, { roomId });
  }

  leaveRoom(roomId: string): void {
    this.send(WS_EVENTS.LEAVE_ROOM, { roomId });
  }

  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

export const wsClient = new PAHALWebSocketClient();
export default wsClient;
