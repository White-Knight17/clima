import { describe, it, expect, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomePage } from './home.page';
import { WeatherStore } from '../../state/weather.store';
import { Weather } from '../../../domain/models/weather.model';
import { Forecast } from '../../../domain/models/forecast.model';

// Mock window.matchMedia for GSAP prefers-reduced-motion check
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }),
});

// Mock GSAP
vi.mock('gsap', () => ({
  gsap: {
    fromTo: vi.fn().mockReturnValue({ kill: vi.fn() }),
    killTweensOf: vi.fn(),
  },
}));

describe('HomePage', () => {
  async function setup(mockState: {
    hasWeather?: boolean;
    isLoading?: boolean;
    hasError?: boolean;
    errorMessage?: string;
  } = {}): Promise<ComponentFixture<HomePage>> {
    const mockStore: Partial<WeatherStore> = {
      currentWeather: vi.fn(() => mockState.hasWeather ? {} as Weather : null) as any,
      forecast: vi.fn(() => mockState.hasWeather ? [] as Forecast[] : null) as any,
      isLoading: vi.fn(() => mockState.isLoading ?? false) as any,
      error: vi.fn(() => mockState.hasError ? (mockState.errorMessage ?? 'Error') : null) as any,
      hasWeather: vi.fn(() => mockState.hasWeather ?? false) as any,
      hasError: vi.fn(() => mockState.hasError ?? false) as any,
      searchQuery: vi.fn(() => '') as any,
      loadWeatherByCoordinates: vi.fn(),
      clearError: vi.fn(),
      searchCity: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [{ provide: WeatherStore, useValue: mockStore }],
    }).compileComponents();

    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('should render the search bar', async () => {
    const fixture = await setup({ isLoading: true });
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('app-search-bar')).toBeTruthy();
  });

  it('should show skeleton loader when isLoading is true', async () => {
    const fixture = await setup({ isLoading: true });
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('app-skeleton-loader')).toBeTruthy();
  });

  it('should show weather card when hasWeather is true', async () => {
    const fixture = await setup({ hasWeather: true });
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('app-weather-card')).toBeTruthy();
  });

  it('should show forecast view when hasWeather is true', async () => {
    const fixture = await setup({ hasWeather: true });
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('app-forecast-view')).toBeTruthy();
  });

  it('should show error toast when hasError is true', async () => {
    const fixture = await setup({ hasError: true, errorMessage: 'City not found' });
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('app-error-toast')).toBeTruthy();
  });

  it('should not show weather content when no weather loaded', async () => {
    const fixture = await setup({ hasWeather: false, isLoading: false });
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('app-weather-card')).toBeNull();
    expect(element.querySelector('app-skeleton-loader')).toBeNull();
  });

  describe('geolocation', () => {
    it('should request geolocation on init and call loadWeatherByCoordinates', async () => {
      const mockPosition = {
        coords: { latitude: 48.8566, longitude: 2.3522, accuracy: 10, altitude: null, altitudeAccuracy: null, heading: null, speed: null },
        timestamp: Date.now(),
      };

      const mockGeolocation = {
        getCurrentPosition: vi.fn((success: any) => success(mockPosition)),
        watchPosition: vi.fn(),
        clearWatch: vi.fn(),
      };

      Object.defineProperty(navigator, 'geolocation', {
        value: mockGeolocation,
        writable: true,
      });

      const mockStore: Partial<WeatherStore> = {
        currentWeather: vi.fn(() => null) as any,
        forecast: vi.fn(() => null) as any,
        isLoading: vi.fn(() => false) as any,
        error: vi.fn(() => null) as any,
        hasWeather: vi.fn(() => false) as any,
        hasError: vi.fn(() => false) as any,
        searchQuery: vi.fn(() => '') as any,
        loadWeatherByCoordinates: vi.fn(),
        clearError: vi.fn(),
        searchCity: vi.fn(),
      };

      await TestBed.configureTestingModule({
        imports: [HomePage],
        providers: [{ provide: WeatherStore, useValue: mockStore }],
      }).compileComponents();

      const fixture = TestBed.createComponent(HomePage);
      fixture.detectChanges();
      await fixture.whenStable();

      expect(mockStore.loadWeatherByCoordinates).toHaveBeenCalledWith(48.8566, 2.3522);
    });

    it('should gracefully handle geolocation not available', async () => {
      Object.defineProperty(navigator, 'geolocation', { value: undefined, writable: true });

      const mockStore: Partial<WeatherStore> = {
        currentWeather: vi.fn(() => null) as any,
        forecast: vi.fn(() => null) as any,
        isLoading: vi.fn(() => false) as any,
        error: vi.fn(() => null) as any,
        hasWeather: vi.fn(() => false) as any,
        hasError: vi.fn(() => false) as any,
        searchQuery: vi.fn(() => '') as any,
        loadWeatherByCoordinates: vi.fn(),
        clearError: vi.fn(),
        searchCity: vi.fn(),
      };

      await TestBed.configureTestingModule({
        imports: [HomePage],
        providers: [{ provide: WeatherStore, useValue: mockStore }],
      }).compileComponents();

      const fixture = TestBed.createComponent(HomePage);
      fixture.detectChanges();
      await fixture.whenStable();

      expect(mockStore.loadWeatherByCoordinates).not.toHaveBeenCalled();
    });
  });
});
