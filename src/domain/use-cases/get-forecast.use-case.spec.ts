import { describe, it, expect, vi } from 'vitest';
import { GetForecastUseCase } from './get-forecast.use-case';
import { IWeatherRepository } from '../repositories/weather.repository';
import { Forecast } from '../models/forecast.model';

describe('GetForecastUseCase', () => {
  function createMockRepo(): IWeatherRepository {
    return {
      getCurrentWeather: vi.fn(),
      getWeatherByCoordinates: vi.fn(),
      getForecast: vi.fn(),
    };
  }

  it('should call repository.getForecast with the provided city', async () => {
    const mockForecasts: Forecast[] = [
      { date: '2026-08-01', dayName: 'Mon', highTemp: 25, lowTemp: 18, conditionCode: 800, description: 'clear', icon: '01d' },
      { date: '2026-08-02', dayName: 'Tue', highTemp: 27, lowTemp: 19, conditionCode: 801, description: 'few clouds', icon: '02d' },
      { date: '2026-08-03', dayName: 'Wed', highTemp: 22, lowTemp: 17, conditionCode: 500, description: 'light rain', icon: '10d' },
      { date: '2026-08-04', dayName: 'Thu', highTemp: 20, lowTemp: 15, conditionCode: 803, description: 'broken clouds', icon: '04d' },
      { date: '2026-08-05', dayName: 'Fri', highTemp: 24, lowTemp: 16, conditionCode: 800, description: 'clear', icon: '01d' },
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
