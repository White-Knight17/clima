import { Weather } from '../../domain/models/weather.model';

export type AtmosphereInput = Pick<
  Weather,
  | 'conditionCode'
  | 'cloudCoverPct'
  | 'rainMm1h'
  | 'snowMm1h'
  | 'windSpeed'
  | 'isNight'
  | 'observedAtUnix'
  | 'sunriseUnix'
  | 'sunsetUnix'
>;

export type PrecipitationKind = 'rain' | 'snow' | 'none';

export interface Atmosphere {
  zenith: string;
  horizon: string;
  /** 0 = open sky, 1 = fully overcast. */
  cloudDensity: number;
  /** 0 = dry, 1 = heavy fall. */
  precipitation: number;
  precipitationKind: PrecipitationKind;
  /** 0 = no stars visible, 1 = a full clear night. */
  starOpacity: number;
  /** Horizontal drift factor the renderer uses to move clouds. */
  windShear: number;
  textOnSky: 'ink' | 'paper';
}

interface SkyPalette {
  zenith: string;
  horizon: string;
}

const NIGHT: SkyPalette = { zenith: '#050a12', horizon: '#0f1a2a' };
const GOLDEN_HOUR: SkyPalette = { zenith: '#1d2740', horizon: '#c2704a' };

/** Condition families, ordered from the most violent to the clearest. */
const PALETTES = {
  storm: { zenith: '#39404f', horizon: '#6b7183' },
  rain: { zenith: '#54626f', horizon: '#8794a0' },
  snow: { zenith: '#b9c3cc', horizon: '#eef2f5' },
  mist: { zenith: '#aeb6bf', horizon: '#dce1e6' },
  clear: { zenith: '#2f6fa8', horizon: '#9fc4de' },
  fewClouds: { zenith: '#3f79a8', horizon: '#a9c6d9' },
  cloudy: { zenith: '#6d7a86', horizon: '#9aa6ae' },
} satisfies Record<string, SkyPalette>;

/** Temperature ramp used for the position marker and probability bars. */
const TEMPERATURE_STOPS: Array<{ celsius: number; color: string }> = [
  { celsius: -10, color: '#7fb4ff' },
  { celsius: 0, color: '#9cc8f0' },
  { celsius: 10, color: '#e4d9a8' },
  { celsius: 20, color: '#f0b65c' },
  { celsius: 30, color: '#f07a3c' },
  { celsius: 40, color: '#e2502a' },
];

/**
 * Approximate solar elevation in degrees, 0 at the horizon and 90 at zenith.
 * Good enough to tint the sky without an ephemeris dependency.
 */
export function sunElevationDeg(input: {
  sunriseUnix: number;
  sunsetUnix: number;
  observedAtUnix: number;
  isNight: boolean;
}): number {
  if (input.isNight) return 0;

  const daylight = input.sunsetUnix - input.sunriseUnix;
  if (daylight <= 0) return 0;

  const progress = Math.min(
    Math.max((input.observedAtUnix - input.sunriseUnix) / daylight, 0),
    1,
  );

  return Math.max(0, Math.round(Math.sin(Math.PI * progress) * 90));
}

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace('#', '');
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ];
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  const channel = (value: number) =>
    Math.round(Math.min(Math.max(value, 0), 255))
      .toString(16)
      .padStart(2, '0');

  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

function mix(from: string, to: string, amount: number): string {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  const t = Math.min(Math.max(amount, 0), 1);

  return rgbToHex([
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ]);
}

/** WCAG relative luminance, used only to decide light or dark text. */
function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }) as [number, number, number];

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(Math.max(value, min), max);
}

function paletteFor(conditionCode: number): SkyPalette {
  if (conditionCode >= 200 && conditionCode < 300) return PALETTES.storm;
  if (conditionCode >= 300 && conditionCode < 600) return PALETTES.rain;
  if (conditionCode >= 600 && conditionCode < 700) return PALETTES.snow;
  if (conditionCode >= 700 && conditionCode < 800) return PALETTES.mist;
  if (conditionCode === 800) return PALETTES.clear;
  if (conditionCode === 801) return PALETTES.fewClouds;
  if (conditionCode > 801) return PALETTES.cloudy;

  return PALETTES.clear;
}

function cloudDensityFor(input: AtmosphereInput): number {
  if (input.cloudCoverPct !== null) {
    return clamp(input.cloudCoverPct / 100);
  }

  const code = input.conditionCode;
  if (code >= 200 && code < 300) return 0.9;
  if (code >= 300 && code < 400) return 0.6;
  if (code >= 500 && code < 600) return 0.8;
  if (code >= 600 && code < 700) return 0.85;
  if (code >= 700 && code < 800) return 0.85;
  if (code === 800) return 0.05;
  if (code === 801) return 0.25;
  if (code === 802) return 0.5;
  if (code === 803) return 0.7;
  if (code === 804) return 0.9;

  return 0.3;
}

