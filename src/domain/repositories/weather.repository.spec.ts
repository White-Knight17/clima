import { describe, it, expect } from 'vitest';
import { IWeatherRepository } from './weather.repository';
import { Weather } from '../models/weather.model';
import { Forecast } from '../models/forecast.model';
import { makeWeather, makeForecast } from '../../testing/weather.factory';

describe('IWeatherRepository interface', () => {
  function createRepo(overrides: Partial<IWeatherRepository> = {}): IWeatherRepository {
    const fallbackWeather = makeWeather();

    return {
      getCurrentWeather: async () => fallbackWeather,
      getWeatherByCoordinates: async () => fallbackWeather,
      getForecast: async () => [],
      getForecastByCoordinates: async () => [],
      ...overrides,
    };
  }

  it('should define getCurrentWeather method with correct signature', async () => {
    const mockWeather: Weather = makeWeather({ city: 'London', country: 'GB', temperature: 20 });

    const mockRepo = createRepo({
      getCurrentWeather: async (city: string): Promise<Weather> => {
        expect(city).toBe('London');
        return mockWeather;
      },
    });

    const result = await mockRepo.getCurrentWeather('London');
    expect(result.city).toBe('London');
    expect(result.temperature).toBe(20);
  });

  it('should define getWeatherByCoordinates method with correct signature', async () => {
    const mockWeather: Weather = makeWeather({ city: 'Paris', country: 'FR' });

    const mockRepo = createRepo({
      getWeatherByCoordinates: async (lat: number, lon: number): Promise<Weather> => {
        expect(lat).toBe(48.8566);
        expect(lon).toBe(2.3522);
        return mockWeather;
      },
    });

    const result = await mockRepo.getWeatherByCoordinates(48.8566, 2.3522);
    expect(result.city).toBe('Paris');
  });

  it('should define getForecast method returning Forecast[]', async () => {
    const mockForecasts: Forecast[] = [
      makeForecast({ dayName: 'Mon' }),
      makeForecast({ date: '2026-08-02', dayName: 'Tue' }),
    ];

    const mockRepo = createRepo({
      getForecast: async (city: string): Promise<Forecast[]> => {
        expect(city).toBe('Tokyo');
        return mockForecasts;
      },
    });

    const result = await mockRepo.getForecast('Tokyo');
    expect(result).toHaveLength(2);
    expect(result[0].dayName).toBe('Mon');
    expect(result[1].dayName).toBe('Tue');
  });

  it('should define getForecastByCoordinates so a located visit has a forecast', async () => {
    const mockForecasts: Forecast[] = [makeForecast({ dayName: 'Wed' })];

    const mockRepo = createRepo({
      getForecastByCoordinates: async (lat: number, lon: number): Promise<Forecast[]> => {
        expect(lat).toBe(-34.61);
        expect(lon).toBe(-58.38);
        return mockForecasts;
      },
    });

    const result = await mockRepo.getForecastByCoordinates(-34.61, -58.38);
    expect(result).toHaveLength(1);
    expect(result[0].dayName).toBe('Wed');
  });

  it('should propagate errors from the repository', async () => {
    const errorRepo = createRepo({
      getCurrentWeather: async () => {
        throw new Error('City not found');
      },
      getWeatherByCoordinates: async () => {
        throw new Error('Location not found');
      },
      getForecast: async () => {
        throw new Error('Forecast unavailable');
      },
    });

    await expect(errorRepo.getCurrentWeather('invalid')).rejects.toThrow('City not found');
    await expect(errorRepo.getWeatherByCoordinates(0, 0)).rejects.toThrow('Location not found');
    await expect(errorRepo.getForecast('invalid')).rejects.toThrow('Forecast unavailable');
  });
});
