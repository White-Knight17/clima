import { describe, it, expect, vi } from 'vitest';
import { GetWeatherByCoordinatesUseCase } from './get-weather-by-coordinates.use-case';
import { IWeatherRepository } from '../repositories/weather.repository';
import { makeWeather } from '../../testing/weather.factory';

describe('GetWeatherByCoordinatesUseCase', () => {
  function createMockRepo(): IWeatherRepository {
    return {
      getCurrentWeather: vi.fn(),
      getWeatherByCoordinates: vi.fn(),
      getForecast: vi.fn(),
      getForecastByCoordinates: vi.fn(),
    };
  }

  it('should call repository.getWeatherByCoordinates with provided coordinates', async () => {
    const mockWeather = makeWeather({ city: 'Paris', country: 'FR', temperature: 22 });

    const mockRepo = createMockRepo();
    vi.mocked(mockRepo.getWeatherByCoordinates).mockResolvedValue(mockWeather);

    const useCase = new GetWeatherByCoordinatesUseCase(mockRepo);
    const result = await useCase.execute(48.8566, 2.3522);

    expect(mockRepo.getWeatherByCoordinates).toHaveBeenCalledWith(48.8566, 2.3522);
    expect(mockRepo.getWeatherByCoordinates).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockWeather);
    expect(result.city).toBe('Paris');
  });

  it('should propagate errors from the repository', async () => {
    const mockRepo = createMockRepo();
    vi.mocked(mockRepo.getWeatherByCoordinates).mockRejectedValue(
      new Error('Location not found'),
    );

    const useCase = new GetWeatherByCoordinatesUseCase(mockRepo);

    await expect(useCase.execute(0, 0)).rejects.toThrow('Location not found');
  });

  it('should handle southern hemisphere coordinates', async () => {
    const mockWeather = makeWeather({ city: 'Sydney', country: 'AU', temperature: 15 });

    const mockRepo = createMockRepo();
    vi.mocked(mockRepo.getWeatherByCoordinates).mockResolvedValue(mockWeather);

    const useCase = new GetWeatherByCoordinatesUseCase(mockRepo);
    const result = await useCase.execute(-33.8688, 151.2093);

    expect(mockRepo.getWeatherByCoordinates).toHaveBeenCalledWith(-33.8688, 151.2093);
    expect(result.city).toBe('Sydney');
  });
});
