import { describe, it, expect } from 'vitest';
import { City } from './city.model';

describe('City model', () => {
  it('should create a valid City entity with all required fields', () => {
    const city: City = {
      name: 'Buenos Aires',
      lat: -34.6037,
      lon: -58.3816,
      country: 'AR',
    };

    expect(city.name).toBe('Buenos Aires');
    expect(city.lat).toBe(-34.6037);
    expect(city.lon).toBe(-58.3816);
    expect(city.country).toBe('AR');
  });

  it('should handle cities with different coordinate ranges', () => {
    const tokyo: City = {
      name: 'Tokyo',
      lat: 35.6762,
      lon: 139.6503,
      country: 'JP',
    };

    const rio: City = {
      name: 'Rio de Janeiro',
      lat: -22.9068,
      lon: -43.1729,
      country: 'BR',
    };

    expect(tokyo.lat).toBeGreaterThan(0);
    expect(rio.lat).toBeLessThan(0);
    expect(tokyo.lon).toBeGreaterThan(0);
    expect(rio.lon).toBeLessThan(0);
  });

  it('should support geolocation coordinates', () => {
    const coordinates: Pick<City, 'lat' | 'lon'> = {
      lat: 48.8566,
      lon: 2.3522,
    };

    expect(coordinates.lat).toBe(48.8566);
    expect(coordinates.lon).toBe(2.3522);
  });
});
