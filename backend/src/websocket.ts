import { WebSocket, WebSocketServer } from "ws";
import type { Server } from "http";

interface ClientMeta {
  city: string | null;
}

const clientMeta = new WeakMap<WebSocket, ClientMeta>();

export function createWebSocketServer(server: Server): WebSocketServer {
  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws) => {
    clientMeta.set(ws, { city: null });

    ws.on("message", (raw) => {
      try {
        const data = JSON.parse(raw.toString()) as {
          type?: string;
          city?: string;
        };

        if (data.type === "subscribe" && typeof data.city === "string") {
          const meta = clientMeta.get(ws);
          if (meta) {
            meta.city = data.city.trim();
          }
          ws.send(
            JSON.stringify({
              type: "subscribed",
              city: data.city.trim(),
            })
          );
        }
      } catch {
        ws.send(
          JSON.stringify({
            type: "error",
            message: "Invalid message format. Send { type: 'subscribe', city: 'CityName' }",
          })
        );
      }
    });

    ws.on("close", () => {
      clientMeta.delete(ws);
    });
  });

  return wss;
}

export function broadcastToCity(
  wss: WebSocketServer,
  targetCity: string,
  payload: unknown
): void {
  const normalized = targetCity.trim().toLowerCase();
  const body = JSON.stringify(payload);

  wss.clients.forEach((client) => {
    if (client.readyState !== WebSocket.OPEN) return;

    const meta = clientMeta.get(client);
    if (!meta?.city) return;
    if (meta.city.toLowerCase() !== normalized) return;

    client.send(body);
  });
}
