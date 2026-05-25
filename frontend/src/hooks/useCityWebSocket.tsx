import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { getWebSocketUrl, subscribeToCity } from "../lib/ws";
import type { LiveMessage, WsServerMessage } from "../types/message";

function showMessageToast(data: LiveMessage): void {
  toast.custom(
    (t) => (
      <div
        className={`live-toast ${t.visible ? "live-toast--visible" : "live-toast--hidden"}`}
        role="status"
      >
        <p className="live-toast__label">Live message · {data.targetCity}</p>
        <p className="live-toast__body">{data.message}</p>
      </div>
    ),
    { id: data.id, duration: 5000, position: "top-right" }
  );
}

export function useCityWebSocket(city: string, enabled: boolean): {
  connected: boolean;
} {
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const cityRef = useRef(city);

  useEffect(() => {
    cityRef.current = city;
  }, [city]);

  useEffect(() => {
    if (!enabled) {
      setConnected(false);
      return;
    }

    const ws = new WebSocket(getWebSocketUrl());
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      subscribeToCity(ws, cityRef.current);
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data as string) as WsServerMessage;
        if (payload.type === "message" && payload.data?.message) {
          showMessageToast(payload.data);
        }
      } catch {
        /* ignore malformed frames */
      }
    };

    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);

    return () => {
      ws.close();
      wsRef.current = null;
      setConnected(false);
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    const ws = wsRef.current;
    if (ws?.readyState === WebSocket.OPEN) {
      subscribeToCity(ws, city);
    }
  }, [city, enabled]);

  return { connected };
}
