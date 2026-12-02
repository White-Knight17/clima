import { describe, it, expect } from 'vitest';
import {
  AtmosphereInput,
  atmospheresSettled,
  blendAtmospheres,
  computeAtmosphere,
  sunElevationDeg,
  temperatureAccent,
} from './atmosphere.model';
import { makeWeather } from '../../testing/weather.factory';

function atmosphereOf(overrides: Partial<AtmosphereInput> = {}) {
  const weather = makeWeather(overrides);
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
    ...overrides,
  });
}

const HEX = /^#[0-9a-f]{6}$/i;

describe('sunElevationDeg', () => {
  const base = {
    sunriseUnix: 1000,
    sunsetUnix: 2000,
    observedAtUnix: 1500,
    isNight: false,
  };

  it('should peak at midday', () => {
    expect(sunElevationDeg({ ...base, observedAtUnix: 1500 })).toBe(90);
  });

  it('should be at the horizon at sunrise and sunset', () => {
    expect(sunElevationDeg({ ...base, observedAtUnix: 1000 })).toBe(0);
    expect(sunElevationDeg({ ...base, observedAtUnix: 2000 })).toBe(0);
  });

  it('should be zero at night regardless of the clock', () => {
    expect(sunElevationDeg({ ...base, observedAtUnix: 1500, isNight: true })).toBe(0);
  });

  it('should not divide by zero when sunrise equals sunset', () => {
    const elevation = sunElevationDeg({
      sunriseUnix: 1000,
      sunsetUnix: 1000,
      observedAtUnix: 1000,
      isNight: false,
    });

    expect(Number.isFinite(elevation)).toBe(true);
  });
});

describe('computeAtmosphere', () => {
  it('should give a clear day a light sky with no stars and no precipitation', () => {
    const atmosphere = atmosphereOf({
      conditionCode: 800,
      cloudCoverPct: 0,
      rainMm1h: 0,
      snowMm1h: 0,
      isNight: false,
    });

    expect(atmosphere.zenith).toMatch(HEX);
    expect(atmosphere.horizon).toMatch(HEX);
    expect(atmosphere.cloudDensity).toBeLessThan(0.2);
    expect(atmosphere.starOpacity).toBe(0);
    expect(atmosphere.precipitationKind).toBe('none');
    expect(atmosphere.precipitation).toBe(0);
  });

  it('should show stars on a clear night and hide them under cloud', () => {
    const clearNight = atmosphereOf({ conditionCode: 800, cloudCoverPct: 0, isNight: true });
    const overcastNight = atmosphereOf({ conditionCode: 804, cloudCoverPct: 100, isNight: true });

    expect(clearNight.starOpacity).toBeGreaterThan(0.7);
    expect(overcastNight.starOpacity).toBe(0);
  });

  it('should raise cloud density with reported cloud cover', () => {
    const few = atmosphereOf({ cloudCoverPct: 10 });
    const many = atmosphereOf({ cloudCoverPct: 95 });

    expect(many.cloudDensity).toBeGreaterThan(0.8);
    expect(many.cloudDensity).toBeGreaterThan(few.cloudDensity);
  });

  it('should derive cloud density from the condition when cover is unknown', () => {
    const unknownCover = atmosphereOf({ conditionCode: 804, cloudCoverPct: null });

    expect(unknownCover.cloudDensity).toBeGreaterThan(0.7);
  });

  it('should turn reported rain into falling rain', () => {
    const atmosphere = atmosphereOf({ conditionCode: 500, rainMm1h: 2.4, cloudCoverPct: 100 });

    expect(atmosphere.precipitationKind).toBe('rain');
    expect(atmosphere.precipitation).toBeGreaterThan(0.3);
  });

  it('should keep heavy rain more intense than light rain', () => {
    const light = atmosphereOf({ conditionCode: 500, rainMm1h: 0.4 });
    const heavy = atmosphereOf({ conditionCode: 502, rainMm1h: 9 });

    expect(heavy.precipitation).toBeGreaterThan(light.precipitation);
    expect(heavy.precipitation).toBeLessThanOrEqual(1);
  });

  it('should prefer snow over rain when snow is reported', () => {
    const atmosphere = atmosphereOf({ conditionCode: 601, snowMm1h: 1.5, rainMm1h: 0 });

    expect(atmosphere.precipitationKind).toBe('snow');
    expect(atmosphere.precipitation).toBeGreaterThan(0);
  });

  it('should drizzle without a reported accumulation', () => {
    const atmosphere = atmosphereOf({ conditionCode: 301, rainMm1h: 0 });

    expect(atmosphere.precipitationKind).toBe('rain');
    expect(atmosphere.precipitation).toBeGreaterThan(0);
    expect(atmosphere.precipitation).toBeLessThan(0.3);
  });

  it('should choose dark text on a pale foggy or snowy sky', () => {
    const fog = atmosphereOf({ conditionCode: 741, cloudCoverPct: 100, isNight: false });
    const snow = atmosphereOf({ conditionCode: 601, snowMm1h: 1, cloudCoverPct: 100 });

    expect(fog.textOnSky).toBe('ink');
    expect(snow.textOnSky).toBe('ink');
  });

  it('should choose dark text on an overcast sky, where clouds lift the paint', () => {
    const overcast = atmosphereOf({ conditionCode: 804, cloudCoverPct: 100, isNight: false });

    expect(overcast.textOnSky).toBe('ink');
  });

  it('should give a day sky dark ink and a night sky paper', () => {
    const clearDay = atmosphereOf({ conditionCode: 800, cloudCoverPct: 0, isNight: false });
    const night = atmosphereOf({ conditionCode: 800, cloudCoverPct: 0, isNight: true });

    expect(clearDay.textOnSky).toBe('ink');
    expect(night.textOnSky).toBe('paper');
  });

  it('should carry wind into a bounded shear', () => {
    const calm = atmosphereOf({ windSpeed: 0 });
    const gale = atmosphereOf({ windSpeed: 40 });

    expect(calm.windShear).toBeGreaterThanOrEqual(-1);
    expect(gale.windShear).toBeLessThanOrEqual(1);
    expect(gale.windShear).toBeGreaterThan(calm.windShear);
  });

  it('should fall back to a neutral atmosphere instead of throwing on unknown codes', () => {
    const atmosphere = atmosphereOf({ conditionCode: 0, cloudCoverPct: null });

    expect(atmosphere.zenith).toMatch(HEX);
    expect(Number.isFinite(atmosphere.cloudDensity)).toBe(true);
  });
});

