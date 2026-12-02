import { describe, it, expect, vi } from 'vitest';
import { firstValueFrom, of, throwError } from 'rxjs';
import { WeatherRepositoryImpl } from './weather.repository.impl';
import { WeatherApiService } from '../api/weather-api.service';
import { OpenWeatherCurrentResponse, OpenWeatherForecastResponse } from '../api/api-types';

describe('WeatherRepositoryImpl', () => {
  function createMockApiService(): WeatherApiService {
    return {
      getCurrentWeather: vi.fn(),
      getWeatherByCoords: vi.fn(),
      getForecast: vi.fn(),
      getForecastByCoords: vi.fn(),
      geocode: vi.fn(),
    } as unknown as WeatherApiService;
  }

  const mockApiWeather: OpenWeatherCurrentResponse = {
    name: 'London',
    sys: { country: 'GB', sunrise: 1722470400, sunset: 1722520800 },
    main: { temp: 24.5, feels_like: 23.0, humidity: 65 },
    weather: [{ id: 800, description: 'clear sky', icon: '01d' }],
    wind: { speed: 3.6, deg: 220 },
    dt: 1722495600, // daytime
  };

  const mockApiForecast: OpenWeatherForecastResponse = {
    list: [
      {
        dt: 1722470400,
        main: { temp: 20, temp_min: 18, temp_max: 22, humidity: 70 },
        weather: [{ id: 800, description: 'clear sky', icon: '01d' }],
        dt_txt: '2026-08-01 12:00:00',
      },
    ],
  };

  it('should call WeatherApiService.getCurrentWeather and map through WeatherMapper', async () => {
    const mockService = createMockApiService();
    vi.mocked(mockService.getCurrentWeather).mockReturnValue(of(mockApiWeather));

    const repo = new WeatherRepositoryImpl(mockService);
    const weather = await repo.getCurrentWeather('London');

    expect(mockService.getCurrentWeather).toHaveBeenCalledWith('London');
    expect(weather.city).toBe('London');
    expect(weather.temperature).toBe(24.5);
    expect(weather.description).toBe('clear sky');
    expect(weather.isNight).toBe(false);
    expect(weather.country).toBe('GB');
  });

  it('should call WeatherApiService.getForecast and map through ForecastMapper', async () => {
    const mockService = createMockApiService();
    vi.mocked(mockService.getForecast).mockReturnValue(of(mockApiForecast));

    const repo = new WeatherRepositoryImpl(mockService);
    const forecasts = await repo.getForecast('London');

    expect(mockService.getForecast).toHaveBeenCalledWith('London');
    expect(forecasts.length).toBe(1);
    expect(forecasts[0].highTemp).toBe(20);
  });

  it('should call WeatherApiService.getWeatherByCoords and map through WeatherMapper for coordinates', async () => {
    const mockService = createMockApiService();
    vi.mocked(mockService.getWeatherByCoords).mockReturnValue(of(mockApiWeather));

    const repo = new WeatherRepositoryImpl(mockService);
    const weather = await repo.getWeatherByCoordinates(51.51, -0.13);

    expect(mockService.getWeatherByCoords).toHaveBeenCalledWith(51.51, -0.13);
    expect(weather.city).toBe('London');
  });

  it('should map the forecast for coordinates through ForecastMapper', async () => {
    const mockService = createMockApiService();
    vi.mocked(mockService.getForecastByCoords).mockReturnValue(of(mockApiForecast));

    const repo = new WeatherRepositoryImpl(mockService);
    const forecasts = await repo.getForecastByCoordinates(51.51, -0.13);

    expect(mockService.getForecastByCoords).toHaveBeenCalledWith(51.51, -0.13);
    expect(forecasts[0].highTemp).toBe(20);
  });

  it('should propagate errors from the API service', async () => {
    const mockService = createMockApiService();
    vi.mocked(mockService.getCurrentWeather).mockReturnValue(
      throwError(() => new Error('City not found')),
    );

    const repo = new WeatherRepositoryImpl(mockService);

    await expect(repo.getCurrentWeather('invalid')).rejects.toThrow('City not found');
  });
});
