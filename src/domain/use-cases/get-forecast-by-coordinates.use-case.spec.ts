import { describe, it, expect, vi } from 'vitest';
import { GetForecastByCoordinatesUseCase } from './get-forecast-by-coordinates.use-case';
import { IWeatherRepository } from '../repositories/weather.repository';
import { makeForecast } from '../../testing/weather.factory';

describe('GetForecastByCoordinatesUseCase', () => {
  function createMockRepo(): IWeatherRepository {
    return {
      getCurrentWeather: vi.fn(),
      getWeatherByCoordinates: vi.fn(),
      getForecast: vi.fn(),
      getForecastByCoordinates: vi.fn(),
    };
  }

  it('should request the forecast for the provided coordinates', async () => {
    const mockForecasts = [
      makeForecast({ dayName: 'Mon' }),
      makeForecast({ date: '2026-08-02', dayName: 'Tue' }),
    ];
    const mockRepo = createMockRepo();
    vi.mocked(mockRepo.getForecastByCoordinates).mockResolvedValue(mockForecasts);

    const useCase = new GetForecastByCoordinatesUseCase(mockRepo);
    const result = await useCase.execute(-34.61, -58.38);

    expect(mockRepo.getForecastByCoordinates).toHaveBeenCalledWith(-34.61, -58.38);
    expect(result).toHaveLength(2);
  });

  it('should propagate errors from the repository', async () => {
    const mockRepo = createMockRepo();
    vi.mocked(mockRepo.getForecastByCoordinates).mockRejectedValue(
      new Error('Forecast unavailable'),
    );

    const useCase = new GetForecastByCoordinatesUseCase(mockRepo);

    await expect(useCase.execute(0, 0)).rejects.toThrow('Forecast unavailable');
  });
});
