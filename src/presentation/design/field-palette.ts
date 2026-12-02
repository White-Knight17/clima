import { Weather } from '../../domain/models/weather.model';

export interface FieldPalette {
  /** Main page field. */
  field: string;
  /** Secondary surface for the instrument panel and the strip. */
  panel: string;
  /** Text and rules on the field. */
  ink: string;
  /** Needles, bars and the temperature accent. */
  accent: string;
}

function mix(from: string, to: string, amount: number): string {
  const parse = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  const a = parse(from);
  const b = parse(to);

  return `#${a
    .map((channel, index) =>
      Math.round(channel + (b[index] - channel) * amount)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

const PALETTES = {
  storm: { field: '#4a2ea8', ink: '#f6f2e8', accent: '#ffd166' },
  rain: { field: '#2d6cdf', ink: '#f6f2e8', accent: '#ffd166' },
  snow: { field: '#dceeff', ink: '#0d1b2a', accent: '#2d6cdf' },
  mist: { field: '#d9d3c4', ink: '#12181c', accent: '#b4552a' },
  clear: { field: '#ffc53d', ink: '#141208', accent: '#e4572e' },
  fewClouds: { field: '#ffd977', ink: '#141208', accent: '#e4572e' },
  cloudy: { field: '#b9d0e6', ink: '#101820', accent: '#e4572e' },
  night: { field: '#101a33', ink: '#f6f2e8', accent: '#ffd166' },
} satisfies Record<string, FieldBase>;

type FieldBase = Omit<FieldPalette, 'panel'>;

function baseFor(weather: Pick<Weather, 'conditionCode' | 'isNight'>): FieldBase {
  if (weather.isNight) return PALETTES.night;

  const code = weather.conditionCode;
  if (code >= 200 && code < 300) return PALETTES.storm;
  if (code >= 300 && code < 600) return PALETTES.rain;
  if (code >= 600 && code < 700) return PALETTES.snow;
  if (code >= 700 && code < 800) return PALETTES.mist;
  if (code === 800) return PALETTES.clear;
  if (code === 801) return PALETTES.fewClouds;
  if (code > 801) return PALETTES.cloudy;

  return PALETTES.clear;
}

/** The colour field for a reading, or the pre-data slate. */
export function fieldFor(weather: Pick<Weather, 'conditionCode' | 'isNight'> | null): FieldPalette {
  const base = weather ? baseFor(weather) : PALETTES.mist;

  return { ...base, panel: mix(base.field, base.ink, 0.2) };
}

/** 0 at the coldest mapped value, 1 at the hottest. */
export function temperatureIntensity(celsius: number): number {
  return Math.min(Math.max((celsius + 10) / 50, 0), 1);
}

/**
 * The numeric width axis of the type system: a cold reading is narrow and
 * precise, a hot one is wide and loud. Returns a value for CSS `font-width`.
 */
export function temperatureWidth(celsius: number): number {
  const value = Math.round(75 + temperatureIntensity(celsius) * 65);
  return Math.min(Math.max(value, 75), 140);
}
