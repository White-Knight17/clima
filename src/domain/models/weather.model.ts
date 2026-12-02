export interface Weather {
  city: string;
  country: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  description: string;
  conditionCode: number;
  windSpeed: number;
  windDirection: number;
  /** Rain accumulated in the last hour, in millimetres. */
  rainMm1h: number;
  /** Snow accumulated in the last hour, in millimetres. */
  snowMm1h: number;
  /** Visibility in metres, or null when the provider does not report it. */
  visibilityM: number | null;
  /** Sea-level pressure in hPa, or null when the provider does not report it. */
  pressureHpa: number | null;
  /** Total cloud cover as a percentage, or null when the provider does not report it. */
  cloudCoverPct: number | null;
  latitude: number | null;
  longitude: number | null;
  sunriseUnix: number;
  sunsetUnix: number;
  observedAtUnix: number;
  icon: string;
  isNight: boolean;
}
