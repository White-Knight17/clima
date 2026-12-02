import { describe, it, expect } from 'vitest';
import { Forecast } from './forecast.model';

describe('Forecast model', () => {
  it('should create a valid Forecast entity with all required fields', () => {
    const forecast: Forecast = {
      date: '2026-08-01',
      dayName: 'Mon',
      highTemp: 26.0,
      lowTemp: 18.0,
      conditionCode: 802,
      description: 'scattered clouds',
      icon: '03d',
      precipitationChancePct: 35,
    };

    expect(forecast.date).toBe('2026-08-01');
    expect(forecast.dayName).toBe('Mon');
    expect(forecast.highTemp).toBe(26.0);
    expect(forecast.lowTemp).toBe(18.0);
    expect(forecast.conditionCode).toBe(802);
    expect(forecast.description).toBe('scattered clouds');
    expect(forecast.icon).toBe('03d');
    expect(forecast.precipitationChancePct).toBe(35);
  });

  it('should handle forecast with extreme temperature range', () => {
    const extremeForecast: Forecast = {
      date: '2026-08-02',
      dayName: 'Tue',
      highTemp: 40.0,
      lowTemp: -5.0,
      conditionCode: 800,
      description: 'clear sky',
      icon: '01d',
      precipitationChancePct: 0,
    };

    expect(extremeForecast.highTemp).toBe(40.0);
    expect(extremeForecast.lowTemp).toBe(-5.0);
  });

  it('should allow multiple forecast entries for different days', () => {
    const forecast1: Forecast = {
      date: '2026-08-01',
      dayName: 'Mon',
      highTemp: 25.0,
      lowTemp: 17.0,
      conditionCode: 500,
      description: 'light rain',
      icon: '10d',
      precipitationChancePct: 80,
    };

    const forecast2: Forecast = {
      date: '2026-08-02',
      dayName: 'Tue',
      highTemp: 22.0,
      lowTemp: 16.0,
      conditionCode: 803,
      description: 'broken clouds',
      icon: '04d',
      precipitationChancePct: 10,
    };

    expect(forecast1.date).not.toBe(forecast2.date);
    expect(forecast1.conditionCode).not.toBe(forecast2.conditionCode);
    expect(forecast1.precipitationChancePct).toBeGreaterThan(forecast2.precipitationChancePct);
  });
});
