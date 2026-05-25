import type { LiveMessage } from "../types/message";

export async function sendMessage(
  message: string,
  targetCity: string
): Promise<LiveMessage> {
  const res = await fetch("/api/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, targetCity }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(
      typeof data.error === "string" ? data.error : "Failed to send message"
    );
  }

  return data as LiveMessage;
}