describe('temperatureAccent', () => {
  it('should return a hex colour for any temperature', () => {
    expect(temperatureAccent(-40)).toMatch(HEX);
    expect(temperatureAccent(0)).toMatch(HEX);
    expect(temperatureAccent(60)).toMatch(HEX);
  });

  it('should warm monotonically as the temperature rises', () => {
    const blue = (hex: string) => parseInt(hex.slice(5, 7), 16);

    expect(blue(temperatureAccent(35))).toBeLessThan(blue(temperatureAccent(15)));
    expect(blue(temperatureAccent(15))).toBeLessThan(blue(temperatureAccent(-10)));
  });
});

describe('blendAtmospheres', () => {
  const day = { ...computeAtmosphere({ conditionCode: 800, cloudCoverPct: 0, rainMm1h: 0, snowMm1h: 0, windSpeed: 2, isNight: false, observedAtUnix: 1500, sunriseUnix: 1000, sunsetUnix: 2000 }) };
  const night = { ...computeAtmosphere({ conditionCode: 800, cloudCoverPct: 0, rainMm1h: 0, snowMm1h: 0, windSpeed: 2, isNight: true, observedAtUnix: 2500, sunriseUnix: 1000, sunsetUnix: 2000 }) };

  it('should return the source sky at zero', () => {
    expect(blendAtmospheres(day, night, 0)).toEqual(day);
  });

  it('should return the target sky at one', () => {
    expect(blendAtmospheres(day, night, 1)).toEqual(night);
  });

  it('should move every numeric channel monotonically', () => {
    const halfway = blendAtmospheres(day, night, 0.5);

    expect(halfway.starOpacity).toBeGreaterThan(day.starOpacity);
    expect(halfway.starOpacity).toBeLessThan(night.starOpacity);
    expect(halfway.zenith).toMatch(HEX);
  });
});

describe('atmospheresSettled', () => {
  const clear = computeAtmosphere({
    conditionCode: 800,
    cloudCoverPct: 0,
    rainMm1h: 0,
    snowMm1h: 0,
    windSpeed: 2,
    isNight: false,
    observedAtUnix: 1500,
    sunriseUnix: 1000,
    sunsetUnix: 2000,
  });

  it('should settle when nothing is left to animate', () => {
    expect(atmospheresSettled(clear, { ...clear })).toBe(true);
  });

  it('should stay awake while a channel is still moving', () => {
    expect(atmospheresSettled(clear, { ...clear, cloudDensity: 0.4 })).toBe(false);
    expect(atmospheresSettled(clear, { ...clear, zenith: '#050a12' })).toBe(false);
  });
});
