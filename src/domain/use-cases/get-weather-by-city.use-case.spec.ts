import { describe, it, expect, vi } from 'vitest';
import { GetWeatherByCityUseCase } from './get-weather-by-city.use-case';
import { IWeatherRepository } from '../repositories/weather.repository';
import { makeWeather } from '../../testing/weather.factory';

describe('GetWeatherByCityUseCase', () => {
  function createMockRepo(): IWeatherRepository {
    return {
      getCurrentWeather: vi.fn(),
      getWeatherByCoordinates: vi.fn(),
      getForecast: vi.fn(),
      getForecastByCoordinates: vi.fn(),
    };
  }

  it('should call repository.getCurrentWeather with the provided city', async () => {
    const mockWeather = makeWeather({ city: 'London', country: 'GB', temperature: 20 });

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
    const tokyoWeather = makeWeather({ city: 'Tokyo', country: 'JP', temperature: 28 });

    const mockRepo = createMockRepo();
    vi.mocked(mockRepo.getCurrentWeather).mockResolvedValue(tokyoWeather);

    const useCase = new GetWeatherByCityUseCase(mockRepo);
    const result = await useCase.execute('Tokyo');

    expect(mockRepo.getCurrentWeather).toHaveBeenCalledWith('Tokyo');
    expect(result.city).toBe('Tokyo');
    expect(result.temperature).toBe(28);
  });
});
