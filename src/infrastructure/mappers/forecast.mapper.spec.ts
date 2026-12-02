import { describe, it, expect } from 'vitest';
import { ForecastMapper } from './forecast.mapper';
import { OpenWeatherForecastResponse } from '../api/api-types';

describe('ForecastMapper', () => {
  const day1 = '2026-08-01';
  const day2 = '2026-08-02';

  const mockResponse: OpenWeatherForecastResponse = {
    list: [
      // Day 1 — 4 entries
      {
        dt: 1722470400,
        main: { temp: 20, temp_min: 18, temp_max: 22, humidity: 70 },
        weather: [{ id: 800, description: 'clear sky', icon: '01d' }],
        dt_txt: `${day1} 00:00:00`,
      },
      {
        dt: 1722481200,
        main: { temp: 22, temp_min: 19, temp_max: 24, humidity: 65 },
        weather: [{ id: 800, description: 'clear sky', icon: '01d' }],
        dt_txt: `${day1} 03:00:00`,
      },
      {
        dt: 1722492000,
        main: { temp: 25, temp_min: 23, temp_max: 27, humidity: 60 },
        weather: [{ id: 800, description: 'clear sky', icon: '01d' }],
        dt_txt: `${day1} 06:00:00`,
      },
      {
        dt: 1722502800,
        main: { temp: 18, temp_min: 16, temp_max: 20, humidity: 75 },
        weather: [{ id: 801, description: 'few clouds', icon: '02n' }],
        dt_txt: `${day1} 09:00:00`,
      },
      // Day 2 — 3 entries
      {
        dt: 1722556800,
        main: { temp: 15, temp_min: 14, temp_max: 17, humidity: 85 },
        weather: [{ id: 500, description: 'light rain', icon: '10d' }],
        dt_txt: `${day2} 00:00:00`,
      },
      {
        dt: 1722567600,
        main: { temp: 16, temp_min: 15, temp_max: 18, humidity: 82 },
        weather: [{ id: 500, description: 'light rain', icon: '10d' }],
        dt_txt: `${day2} 03:00:00`,
      },
      {
        dt: 1722578400,
        main: { temp: 14, temp_min: 13, temp_max: 16, humidity: 90 },
        weather: [{ id: 501, description: 'moderate rain', icon: '10d' }],
        dt_txt: `${day2} 06:00:00`,
      },
    ],
  };

  it('should group forecast entries by calendar day', () => {
    const forecasts = ForecastMapper.toDomain(mockResponse);

    expect(forecasts.length).toBe(2);
  });

  it('should calculate daily high and low temperatures', () => {
    const forecasts = ForecastMapper.toDomain(mockResponse);

    // Day 1: temps 20, 22, 25, 18 → low=18, high=25
    expect(forecasts[0].highTemp).toBe(25);
    expect(forecasts[0].lowTemp).toBe(18);

    // Day 2: temps 15, 16, 14 → low=14, high=16
    expect(forecasts[1].highTemp).toBe(16);
    expect(forecasts[1].lowTemp).toBe(14);
  });

  it('should select the predominant weather condition per day', () => {
    const forecasts = ForecastMapper.toDomain(mockResponse);

    // Day 1: 3x 'clear sky' (800), 1x 'few clouds' (801) → clear sky
    expect(forecasts[0].conditionCode).toBe(800);
    expect(forecasts[0].description).toBe('clear sky');

    // Day 2: 2x 'light rain' (500), 1x 'moderate rain' (501) → light rain
    expect(forecasts[1].conditionCode).toBe(500);
    expect(forecasts[1].description).toBe('light rain');
  });

  it('should format dates and day names correctly', () => {
    const forecasts = ForecastMapper.toDomain(mockResponse);

    expect(forecasts[0].date).toBe(day1);
    expect(forecasts[0].dayName).toBeDefined();
    expect(forecasts[0].dayName.length).toBeGreaterThanOrEqual(3);

    expect(forecasts[1].date).toBe(day2);
    expect(forecasts[1].dayName).toBeDefined();
    expect(forecasts[1].dayName).not.toBe(forecasts[0].dayName);
  });

  it('should map the highest probability of precipitation of the day as a percentage', () => {
    const withPop: OpenWeatherForecastResponse = {
      list: [
        {
          dt: 1722470400,
          main: { temp: 20, temp_min: 18, temp_max: 22, humidity: 70 },
          weather: [{ id: 500, description: 'light rain', icon: '10d' }],
          dt_txt: `${day1} 00:00:00`,
          pop: 0.15,
        },
        {
          dt: 1722481200,
          main: { temp: 22, temp_min: 19, temp_max: 24, humidity: 65 },
          weather: [{ id: 500, description: 'light rain', icon: '10d' }],
          dt_txt: `${day1} 03:00:00`,
          pop: 0.72,
        },
        {
          dt: 1722492000,
          main: { temp: 25, temp_min: 23, temp_max: 27, humidity: 60 },
          weather: [{ id: 500, description: 'light rain', icon: '10d' }],
          dt_txt: `${day1} 06:00:00`,
          pop: 0.38,
        },
      ],
    };

    const forecasts = ForecastMapper.toDomain(withPop);

    expect(forecasts[0].precipitationChancePct).toBe(72);
  });

  it('should report zero probability of precipitation when the payload omits it', () => {
    const forecasts = ForecastMapper.toDomain(mockResponse);

    expect(forecasts[0].precipitationChancePct).toBe(0);
  });

  it('should return at most five days even when the payload touches a sixth', () => {
    const slots = Array.from({ length: 6 }, (_, day) =>
      Array.from({ length: 4 }, (_, slot) => ({
        dt: 1722470400 + (day * 4 + slot) * 10800,
        main: { temp: 20, temp_min: 18, temp_max: 22, humidity: 70 },
        weather: [{ id: 800, description: 'clear sky', icon: '01d' }],
        dt_txt: `2026-08-0${day + 1} 0${slot * 3}:00:00`,
        pop: 0.1,
      })),
    ).flat();

    const forecasts = ForecastMapper.toDomain({ list: slots });

    expect(forecasts).toHaveLength(5);
  });

  it('should return empty array for empty forecast list', () => {
    const forecasts = ForecastMapper.toDomain({ list: [] });

    expect(forecasts).toHaveLength(0);
  });

  it('should select the first weather icon of the predominant condition', () => {
    const forecasts = ForecastMapper.toDomain(mockResponse);

    expect(forecasts[0].icon).toBe('01d');
    expect(forecasts[1].icon).toBe('10d');
  });
});
