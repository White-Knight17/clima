import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  OpenWeatherCurrentResponse,
  OpenWeatherForecastResponse,
  OpenWeatherGeoResponse,
} from './api-types';

@Injectable({ providedIn: 'root' })
export class WeatherApiService {
  private readonly baseUrl = environment.openWeatherMap.baseUrl;
  private readonly geoUrl = environment.openWeatherMap.geoUrl;
  private readonly apiKey = environment.openWeatherMap.apiKey;

  constructor(private readonly http: HttpClient) {}

  getCurrentWeather(city: string): Observable<OpenWeatherCurrentResponse> {
    const params = new HttpParams()
      .set('q', city)
      .set('appid', this.apiKey)
      .set('units', 'metric');

    return this.http
      .get<OpenWeatherCurrentResponse>(`${this.baseUrl}/weather`, { params })
      .pipe(catchError((error: HttpErrorResponse) => this.handleError(error)));
  }

  getForecast(city: string): Observable<OpenWeatherForecastResponse> {
    const params = new HttpParams()
      .set('q', city)
      .set('appid', this.apiKey)
      .set('units', 'metric');

    return this.http
      .get<OpenWeatherForecastResponse>(`${this.baseUrl}/forecast`, { params })
      .pipe(catchError((error: HttpErrorResponse) => this.handleError(error)));
  }

  getWeatherByCoords(lat: number, lon: number): Observable<OpenWeatherCurrentResponse> {    const params = new HttpParams()
      .set('lat', lat.toString())
      .set('lon', lon.toString())
      .set('appid', this.apiKey)
      .set('units', 'metric');

    return this.http
      .get<OpenWeatherCurrentResponse>(`${this.baseUrl}/weather`, { params })
      .pipe(catchError((error: HttpErrorResponse) => this.handleError(error)));
  }

  getForecastByCoords(lat: number, lon: number): Observable<OpenWeatherForecastResponse> {
    const params = new HttpParams()
      .set('lat', lat.toString())
      .set('lon', lon.toString())
      .set('appid', this.apiKey)
      .set('units', 'metric');

    return this.http
      .get<OpenWeatherForecastResponse>(`${this.baseUrl}/forecast`, { params })
      .pipe(catchError((error: HttpErrorResponse) => this.handleError(error)));
  }

  geocode(city: string): Observable<OpenWeatherGeoResponse[]> {
    const params = new HttpParams()
      .set('q', city)
      .set('limit', '1')
      .set('appid', this.apiKey);

    return this.http
      .get<OpenWeatherGeoResponse[]>(`${this.geoUrl}/direct`, { params })
      .pipe(catchError((error: HttpErrorResponse) => this.handleError(error)));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let message = 'An unexpected error occurred.';

    switch (error.status) {
      case 401:
        message = 'Invalid API configuration';
        break;
      case 404:
        message = 'City not found. Please try again.';
        break;
      case 429:
        message = 'Too many requests. Please wait a moment.';
        break;
      case 500:
        message = 'Weather service temporarily unavailable.';
        break;
    }

    return throwError(() => new Error(message));
  }
}
