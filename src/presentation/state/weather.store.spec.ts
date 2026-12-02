import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { WeatherStore } from './weather.store';
import { WEATHER_REPOSITORY_TOKEN } from '../../domain/repositories/weather.repository.token';
import { IWeatherRepository } from '../../domain/repositories/weather.repository';
import { Weather } from '../../domain/models/weather.model';
import { Forecast } from '../../domain/models/forecast.model';

function createMockWeather(overrides: Partial<Weather> = {}): Weather {
  return {
    city: 'Madrid',
    country: 'ES',
    temperature: 24,
    feelsLike: 22,
    humidity: 65,
    description: 'clear sky',
    conditionCode: 800,
    windSpeed: 3.6,
    windDirection: 220,
    rainMm1h: 0,
    snowMm1h: 0,
    visibilityM: 10000,
    pressureHpa: 1013,
    cloudCoverPct: 20,
    latitude: 40.41,
    longitude: -3.7,
    sunriseUnix: 1700000000,
    sunsetUnix: 1700040000,
    observedAtUnix: 1700020000,
    icon: '01d',
    isNight: false,
    ...overrides,
  };
}

function createMockForecast(overrides: Partial<Forecast> = {}): Forecast {
  return {
    date: '2026-08-01',
    dayName: 'Mon',
    highTemp: 28,
    lowTemp: 18,
    conditionCode: 800,
    description: 'clear sky',
    icon: '01d',
    precipitationChancePct: 0,
    ...overrides,
  };
}

