export interface LiveMessage {
  id: string;
  message: string;
  targetCity: string;
  createdAt: string;
}

export type WsServerMessage =
  | { type: "subscribed"; city: string }
  | { type: "message"; data: LiveMessage }
  | { type: "error"; message: string };
