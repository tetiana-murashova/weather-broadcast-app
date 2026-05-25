import { useEffect, useState } from "react";
import { fetchWeather, type WeatherData } from "../api/weather";
import { CITIES } from "../constants/cities";
import { useAuth } from "../context/AuthContext";
import { useCityWebSocket } from "../hooks/useCityWebSocket";
import { MessageTrigger } from "./MessageTrigger";

export function HomeView() {
  const { auth, logout } = useAuth();
  const [selectedCity, setSelectedCity] = useState(CITIES[0].name);
  const { connected: wsConnected } = useCityWebSocket(selectedCity, true);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const city = CITIES.find((c) => c.name === selectedCity) ?? CITIES[0];
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchWeather(city);
        if (!cancelled) setWeather(data);
      } catch (err) {
        if (!cancelled) {
          setWeather(null);
          setError(
            err instanceof Error ? err.message : "Failed to load weather"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [selectedCity]);

  const cityMeta = CITIES.find((c) => c.name === selectedCity);

  return (
    <div className="view">
      <header className="app-header">
        <div>
          <p className="eyebrow">Welcome back</p>
          <h1>Hello, {auth?.user.username}</h1>
        </div>
        <button type="button" className="btn btn--ghost" onClick={logout}>
          Sign out
        </button>
      </header>

      <main className="home-grid">
        <section className="card">
          <h2>Choose a city</h2>
          <p className="muted">Live weather from Open-Meteo</p>

          <label className="field field--select">
            <span>City</span>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
            >
              {CITIES.map((city) => (
                <option key={city.name} value={city.name}>
                  {city.name}
                </option>
              ))}
            </select>
          </label>

          <p
            className={`live-status ${wsConnected ? "live-status--on" : "live-status--off"}`}
            role="status"
          >
            <span className="live-status__dot" aria-hidden />
            {wsConnected
              ? `Listening for live messages in ${selectedCity}`
              : "Connecting to live updates…"}
          </p>
        </section>

        <section className="card card--weather" aria-live="polite">
          <h2>Current weather</h2>
          <p className="muted">{cityMeta?.name ?? selectedCity}</p>

          {loading && <p className="weather-status">Loading weather…</p>}

          {!loading && error && (
            <p className="form-error weather-status">{error}</p>
          )}

          {!loading && !error && weather && (
            <div className="weather-display">
              <p className="weather-temp">
                {Math.round(weather.temperature)}
                <span className="weather-unit">{weather.unit}</span>
              </p>
              <p className="weather-condition">{weather.condition}</p>
            </div>
          )}
        </section>
      </main>

      <MessageTrigger activeCity={selectedCity} />
    </div>
  );
}
