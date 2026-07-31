import { Weather } from '../../domain/models/weather.model';
import { OpenWeatherCurrentResponse } from '../api/api-types';

export class WeatherMapper {
  static toDomain(response: OpenWeatherCurrentResponse): Weather {
    const isNight = response.dt < response.sys.sunrise || response.dt > response.sys.sunset;

    return {
      city: response.name,
      country: response.sys.country,
      temperature: response.main.temp,
      feelsLike: response.main.feels_like,
      humidity: response.main.humidity,
      description: response.weather[0]?.description ?? '',
      conditionCode: response.weather[0]?.id ?? 0,
      windSpeed: response.wind.speed,
      windDirection: response.wind.deg,
      precipitation: 0,
      icon: response.weather[0]?.icon ?? '',
      isNight,
    };
  }
}
