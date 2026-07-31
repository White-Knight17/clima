import { describe, it, expect, vi } from 'vitest';
import { GetWeatherByCityUseCase } from './get-weather-by-city.use-case';
import { IWeatherRepository } from '../repositories/weather.repository';
import { Weather } from '../models/weather.model';

describe('GetWeatherByCityUseCase', () => {
  function createMockRepo(): IWeatherRepository {
    return {
      getCurrentWeather: vi.fn(),
      getWeatherByCoordinates: vi.fn(),
      getForecast: vi.fn(),
    };
  }

  it('should call repository.getCurrentWeather with the provided city', async () => {
    const mockWeather: Weather = {
      city: 'London',
      country: 'GB',
      temperature: 20,
      feelsLike: 18,
      humidity: 65,
      description: 'clear sky',
      conditionCode: 800,
      windSpeed: 3.6,
      windDirection: 220,
      precipitation: 0,
      icon: '01d',
      isNight: false,
    };

    const mockRepo = createMockRepo();
    vi.mocked(mockRepo.getCurrentWeather).mockResolvedValue(mockWeather);

    const useCase = new GetWeatherByCityUseCase(mockRepo);
    const result = await useCase.execute('London');

    expect(mockRepo.getCurrentWeather).toHaveBeenCalledWith('London');
    expect(mockRepo.getCurrentWeather).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockWeather);
    expect(result.city).toBe('London');
    expect(result.temperature).toBe(20);
  });

  it('should propagate errors from the repository', async () => {
    const mockRepo = createMockRepo();
    vi.mocked(mockRepo.getCurrentWeather).mockRejectedValue(new Error('City not found'));

    const useCase = new GetWeatherByCityUseCase(mockRepo);

    await expect(useCase.execute('invalid')).rejects.toThrow('City not found');
  });

  it('should handle different cities correctly', async () => {
    const tokyoWeather: Weather = {
      city: 'Tokyo',
      country: 'JP',
      temperature: 28,
      feelsLike: 30,
      humidity: 70,
      description: 'few clouds',
      conditionCode: 801,
      windSpeed: 2.0,
      windDirection: 90,
      precipitation: 0,
      icon: '02d',
      isNight: false,
    };

    const mockRepo = createMockRepo();
    vi.mocked(mockRepo.getCurrentWeather).mockResolvedValue(tokyoWeather);

    const useCase = new GetWeatherByCityUseCase(mockRepo);
    const result = await useCase.execute('Tokyo');

    expect(mockRepo.getCurrentWeather).toHaveBeenCalledWith('Tokyo');
    expect(result.city).toBe('Tokyo');
    expect(result.temperature).toBe(28);
  });
});
