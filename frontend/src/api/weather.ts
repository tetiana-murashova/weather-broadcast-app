import type { CityOption } from "../constants/cities";

export interface WeatherData {
  city: string;
  temperature: number;
  condition: string;
  unit: string;
}

interface OpenMeteoResponse {
  current: {
    temperature_2m: number;
    weather_code: number;
  };
  current_units: {
    temperature_2m: string;
  };
}

/** WMO weather interpretation codes (Open-Meteo). */
function weatherCodeToCondition(code: number): string {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain showers";
  if (code <= 86) return "Snow showers";
  if (code <= 99) return "Thunderstorm";
  return "Unknown";
}

export async function fetchWeather(city: CityOption): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: "temperature_2m,weather_code",
    timezone: "auto",
  });

  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?${params.toString()}`
  );

  if (!res.ok) {
    throw new Error("Unable to load weather data");
  }

  const data = (await res.json()) as OpenMeteoResponse;

  return {
    city: city.name,
    temperature: data.current.temperature_2m,
    unit: data.current_units.temperature_2m,
    condition: weatherCodeToCondition(data.current.weather_code),
  };
}
