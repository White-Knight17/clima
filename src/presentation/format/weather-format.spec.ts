import { describe, it, expect } from 'vitest';
import {
  UNAVAILABLE,
  degreesToCompass,
  formatAccumulation,
  formatDistance,
  formatObservedAt,
  formatPercent,
  formatPressure,
  formatTemperature,
  formatWind,
} from './weather-format';

describe('degreesToCompass', () => {
  it('should map cardinal and intercardinal directions', () => {
    expect(degreesToCompass(0)).toBe('N');
    expect(degreesToCompass(90)).toBe('E');
    expect(degreesToCompass(180)).toBe('S');
    expect(degreesToCompass(270)).toBe('W');
    expect(degreesToCompass(225)).toBe('SW');
  });

  it('should wrap around at due north', () => {
    expect(degreesToCompass(359)).toBe('N');
    expect(degreesToCompass(360)).toBe('N');
  });
});

describe('formatTemperature', () => {
  it('should round to whole degrees', () => {
    expect(formatTemperature(24.5)).toBe('25');
    expect(formatTemperature(-3.4)).toBe('-3');
  });
});

describe('formatDistance', () => {
  it('should use metres below one kilometre', () => {
    expect(formatDistance(850)).toBe('850 m');
  });

  it('should use one decimal below ten kilometres', () => {
    expect(formatDistance(4200)).toBe('4.2 km');
  });

  it('should drop the decimal at ten kilometres and above', () => {
    expect(formatDistance(10000)).toBe('10 km');
    expect(formatDistance(24000)).toBe('24 km');
  });

  it('should state that an unreported measurement is unavailable', () => {
    expect(formatDistance(null)).toBe(UNAVAILABLE);
  });
});

describe('formatPressure', () => {
  it('should label hectopascals', () => {
    expect(formatPressure(1013)).toBe('1013 hPa');
  });

  it('should state that an unreported measurement is unavailable', () => {
    expect(formatPressure(null)).toBe(UNAVAILABLE);
  });
});

describe('formatPercent', () => {
  it('should round and label a percentage', () => {
    expect(formatPercent(88)).toBe('88%');
    expect(formatPercent(87.6)).toBe('88%');
  });

  it('should state that an unreported measurement is unavailable', () => {
    expect(formatPercent(null)).toBe(UNAVAILABLE);
  });
});

describe('formatWind', () => {
  it('should pair the speed with the compass direction', () => {
    expect(formatWind(14.2, 45)).toBe('14 m/s NE');
  });
});

describe('formatAccumulation', () => {
  it('should report rain in millimetres', () => {
    expect(formatAccumulation({ rainMm1h: 0.4, snowMm1h: 0 })).toBe('0.4 mm rain');
  });

  it('should prefer snow when both are reported', () => {
    expect(formatAccumulation({ rainMm1h: 1, snowMm1h: 1.2 })).toBe('1.2 mm snow');
  });

  it('should say nothing fell instead of showing a bare zero', () => {
    expect(formatAccumulation({ rainMm1h: 0, snowMm1h: 0 })).toBe('None');
  });
});

describe('formatObservedAt', () => {
  it('should state when the reading was taken', () => {
    expect(formatObservedAt(1700000000)).toMatch(/^Updated \d{2}:\d{2}$/);
  });
});
