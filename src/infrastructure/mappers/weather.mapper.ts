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
      rainMm1h: response.rain?.['1h'] ?? 0,
      snowMm1h: response.snow?.['1h'] ?? 0,
      visibilityM: response.visibility ?? null,
      pressureHpa: response.main.pressure ?? null,
      cloudCoverPct: response.clouds?.all ?? null,
      latitude: response.coord?.lat ?? null,
      longitude: response.coord?.lon ?? null,
      sunriseUnix: response.sys.sunrise,
      sunsetUnix: response.sys.sunset,
      observedAtUnix: response.dt,
      icon: response.weather[0]?.icon ?? '',
      isNight,
    };
  }
}
