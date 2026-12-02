import { Weather } from '../../domain/models/weather.model';

/** Shown wherever the provider did not report a measurement. */
export const UNAVAILABLE = 'Unavailable';

const COMPASS = [
  'N', 'NNE', 'NE', 'ENE',
  'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW',
  'W', 'WNW', 'NW', 'NNW',
];

export function degreesToCompass(degrees: number): string {
  const index = Math.round(degrees / 22.5) % 16;
  return COMPASS[index];
}

export function formatTemperature(celsius: number): string {
  return String(Math.round(celsius));
}

/** Visibility arrives in metres and is only useful to a human in km or m. */
export function formatDistance(metres: number | null): string {
  if (metres === null) return UNAVAILABLE;
  if (metres < 1000) return `${Math.round(metres)} m`;

  const kilometres = metres / 1000;
  return `${kilometres.toFixed(kilometres < 10 ? 1 : 0)} km`;
}

export function formatPressure(hectopascals: number | null): string {
  if (hectopascals === null) return UNAVAILABLE;
  return `${Math.round(hectopascals)} hPa`;
}

export function formatPercent(value: number | null): string {
  if (value === null) return UNAVAILABLE;
  return `${Math.round(value)}%`;
}

export function formatWind(speed: number, direction: number): string {
  return `${Math.round(speed)} m/s ${degreesToCompass(direction)}`;
}

/** Rain and snow are reported as millimetres accumulated in the last hour. */
export function formatAccumulation(weather: Pick<Weather, 'rainMm1h' | 'snowMm1h'>): string {
  if (weather.snowMm1h > 0) return `${weather.snowMm1h.toFixed(1)} mm snow`;
  if (weather.rainMm1h > 0) return `${weather.rainMm1h.toFixed(1)} mm rain`;

  return 'None';
}

export function formatObservedAt(observedAtUnix: number): string {
  const time = new Date(observedAtUnix * 1000).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return `Updated ${time}`;
}
