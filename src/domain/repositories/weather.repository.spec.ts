import { describe, it, expect } from 'vitest';
import { IWeatherRepository } from './weather.repository';
import { Weather } from '../models/weather.model';
import { Forecast } from '../models/forecast.model';

describe('IWeatherRepository interface', () => {
  it('should define getCurrentWeather method with correct signature', async () => {
    const mockWeather: Weather = {
      city: 'London',
      country: 'GB',
      temperature: 20,
      feelsLike: 18,
      humidity: 60,
      description: 'clear sky',
      conditionCode: 800,
      windSpeed: 3,
      windDirection: 200,
      precipitation: 0,
      icon: '01d',
      isNight: false,
    };

    const mockRepo: IWeatherRepository = {
      getCurrentWeather: async (city: string): Promise<Weather> => {
        expect(city).toBe('London');
        return mockWeather;
      },
      getWeatherByCoordinates: async (): Promise<Weather> => mockWeather,
      getForecast: async (): Promise<Forecast[]> => [],
    };

    const result = await mockRepo.getCurrentWeather('London');
    expect(result.city).toBe('London');
    expect(result.temperature).toBe(20);
  });

  it('should define getWeatherByCoordinates method with correct signature', async () => {
    const mockWeather: Weather = {
      city: 'Paris',
      country: 'FR',
      temperature: 22,
      feelsLike: 20,
      humidity: 55,
      description: 'few clouds',
      conditionCode: 801,
      windSpeed: 2.5,
      windDirection: 150,
      precipitation: 10,
      icon: '02d',
      isNight: false,
    };

    const mockRepo: IWeatherRepository = {
      getCurrentWeather: async () => mockWeather,
      getWeatherByCoordinates: async (lat: number, lon: number): Promise<Weather> => {
        expect(lat).toBe(48.8566);
        expect(lon).toBe(2.3522);
        return mockWeather;
      },
      getForecast: async () => [],
    };

    const result = await mockRepo.getWeatherByCoordinates(48.8566, 2.3522);
    expect(result.city).toBe('Paris');
  });

  it('should define getForecast method returning Forecast[]', async () => {
    const mockForecasts: Forecast[] = [
      { date: '2026-08-01', dayName: 'Mon', highTemp: 25, lowTemp: 18, conditionCode: 800, description: 'clear', icon: '01d' },
      { date: '2026-08-02', dayName: 'Tue', highTemp: 23, lowTemp: 17, conditionCode: 801, description: 'clouds', icon: '02d' },
    ];

    const mockRepo: IWeatherRepository = {
      getCurrentWeather: async () => ({ city: '', country: '', temperature: 0, feelsLike: 0, humidity: 0, description: '', conditionCode: 0, windSpeed: 0, windDirection: 0, precipitation: 0, icon: '', isNight: false }),
      getWeatherByCoordinates: async () => ({ city: '', country: '', temperature: 0, feelsLike: 0, humidity: 0, description: '', conditionCode: 0, windSpeed: 0, windDirection: 0, precipitation: 0, icon: '', isNight: false }),
      getForecast: async (city: string): Promise<Forecast[]> => {
        expect(city).toBe('Tokyo');
        return mockForecasts;
      },
    };

    const result = await mockRepo.getForecast('Tokyo');
    expect(result).toHaveLength(2);
    expect(result[0].dayName).toBe('Mon');
    expect(result[1].dayName).toBe('Tue');
  });

  it('should propagate errors from the repository', async () => {
    const errorRepo: IWeatherRepository = {
      getCurrentWeather: async () => { throw new Error('City not found'); },
      getWeatherByCoordinates: async () => { throw new Error('Location not found'); },
      getForecast: async () => { throw new Error('Forecast unavailable'); },
    };

    await expect(errorRepo.getCurrentWeather('invalid')).rejects.toThrow('City not found');
    await expect(errorRepo.getWeatherByCoordinates(0, 0)).rejects.toThrow('Location not found');
    await expect(errorRepo.getForecast('invalid')).rejects.toThrow('Forecast unavailable');
  });
});
