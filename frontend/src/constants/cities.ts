export interface CityOption {
  name: string;
  latitude: number;
  longitude: number;
}

export const CITIES: CityOption[] = [
  { name: "Sydney", latitude: -33.8688, longitude: 151.2093 },
  { name: "London", latitude: 51.5074, longitude: -0.1278 },
  { name: "New York", latitude: 40.7128, longitude: -74.006 },
  { name: "Tokyo", latitude: 35.6762, longitude: 139.6503 },
];
