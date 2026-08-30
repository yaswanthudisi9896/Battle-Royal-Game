export type WSEventCallback = (type: string, data: any) => void;

export class GameWebSocket {
  private ws: WebSocket | null = null;
  private roomId: string;
  private token: string;
  private callbacks: Set<WSEventCallback> = new Set();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private isIntentionalClose = false;

  constructor(roomId: string, token: string) {
    this.roomId = roomId;
    this.token = token;
  }

  public connect() {
    this.isIntentionalClose = false;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/ws/room/${this.roomId}?token=${this.token}`;

    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      console.log(`Connected to WebSocket room: ${this.roomId}`);
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        this.notify(msg.type, msg.data);
      } catch (err) {
        console.error('Error parsing WS frame:', err);
      }
    };

    this.ws.onclose = () => {
      if (!this.isIntentionalClose && this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        console.log(`WS Disconnected. Reconnecting attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}...`);
        setTimeout(() => this.connect(), 1000 * this.reconnectAttempts);
      }
    };

    this.ws.onerror = (err) => {
      console.error('WebSocket Error:', err);
    };
  }

  public send(type: string, data: any = {}) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, data }));
    }
  }

  public subscribe(callback: WSEventCallback) {
    this.callbacks.add(callback);
    return () => this.callbacks.delete(callback);
  }

  private notify(type: string, data: any) {
    this.callbacks.forEach((cb) => cb(type, data));
  }

  public disconnect() {
    this.isIntentionalClose = true;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
