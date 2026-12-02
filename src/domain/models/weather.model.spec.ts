import { describe, it, expect } from 'vitest';
import { Weather } from './weather.model';

describe('Weather model', () => {
  it('should create a valid Weather entity with all required fields', () => {
    const weather: Weather = {
      city: 'London',
      country: 'GB',
      temperature: 24.5,
      feelsLike: 23.0,
      humidity: 65,
      description: 'clear sky',
      conditionCode: 800,
      windSpeed: 3.6,
      windDirection: 220,
      rainMm1h: 0,
      snowMm1h: 0,
      visibilityM: 10000,
      pressureHpa: 1013,
      cloudCoverPct: 12,
      latitude: 51.51,
      longitude: -0.13,
      sunriseUnix: 1000,
      sunsetUnix: 2000,
      observedAtUnix: 1500,
      icon: '01d',
      isNight: false,
    };

    expect(weather.city).toBe('London');
    expect(weather.country).toBe('GB');
    expect(weather.temperature).toBe(24.5);
    expect(weather.feelsLike).toBe(23.0);
    expect(weather.humidity).toBe(65);
    expect(weather.description).toBe('clear sky');
    expect(weather.conditionCode).toBe(800);
    expect(weather.windSpeed).toBe(3.6);
    expect(weather.windDirection).toBe(220);
    expect(weather.rainMm1h).toBe(0);
    expect(weather.visibilityM).toBe(10000);
    expect(weather.pressureHpa).toBe(1013);
    expect(weather.cloudCoverPct).toBe(12);
    expect(weather.icon).toBe('01d');
    expect(weather.isNight).toBe(false);
  });

  it('should allow unknown measurements to be null instead of a fabricated value', () => {
    const partial: Weather = {
      city: 'Reykjavik',
      country: 'IS',
      temperature: 4,
      feelsLike: 1,
      humidity: 90,
      description: 'overcast clouds',
      conditionCode: 804,
      windSpeed: 9,
      windDirection: 300,
      rainMm1h: 0,
      snowMm1h: 0,
      visibilityM: null,
      pressureHpa: null,
      cloudCoverPct: null,
      latitude: null,
      longitude: null,
      sunriseUnix: 0,
      sunsetUnix: 0,
      observedAtUnix: 0,
      icon: '04d',
      isNight: false,
    };

    expect(partial.visibilityM).toBeNull();
    expect(partial.pressureHpa).toBeNull();
    expect(partial.cloudCoverPct).toBeNull();
  });

  it('should correctly identify nighttime weather', () => {
    const nightWeather: Weather = {
      city: 'Paris',
      country: 'FR',
      temperature: 15.0,
      feelsLike: 14.0,
      humidity: 78,
      description: 'few clouds',
      conditionCode: 801,
      windSpeed: 2.1,
      windDirection: 180,
      rainMm1h: 0,
      snowMm1h: 0,
      visibilityM: 8000,
      pressureHpa: 1008,
      cloudCoverPct: 30,
      latitude: 48.85,
      longitude: 2.35,
      sunriseUnix: 1000,
      sunsetUnix: 2000,
      observedAtUnix: 2100,
      icon: '01n',
      isNight: true,
    };

    expect(nightWeather.isNight).toBe(true);
    expect(nightWeather.icon).toBe('01n');
  });

  it('should handle subzero temperatures correctly', () => {
    const coldWeather: Weather = {
      city: 'Moscow',
      country: 'RU',
      temperature: -10.0,
      feelsLike: -15.5,
      humidity: 80,
      description: 'snow',
      conditionCode: 601,
      windSpeed: 5.0,
      windDirection: 350,
      rainMm1h: 0,
      snowMm1h: 2.4,
      visibilityM: 2500,
      pressureHpa: 1020,
      cloudCoverPct: 100,
      latitude: 55.75,
      longitude: 37.61,
      sunriseUnix: 1000,
      sunsetUnix: 2000,
      observedAtUnix: 1500,
      icon: '13d',
      isNight: false,
    };

    expect(coldWeather.temperature).toBe(-10.0);
    expect(coldWeather.feelsLike).toBe(-15.5);
    expect(coldWeather.snowMm1h).toBe(2.4);
    expect(coldWeather.description).toBe('snow');
  });
});
