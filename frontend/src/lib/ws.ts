export function getWebSocketUrl(): string {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/ws`;
}

export function subscribeToCity(ws: WebSocket, city: string): void {
  ws.send(JSON.stringify({ type: "subscribe", city }));
}
