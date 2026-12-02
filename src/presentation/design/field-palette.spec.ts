import { describe, it, expect } from 'vitest';
import { fieldFor, temperatureIntensity, temperatureWidth } from './field-palette';

const HEX = /^#[0-9a-f]{6}$/i;

describe('fieldFor', () => {
  it('should give a storm an indigo field with light ink', () => {
    const palette = fieldFor({ conditionCode: 211, isNight: false });

    expect(palette.field).toBe('#4a2ea8');
    expect(palette.ink).toBe('#f6f2e8');
  });

  it('should give a clear day an amber field with dark ink', () => {
    const palette = fieldFor({ conditionCode: 800, isNight: false });

    expect(palette.field).toBe('#ffc53d');
    expect(palette.ink).toBe('#141208');
  });

  it('should override the condition with the night field', () => {
    const day = fieldFor({ conditionCode: 800, isNight: false });
    const night = fieldFor({ conditionCode: 800, isNight: true });

    expect(night.field).not.toBe(day.field);
    expect(night.ink).toBe('#f6f2e8');
  });

  it('should separate rain, snow, mist and cloudy into different fields', () => {
    const fields = [500, 601, 741, 804].map(
      (conditionCode) => fieldFor({ conditionCode, isNight: false }).field,
    );

    expect(new Set(fields).size).toBe(4);
  });

  it('should give every palette a complete, valid set of colours', () => {
    for (const code of [211, 301, 501, 601, 741, 800, 801, 804]) {
      const palette = fieldFor({ conditionCode: code, isNight: false });

      expect(palette.field).toMatch(HEX);
      expect(palette.panel).toMatch(HEX);
      expect(palette.ink).toMatch(HEX);
      expect(palette.accent).toMatch(HEX);
      expect(palette.panel).not.toBe(palette.field);
      expect(palette.panel).toMatch(HEX);
    }
  });

  it('should fall back to a neutral field before any reading arrives', () => {
    const palette = fieldFor(null);

    expect(palette.field).toMatch(HEX);
    expect(palette.ink).toMatch(HEX);
  });
});

describe('temperatureIntensity', () => {
  it('should clamp at both ends of the scale', () => {
    expect(temperatureIntensity(-30)).toBe(0);
    expect(temperatureIntensity(-10)).toBe(0);
    expect(temperatureIntensity(40)).toBe(1);
    expect(temperatureIntensity(60)).toBe(1);
  });

  it('should grow with the temperature', () => {
    expect(temperatureIntensity(30)).toBeGreaterThan(temperatureIntensity(10));
  });
});

describe('temperatureWidth', () => {
  it('should stay inside the variable axis', () => {
    expect(temperatureWidth(-40)).toBe(75);
    expect(temperatureWidth(60)).toBe(140);
  });

  it('should set a cold reading narrow and a hot reading wide', () => {
    expect(temperatureWidth(-5)).toBeLessThan(temperatureWidth(35));
  });
});
