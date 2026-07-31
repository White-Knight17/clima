import { InjectionToken } from '@angular/core';
import { IWeatherRepository } from './weather.repository';

export const WEATHER_REPOSITORY_TOKEN = new InjectionToken<IWeatherRepository>(
  'WEATHER_REPOSITORY_TOKEN',
);
