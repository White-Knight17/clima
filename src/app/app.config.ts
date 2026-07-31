import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { WEATHER_REPOSITORY_TOKEN } from '../domain/repositories/weather.repository.token';
import { WeatherRepositoryImpl } from '../infrastructure/repositories/weather.repository.impl';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withFetch()),
    { provide: WEATHER_REPOSITORY_TOKEN, useClass: WeatherRepositoryImpl },
  ]
};
