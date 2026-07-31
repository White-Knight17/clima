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
      precipitation: 0,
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
    expect(weather.precipitation).toBe(0);
    expect(weather.icon).toBe('01d');
    expect(weather.isNight).toBe(false);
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
      precipitation: 5,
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
      precipitation: 80,
      icon: '13d',
      isNight: false,
    };

    expect(coldWeather.temperature).toBe(-10.0);
    expect(coldWeather.feelsLike).toBe(-15.5);
    expect(coldWeather.description).toBe('snow');
  });
});