function precipitationFor(input: AtmosphereInput): {
  kind: PrecipitationKind;
  intensity: number;
} {
  if (input.snowMm1h > 0) {
    return { kind: 'snow', intensity: clamp(input.snowMm1h / 3, 0.15) };
  }

  if (input.rainMm1h > 0) {
    return { kind: 'rain', intensity: clamp(input.rainMm1h / 4, 0.1) };
  }

  const code = input.conditionCode;
  if (code >= 200 && code < 300) return { kind: 'rain', intensity: 0.9 };
  if (code >= 300 && code < 400) return { kind: 'rain', intensity: 0.18 };
  if (code >= 500 && code < 600) return { kind: 'rain', intensity: 0.35 };
  if (code >= 600 && code < 700) return { kind: 'snow', intensity: 0.5 };

  return { kind: 'none', intensity: 0 };
}

export function computeAtmosphere(input: AtmosphereInput): Atmosphere {
  const elevation = sunElevationDeg(input);

  let palettes = paletteFor(input.conditionCode);

  if (input.isNight) {
    palettes = NIGHT;
  } else if (elevation < 15) {
    palettes = {
      zenith: mix(palettes.zenith, GOLDEN_HOUR.zenith, 0.45),
      horizon: mix(palettes.horizon, GOLDEN_HOUR.horizon, 0.45),
    };
  }

  const cloudDensity = cloudDensityFor(input);
  const precipitation = precipitationFor(input);
  // Clouds lift the painted sky well above its base palette, so the contrast
  // decision has to include them or an overcast day gets white text on grey.
  const veil = 0.06 + cloudDensity * 0.23;
  const averageLuminance =
    ((relativeLuminance(palettes.zenith) + relativeLuminance(palettes.horizon)) / 2) *
      (1 - veil) +
    veil;

  return {
    zenith: palettes.zenith,
    horizon: palettes.horizon,
    cloudDensity,
    precipitation: precipitation.intensity,
    precipitationKind: precipitation.kind,
    starOpacity: input.isNight ? clamp(1 - cloudDensity) : 0,
    windShear: clamp(input.windSpeed / 25),
    textOnSky: averageLuminance > 0.3 ? 'ink' : 'paper',
  };
}

/** Interpolates the temperature ramp, clamped at both ends. */
export function temperatureAccent(celsius: number): string {
  const first = TEMPERATURE_STOPS[0];
  const last = TEMPERATURE_STOPS[TEMPERATURE_STOPS.length - 1];

  if (celsius <= first.celsius) return first.color;
  if (celsius >= last.celsius) return last.color;

  for (let index = 1; index < TEMPERATURE_STOPS.length; index++) {
    const upper = TEMPERATURE_STOPS[index];
    const lower = TEMPERATURE_STOPS[index - 1];

    if (celsius <= upper.celsius) {
      const span = upper.celsius - lower.celsius;
      return mix(lower.color, upper.color, (celsius - lower.celsius) / span);
    }
  }

  return last.color;
}

/**
 * The opening sky, used before any weather has arrived. A quiet night reads
 * calmer than a default blue gradient and matches the ink of the page.
 */
export const NEUTRAL_ATMOSPHERE: Atmosphere = {
  zenith: '#0a0f14',
  horizon: '#1e2a36',
  cloudDensity: 0.12,
  precipitation: 0,
  precipitationKind: 'none',
  starOpacity: 0.4,
  windShear: 0.15,
  textOnSky: 'paper',
};

/** Interpolates two skies, so a new city morphs instead of jumping. */
export function blendAtmospheres(
  from: Atmosphere,
  to: Atmosphere,
  amount: number,
): Atmosphere {
  const t = Math.min(Math.max(amount, 0), 1);
  const number = (a: number, b: number) => a + (b - a) * t;

  return {
    zenith: mix(from.zenith, to.zenith, t),
    horizon: mix(from.horizon, to.horizon, t),
    cloudDensity: number(from.cloudDensity, to.cloudDensity),
    precipitation: number(from.precipitation, to.precipitation),
    precipitationKind: t > 0.5 ? to.precipitationKind : from.precipitationKind,
    starOpacity: number(from.starOpacity, to.starOpacity),
    windShear: number(from.windShear, to.windShear),
    textOnSky: t > 0.5 ? to.textOnSky : from.textOnSky,
  };
}

/** Convenience wrapper: the sky for a weather reading, or the opening sky. */
export function atmosphereFor(weather: Weather | null): Atmosphere {
  if (!weather) return NEUTRAL_ATMOSPHERE;

  return computeAtmosphere({
    conditionCode: weather.conditionCode,
    cloudCoverPct: weather.cloudCoverPct,
    rainMm1h: weather.rainMm1h,
    snowMm1h: weather.snowMm1h,
    windSpeed: weather.windSpeed,
    isNight: weather.isNight,
    observedAtUnix: weather.observedAtUnix,
    sunriseUnix: weather.sunriseUnix,
    sunsetUnix: weather.sunsetUnix,
  });
}

/**
 * True when two skies are visually indistinguishable, so the renderer can stop
 * asking for frames and let a settled sky sit perfectly still.
 */
export function atmospheresSettled(
  a: Atmosphere,
  b: Atmosphere,
  epsilon = 0.004,
): boolean {
  const close = (x: number, y: number) => Math.abs(x - y) < epsilon;

  return (
    a.zenith === b.zenith &&
    a.horizon === b.horizon &&
    a.textOnSky === b.textOnSky &&
    close(a.cloudDensity, b.cloudDensity) &&
    close(a.precipitation, b.precipitation) &&
    close(a.starOpacity, b.starOpacity) &&
    close(a.windShear, b.windShear)
  );
}
