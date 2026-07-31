import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { WeatherApiService } from './weather-api.service';

describe('WeatherApiService', () => {
  let service: WeatherApiService;
  let httpMock: HttpTestingController;

  const mockApiResponse = {
    name: 'London',
    sys: { country: 'GB', sunrise: 1722470400, sunset: 1722520800 },
    main: { temp: 24.5, feels_like: 23.0, humidity: 65 },
    weather: [{ id: 800, description: 'clear sky', icon: '01d' }],
    wind: { speed: 3.6, deg: 220 },
    dt: 1722495600,
  };

  const mockForecastResponse = {
    list: [
      {
        dt: 1722470400,
        main: { temp: 20, temp_min: 18, temp_max: 22, humidity: 70 },
        weather: [{ id: 800, description: 'clear sky', icon: '01d' }],
        dt_txt: '2026-08-01 12:00:00',
      },
    ],
  };

  const mockGeoResponse = [
    { name: 'London', lat: 51.5074, lon: -0.1278, country: 'GB' },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        WeatherApiService,
      ],
    });
    service = TestBed.inject(WeatherApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should make GET request to current weather endpoint', async () => {
    const promise = firstValueFrom(service.getCurrentWeather('London'));

    const req = httpMock.expectOne((r) =>
      r.url.includes('/data/2.5/weather') && r.params.get('q') === 'London',
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('units')).toBe('metric');
    req.flush(mockApiResponse);

    const response = await promise;
    expect(response.name).toBe('London');
    expect(response.main.temp).toBe(24.5);
  });

  it('should make GET request to forecast endpoint', async () => {
    const promise = firstValueFrom(service.getForecast('Paris'));

    const req = httpMock.expectOne((r) =>
      r.url.includes('/data/2.5/forecast'),
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('q')).toBe('Paris');
    req.flush(mockForecastResponse);

    const response = await promise;
    expect(response.list.length).toBe(1);
  });

  it('should make GET request to geocoding endpoint', async () => {
    const promise = firstValueFrom(service.geocode('London'));

    const req = httpMock.expectOne((r) =>
      r.url.includes('/geo/1.0/direct'),
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('q')).toBe('London');
    expect(req.request.params.get('limit')).toBe('1');
    req.flush(mockGeoResponse);

    const response = await promise;
    expect(response.length).toBe(1);
    expect(response[0].lat).toBe(51.5074);
    expect(response[0].lon).toBe(-0.1278);
  });

  it('should throw "Invalid API configuration" on 401', async () => {
    const promise = firstValueFrom(service.getCurrentWeather('London'));

    const req = httpMock.expectOne((r) => r.url.includes('/data/2.5/weather'));
    req.flush({ message: 'Invalid API key' }, { status: 401, statusText: 'Unauthorized' });

    await expect(promise).rejects.toThrow('Invalid API configuration');
  });

  it('should throw "City not found" on 404', async () => {
    const promise = firstValueFrom(service.getCurrentWeather('invalidcity'));

    const req = httpMock.expectOne((r) => r.url.includes('/data/2.5/weather'));
    req.flush({ message: 'city not found' }, { status: 404, statusText: 'Not Found' });

    await expect(promise).rejects.toThrow('City not found. Please try again.');
  });

  it('should throw "Too many requests" on 429', async () => {
    const promise = firstValueFrom(service.getCurrentWeather('London'));

    const req = httpMock.expectOne((r) => r.url.includes('/data/2.5/weather'));
    req.flush({}, { status: 429, statusText: 'Too Many Requests' });

    await expect(promise).rejects.toThrow('Too many requests. Please wait a moment.');
  });

  it('should throw "Weather service temporarily unavailable" on 500', async () => {
    const promise = firstValueFrom(service.getCurrentWeather('London'));

    const req = httpMock.expectOne((r) => r.url.includes('/data/2.5/weather'));
    req.flush({}, { status: 500, statusText: 'Internal Server Error' });

    await expect(promise).rejects.toThrow('Weather service temporarily unavailable.');
  });

  it('should throw generic error for unexpected status codes', async () => {
    const promise = firstValueFrom(service.getCurrentWeather('London'));

    const req = httpMock.expectOne((r) => r.url.includes('/data/2.5/weather'));
    req.flush({}, { status: 503, statusText: 'Service Unavailable' });

    await expect(promise).rejects.toThrow('An unexpected error occurred.');
  });
});
