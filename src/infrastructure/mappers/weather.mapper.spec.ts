import { describe, it, expect } from 'vitest';
import { WeatherMapper } from './weather.mapper';
import { OpenWeatherCurrentResponse } from '../api/api-types';

describe('WeatherMapper', () => {
  const dayResponse: OpenWeatherCurrentResponse = {
    name: 'London',
    coord: { lat: 51.51, lon: -0.13 },
    sys: {
      country: 'GB',
      sunrise: 1000,
      sunset: 2000,
    },
    main: {
      temp: 24.5,
      feels_like: 23.0,
      humidity: 65,
      pressure: 1013,
    },
    clouds: { all: 88 },
    visibility: 10000,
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
    coord: { lat: 48.85, lon: 2.35 },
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
    expect(weather.latitude).toBe(51.51);
    expect(weather.longitude).toBe(-0.13);
  });

  it('should preserve the real observation window used to place the sun', () => {
    const weather = WeatherMapper.toDomain(dayResponse);

    expect(weather.observedAtUnix).toBe(1500);
    expect(weather.sunriseUnix).toBe(1000);
    expect(weather.sunsetUnix).toBe(2000);
  });

  it('should map visibility, pressure and cloud cover from the payload', () => {
    const weather = WeatherMapper.toDomain(dayResponse);

    expect(weather.visibilityM).toBe(10000);
    expect(weather.pressureHpa).toBe(1013);
    expect(weather.cloudCoverPct).toBe(88);
  });

  it('should map rain and snow accumulation in millimetres', () => {
    const rainy = WeatherMapper.toDomain({
      ...dayResponse,
      rain: { '1h': 0.4 },
      snow: { '1h': 1.2 },
    });

    expect(rainy.rainMm1h).toBe(0.4);
    expect(rainy.snowMm1h).toBe(1.2);
  });

  it('should report zero accumulation when the payload omits rain and snow', () => {
    const weather = WeatherMapper.toDomain(dayResponse);

    expect(weather.rainMm1h).toBe(0);
    expect(weather.snowMm1h).toBe(0);
  });

  it('should report unknown visibility as null instead of inventing a value', () => {
    const { visibility: _omitted, ...withoutVisibility } = dayResponse;
    const weather = WeatherMapper.toDomain(withoutVisibility);

    expect(weather.visibilityM).toBeNull();
  });

  it('should report unknown cloud cover as null instead of inventing a range', () => {
    const { clouds: _omitted, ...withoutClouds } = dayResponse;
    const weather = WeatherMapper.toDomain(withoutClouds);

    expect(weather.cloudCoverPct).toBeNull();
  });

  it('should report unknown pressure as null', () => {
    const weather = WeatherMapper.toDomain({
      ...nightResponse,
      main: { ...nightResponse.main },
    });

    expect(weather.pressureHpa).toBeNull();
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
