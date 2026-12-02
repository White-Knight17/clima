import { Weather } from '../domain/models/weather.model';
import { Forecast } from '../domain/models/forecast.model';

/**
 * Test factories for the weather domain.
 *
 * Every field has a realistic default so a spec only states the values it
 * actually asserts on. Keeping these in one place means a new required field
 * does not force every spec in the repo to grow a literal.
 */
export function makeWeather(overrides: Partial<Weather> = {}): Weather {
  return {
    city: 'Buenos Aires',
    country: 'AR',
    temperature: 24.5,
    feelsLike: 25.1,
    humidity: 62,
    description: 'clear sky',
    conditionCode: 800,
    windSpeed: 3.6,
    windDirection: 220,
    rainMm1h: 0,
    snowMm1h: 0,
    visibilityM: 10000,
    pressureHpa: 1013,
    cloudCoverPct: 12,
    latitude: -34.61,
    longitude: -58.38,
    sunriseUnix: 1700000000,
    sunsetUnix: 1700040000,
    observedAtUnix: 1700020000,
    icon: '01d',
    isNight: false,
    ...overrides,
  };
}

export function makeForecast(overrides: Partial<Forecast> = {}): Forecast {
  return {
    date: '2026-08-01',
    dayName: 'Sat',
    highTemp: 25,
    lowTemp: 18,
    conditionCode: 800,
    description: 'clear sky',
    icon: '01d',
    precipitationChancePct: 0,
    ...overrides,
  };
}
