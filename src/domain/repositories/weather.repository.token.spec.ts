import { describe, it, expect } from 'vitest';
import { InjectionToken } from '@angular/core';
import { WEATHER_REPOSITORY_TOKEN } from './weather.repository.token';
import { IWeatherRepository } from './weather.repository';

describe('WEATHER_REPOSITORY_TOKEN', () => {
  it('should be a valid Angular InjectionToken', () => {
    expect(WEATHER_REPOSITORY_TOKEN).toBeInstanceOf(InjectionToken);
  });

  it('should be typed as IWeatherRepository', () => {
    // Verify the token is for IWeatherRepository by checking
    // it can be used in type context — this is a compile-time check
    // but we verify the token exists and is usable
    expect(WEATHER_REPOSITORY_TOKEN).toBeDefined();

    const typedToken: InjectionToken<IWeatherRepository> = WEATHER_REPOSITORY_TOKEN;
    expect(typedToken).toBe(WEATHER_REPOSITORY_TOKEN);
  });
});
