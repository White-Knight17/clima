import { describe, it, expect } from 'vitest';
import { WeatherMapper } from './weather.mapper';
import { OpenWeatherCurrentResponse } from '../api/api-types';

describe('WeatherMapper', () => {
  const dayResponse: OpenWeatherCurrentResponse = {
    name: 'London',
    sys: {
      country: 'GB',
      sunrise: 1000,
      sunset: 2000,
    },
    main: {
      temp: 24.5,
      feels_like: 23.0,
      humidity: 65,
    },
    weather: [
      {
        id: 800,
        description: 'clear sky',
        icon: '01d',
      },
    ],
    wind: {
      speed: 3.6,
      deg: 220,
    },
    dt: 1500, // between sunrise and sunset → daytime
  };

  const nightResponse: OpenWeatherCurrentResponse = {
    name: 'Paris',
    sys: {
      country: 'FR',
      sunrise: 1000,
      sunset: 2000,
    },
    main: {
      temp: 15.0,
      feels_like: 13.0,
      humidity: 78,
    },
    weather: [
      {
        id: 801,
        description: 'few clouds',
        icon: '01n',
      },
    ],
    wind: {
      speed: 2.1,
      deg: 180,
    },
    dt: 2100, // after sunset → nighttime
  };

  it('should map API response to Weather domain entity', () => {
    const weather = WeatherMapper.toDomain(dayResponse);

    expect(weather.city).toBe('London');
    expect(weather.country).toBe('GB');
    expect(weather.temperature).toBe(24.5);
    expect(weather.feelsLike).toBe(23.0);
    expect(weather.humidity).toBe(65);
    expect(weather.description).toBe('clear sky');
    expect(weather.conditionCode).toBe(800);
    expect(weather.windSpeed).toBe(3.6);
    expect(weather.windDirection).toBe(220);
    expect(weather.icon).toBe('01d');
    expect(weather.isNight).toBe(false);
    expect(weather.precipitation).toBe(0);
  });

  it('should detect nighttime when dt is after sunset', () => {
    const weather = WeatherMapper.toDomain(nightResponse);

    expect(weather.isNight).toBe(true);
    expect(weather.icon).toBe('01n');
    expect(weather.city).toBe('Paris');
  });

  it('should detect nighttime when dt is before sunrise', () => {
    const beforeSunrise: OpenWeatherCurrentResponse = {
      ...nightResponse,
      dt: 500, // before sunrise (1000)
    };

    const weather = WeatherMapper.toDomain(beforeSunrise);

    expect(weather.isNight).toBe(true);
  });

  it('should handle missing precipitation (default to 0)', () => {
    const weather = WeatherMapper.toDomain(dayResponse);

    expect(weather.precipitation).toBe(0);
  });

  it('should handle positive and negative temperatures', () => {
    const coldResponse: OpenWeatherCurrentResponse = {
      ...dayResponse,
      main: { temp: -10.5, feels_like: -15.0, humidity: 80 },
    };

    const weather = WeatherMapper.toDomain(coldResponse);

    expect(weather.temperature).toBe(-10.5);
    expect(weather.feelsLike).toBe(-15.0);
  });
});
