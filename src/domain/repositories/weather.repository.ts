import { Weather } from '../models/weather.model';
import { Forecast } from '../models/forecast.model';

export interface IWeatherRepository {
  getCurrentWeather(city: string): Promise<Weather>;
  getWeatherByCoordinates(lat: number, lon: number): Promise<Weather>;
  getForecast(city: string): Promise<Forecast[]>;
  getForecastByCoordinates(lat: number, lon: number): Promise<Forecast[]>;
}
