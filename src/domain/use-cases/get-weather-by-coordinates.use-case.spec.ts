import { describe, it, expect, vi } from 'vitest';
import { GetWeatherByCoordinatesUseCase } from './get-weather-by-coordinates.use-case';
import { IWeatherRepository } from '../repositories/weather.repository';
import { Weather } from '../models/weather.model';

describe('GetWeatherByCoordinatesUseCase', () => {
  function createMockRepo(): IWeatherRepository {
    return {
      getCurrentWeather: vi.fn(),
      getWeatherByCoordinates: vi.fn(),
      getForecast: vi.fn(),
    };
  }

  it('should call repository.getWeatherByCoordinates with provided coordinates', async () => {
    const mockWeather: Weather = {
      city: 'Paris',
      country: 'FR',
      temperature: 22,
      feelsLike: 20,
      humidity: 55,
      description: 'few clouds',
      conditionCode: 801,
      windSpeed: 3.0,
      windDirection: 180,
      precipitation: 10,
      icon: '02d',
      isNight: false,
    };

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
    const mockWeather: Weather = {
      city: 'Sydney',
      country: 'AU',
      temperature: 15,
      feelsLike: 13,
      humidity: 60,
      description: 'partly cloudy',
      conditionCode: 802,
      windSpeed: 4.0,
      windDirection: 270,
      precipitation: 5,
      icon: '03d',
      isNight: false,
    };

    const mockRepo = createMockRepo();
    vi.mocked(mockRepo.getWeatherByCoordinates).mockResolvedValue(mockWeather);

    const useCase = new GetWeatherByCoordinatesUseCase(mockRepo);
    const result = await useCase.execute(-33.8688, 151.2093);

    expect(mockRepo.getWeatherByCoordinates).toHaveBeenCalledWith(-33.8688, 151.2093);
    expect(result.city).toBe('Sydney');
  });
});
