import { FormEvent, useState } from "react";
import { sendMessage } from "../api/messages";
import { CITIES } from "../constants/cities";

interface MessageTriggerProps {
  /** City the user is currently viewing / subscribed to on WebSocket */
  activeCity: string;
}

export function MessageTrigger({ activeCity }: MessageTriggerProps) {
  const [targetCity, setTargetCity] = useState(activeCity);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const record = await sendMessage(message.trim(), targetCity);
      setMessage("");
      setSuccess(
        `Message successfully sent to ${record.targetCity}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Send failed");
    } finally {
      setLoading(false);
    }
  }

  const willNotify = targetCity === activeCity;

  return (
    <section className="card message-trigger">
      <header className="message-trigger__header">
        <div>
          <h2>Message trigger panel</h2>
          <p className="muted">
            POST to <code>/api/messages</code> — triggers a live toast when the
            target matches your active city ({activeCity}).
          </p>
        </div>
      </header>

      <form className="form message-trigger__form" onSubmit={handleSubmit}>
        <label className="field field--select">
          <span>Target city</span>
          <select
            value={targetCity}
            onChange={(e) => setTargetCity(e.target.value)}
          >
            {CITIES.map((city) => (
              <option key={city.name} value={city.name}>
                {city.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Message</span>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="e.g. Heavy rain expected this evening"
            required
          />
        </label>

        <p
          className={`message-trigger__hint ${willNotify ? "message-trigger__hint--match" : ""}`}
        >
          {willNotify
            ? "Active city matches target — you should see a toast after sending."
            : `Active city is ${activeCity} — switch target or city to see a toast here.`}
        </p>

        {error && <p className="form-error">{error}</p>}
        {success && <p className="form-success">{success}</p>}

        <button
          type="submit"
          className="btn btn--primary"
          disabled={loading || !message.trim()}
        >
          {loading ? "Sending…" : "Send message"}
        </button>
      </form>
    </section>
  );
}
