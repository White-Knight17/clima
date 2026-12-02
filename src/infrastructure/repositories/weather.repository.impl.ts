import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { IWeatherRepository } from '../../domain/repositories/weather.repository';
import { Weather } from '../../domain/models/weather.model';
import { Forecast } from '../../domain/models/forecast.model';
import { WeatherApiService } from '../api/weather-api.service';
import { WeatherMapper } from '../mappers/weather.mapper';
import { ForecastMapper } from '../mappers/forecast.mapper';

@Injectable()
export class WeatherRepositoryImpl implements IWeatherRepository {
  constructor(private readonly apiService: WeatherApiService) {}

  async getCurrentWeather(city: string): Promise<Weather> {
    const response = await firstValueFrom(this.apiService.getCurrentWeather(city));
    return WeatherMapper.toDomain(response);
  }

  async getWeatherByCoordinates(lat: number, lon: number): Promise<Weather> {
    const response = await firstValueFrom(
      this.apiService.getWeatherByCoords(lat, lon),
    );
    return WeatherMapper.toDomain(response);
  }

  async getForecast(city: string): Promise<Forecast[]> {
    const response = await firstValueFrom(this.apiService.getForecast(city));
    return ForecastMapper.toDomain(response);
  }

  async getForecastByCoordinates(lat: number, lon: number): Promise<Forecast[]> {
    const response = await firstValueFrom(
      this.apiService.getForecastByCoords(lat, lon),
    );
    return ForecastMapper.toDomain(response);
  }
}
