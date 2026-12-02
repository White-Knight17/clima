import { describe, it, expect, vi } from 'vitest';
import { GetForecastUseCase } from './get-forecast.use-case';
import { IWeatherRepository } from '../repositories/weather.repository';
import { makeForecast } from '../../testing/weather.factory';

describe('GetForecastUseCase', () => {
  function createMockRepo(): IWeatherRepository {
    return {
      getCurrentWeather: vi.fn(),
      getWeatherByCoordinates: vi.fn(),
      getForecast: vi.fn(),
      getForecastByCoordinates: vi.fn(),
    };
  }

  it('should call repository.getForecast with the provided city', async () => {
    const mockForecasts = [
      makeForecast({ dayName: 'Mon' }),
      makeForecast({ date: '2026-08-02', dayName: 'Tue' }),
      makeForecast({ date: '2026-08-03', dayName: 'Wed' }),
      makeForecast({ date: '2026-08-04', dayName: 'Thu' }),
      makeForecast({ date: '2026-08-05', dayName: 'Fri' }),
    ];

    const mockRepo = createMockRepo();
    vi.mocked(mockRepo.getForecast).mockResolvedValue(mockForecasts);

    const useCase = new GetForecastUseCase(mockRepo);
    const result = await useCase.execute('London');

    expect(mockRepo.getForecast).toHaveBeenCalledWith('London');
    expect(mockRepo.getForecast).toHaveBeenCalledTimes(1);
    expect(result).toHaveLength(5);
    expect(result[0].dayName).toBe('Mon');
    expect(result[4].dayName).toBe('Fri');
  });

  it('should propagate errors from the repository', async () => {
    const mockRepo = createMockRepo();
    vi.mocked(mockRepo.getForecast).mockRejectedValue(new Error('Forecast unavailable'));

    const useCase = new GetForecastUseCase(mockRepo);

    await expect(useCase.execute('invalid')).rejects.toThrow('Forecast unavailable');
  });

  it('should handle empty forecast results', async () => {
    const mockRepo = createMockRepo();
    vi.mocked(mockRepo.getForecast).mockResolvedValue([]);

    const useCase = new GetForecastUseCase(mockRepo);
    const result = await useCase.execute('UnknownCity');

    expect(result).toHaveLength(0);
    expect(mockRepo.getForecast).toHaveBeenCalledWith('UnknownCity');
  });
});