describe('WeatherStore', () => {
  let store: WeatherStore;
  let mockRepo: IWeatherRepository;

  beforeEach(() => {
    mockRepo = {
      getCurrentWeather: vi.fn(),
      getWeatherByCoordinates: vi.fn(),
      getForecast: vi.fn(),
      getForecastByCoordinates: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        WeatherStore,
        { provide: WEATHER_REPOSITORY_TOKEN, useValue: mockRepo },
      ],
    });

    store = TestBed.inject(WeatherStore);
  });

  describe('initial state', () => {
    it('should have null currentWeather', () => {
      expect(store.currentWeather()).toBeNull();
    });

    it('should have null forecast', () => {
      expect(store.forecast()).toBeNull();
    });

    it('should have isLoading false', () => {
      expect(store.isLoading()).toBe(false);
    });

    it('should have null error', () => {
      expect(store.error()).toBeNull();
    });

    it('should have empty searchQuery', () => {
      expect(store.searchQuery()).toBe('');
    });
  });

  describe('searchCity', () => {
    it('should set isLoading=true, call use case, and update signals on success', async () => {
      const weather = createMockWeather();
      const forecast = createMockForecast();
      vi.mocked(mockRepo.getCurrentWeather).mockResolvedValue(weather);
      vi.mocked(mockRepo.getForecast).mockResolvedValue([forecast]);

      const promise = store.searchCity('Madrid');

      expect(store.isLoading()).toBe(true);
      expect(store.searchQuery()).toBe('Madrid');

      await promise;

      expect(store.currentWeather()).toEqual(weather);
      expect(store.forecast()).toEqual([forecast]);
      expect(store.isLoading()).toBe(false);
      expect(store.error()).toBeNull();
    });

    it('should set error on failure and reset isLoading', async () => {
      vi.mocked(mockRepo.getCurrentWeather).mockRejectedValue(new Error('City not found'));

      await store.searchCity('invalid');

      expect(store.error()).toBe('City not found');
      expect(store.isLoading()).toBe(false);
      expect(store.currentWeather()).toBeNull();
    });

    it('should not search for empty query', async () => {
      await store.searchCity('');

      expect(mockRepo.getCurrentWeather).not.toHaveBeenCalled();
      expect(store.error()).toBe('Please enter a city name');
      expect(store.isLoading()).toBe(false);
    });

    it('should handle search for a different city', async () => {
      const tokyo: Weather = createMockWeather({ city: 'Tokyo', country: 'JP', temperature: 28 });
      vi.mocked(mockRepo.getCurrentWeather).mockResolvedValue(tokyo);
      vi.mocked(mockRepo.getForecast).mockResolvedValue([]);

      await store.searchCity('Tokyo');

      expect(mockRepo.getCurrentWeather).toHaveBeenCalledWith('Tokyo');
      expect(store.currentWeather()?.city).toBe('Tokyo');
      expect(store.currentWeather()?.temperature).toBe(28);
    });
  });

  describe('loadWeatherByCoordinates', () => {
    it('should call coordinate use case and update currentWeather', async () => {
      const weather = createMockWeather({ city: 'Paris', latitude: 48.8566, longitude: 2.3522 });
      vi.mocked(mockRepo.getWeatherByCoordinates).mockResolvedValue(weather);
      vi.mocked(mockRepo.getForecastByCoordinates).mockResolvedValue([]);

      await store.loadWeatherByCoordinates(48.8566, 2.3522);

      expect(mockRepo.getWeatherByCoordinates).toHaveBeenCalledWith(48.8566, 2.3522);
      expect(store.currentWeather()?.city).toBe('Paris');
      expect(store.isLoading()).toBe(false);
    });

    it('should load the forecast for the same coordinates so a first visit is complete', async () => {
      const weather = createMockWeather({ city: 'Paris' });
      const forecast = [
        createMockForecast({ dayName: 'Mon' }),
        createMockForecast({ date: '2026-08-02', dayName: 'Tue' }),
      ];
      vi.mocked(mockRepo.getWeatherByCoordinates).mockResolvedValue(weather);
      vi.mocked(mockRepo.getForecastByCoordinates).mockResolvedValue(forecast);

      await store.loadWeatherByCoordinates(48.8566, 2.3522);

      expect(mockRepo.getForecastByCoordinates).toHaveBeenCalledWith(48.8566, 2.3522);
      expect(store.forecast()).toEqual(forecast);
      expect(store.isLoading()).toBe(false);
    });

    it('should keep the current weather when only the forecast request fails', async () => {
      const weather = createMockWeather({ city: 'Paris' });
      vi.mocked(mockRepo.getWeatherByCoordinates).mockResolvedValue(weather);
      vi.mocked(mockRepo.getForecastByCoordinates).mockRejectedValue(
        new Error('Forecast unavailable'),
      );

      await store.loadWeatherByCoordinates(48.8566, 2.3522);

      expect(store.currentWeather()).toEqual(weather);
      expect(store.forecast()).toBeNull();
      expect(store.isLoading()).toBe(false);
    });

    it('should set error on geolocation failure', async () => {
      vi.mocked(mockRepo.getWeatherByCoordinates).mockRejectedValue(
        new Error('Unable to detect your location'),
      );

      await store.loadWeatherByCoordinates(0, 0);

      expect(store.error()).toBe('Unable to detect your location');
      expect(store.isLoading()).toBe(false);
    });
  });

  describe('clearError', () => {
    it('should set error to null', () => {
      // Simulate setting an error state
      (store as any).error.set('Some error');
      expect(store.error()).toBe('Some error');

      store.clearError();

      expect(store.error()).toBeNull();
    });
  });

  describe('computed signals', () => {
    it('hasWeather should be false when currentWeather is null', () => {
      expect(store.hasWeather()).toBe(false);
    });

    it('hasWeather should be true when currentWeather is set', async () => {
      vi.mocked(mockRepo.getCurrentWeather).mockResolvedValue(createMockWeather());
      vi.mocked(mockRepo.getForecast).mockResolvedValue([]);

      await store.searchCity('Madrid');

      expect(store.hasWeather()).toBe(true);
    });

    it('hasError should be false initially', () => {
      expect(store.hasError()).toBe(false);
    });

    it('hasError should be true when error is set', async () => {
      vi.mocked(mockRepo.getCurrentWeather).mockRejectedValue(new Error('Some error'));

      await store.searchCity('bad');

      expect(store.hasError()).toBe(true);
    });

    it('weatherCondition should be null initially', () => {
      expect(store.weatherCondition()).toBeNull();
    });

    it('weatherCondition should return description when weather is loaded', async () => {
      vi.mocked(mockRepo.getCurrentWeather).mockResolvedValue(
        createMockWeather({ description: 'few clouds' }),
      );
      vi.mocked(mockRepo.getForecast).mockResolvedValue([]);

      await store.searchCity('Madrid');

      expect(store.weatherCondition()).toBe('few clouds');
    });
  });
});
