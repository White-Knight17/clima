import { Injectable, Inject, signal, computed } from '@angular/core';
import { WEATHER_REPOSITORY_TOKEN } from '../../domain/repositories/weather.repository.token';
import { IWeatherRepository } from '../../domain/repositories/weather.repository';
import { GetWeatherByCityUseCase } from '../../domain/use-cases/get-weather-by-city.use-case';
import { GetWeatherByCoordinatesUseCase } from '../../domain/use-cases/get-weather-by-coordinates.use-case';
import { GetForecastUseCase } from '../../domain/use-cases/get-forecast.use-case';
import { GetForecastByCoordinatesUseCase } from '../../domain/use-cases/get-forecast-by-coordinates.use-case';
import { Weather } from '../../domain/models/weather.model';
import { Forecast } from '../../domain/models/forecast.model';

@Injectable({ providedIn: 'root' })
export class WeatherStore {
  readonly currentWeather = signal<Weather | null>(null);
  readonly forecast = signal<Forecast[] | null>(null);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);
  readonly searchQuery = signal('');

  readonly hasWeather = computed(() => this.currentWeather() !== null);
  readonly hasError = computed(() => this.error() !== null);
  readonly weatherCondition = computed(() => this.currentWeather()?.description ?? null);

  private readonly getWeatherByCity: GetWeatherByCityUseCase;
  private readonly getWeatherByCoordinates: GetWeatherByCoordinatesUseCase;
  private readonly getForecast: GetForecastUseCase;
  private readonly getForecastByCoordinates: GetForecastByCoordinatesUseCase;

  constructor(@Inject(WEATHER_REPOSITORY_TOKEN) repository: IWeatherRepository) {
    this.getWeatherByCity = new GetWeatherByCityUseCase(repository);
    this.getWeatherByCoordinates = new GetWeatherByCoordinatesUseCase(repository);
    this.getForecast = new GetForecastUseCase(repository);
    this.getForecastByCoordinates = new GetForecastByCoordinatesUseCase(repository);
  }

  async searchCity(query: string): Promise<void> {
    const trimmed = query.trim();

    if (!trimmed) {
      this.error.set('Please enter a city name');
      this.isLoading.set(false);
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);
    this.searchQuery.set(trimmed);

    try {
      const [weather, forecast] = await Promise.all([
        this.getWeatherByCity.execute(trimmed),
        this.getForecast.execute(trimmed),
      ]);
      this.currentWeather.set(weather);
      this.forecast.set(forecast);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
      this.error.set(message);
    } finally {
      this.isLoading.set(false);
    }
  }

  async loadWeatherByCoordinates(lat: number, lon: number): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const [weather, forecast] = await Promise.all([
        this.getWeatherByCoordinates.execute(lat, lon),
        this.getForecastByCoordinates.execute(lat, lon).catch(() => null),
      ]);
      this.currentWeather.set(weather);
      this.forecast.set(forecast);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
      this.error.set(message);
    } finally {
      this.isLoading.set(false);
    }
  }

  clearError(): void {
    this.error.set(null);
  }
}
