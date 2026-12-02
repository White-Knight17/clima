import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { signal } from '@angular/core';
import { HomePage } from './home.page';
import { WeatherStore } from '../../state/weather.store';
import { makeWeather, makeForecast } from '../../../testing/weather.factory';

describe('HomePage', () => {
  let fixture: ComponentFixture<HomePage>;

  function createStore(options: {
    weather?: ReturnType<typeof makeWeather> | null;
    forecast?: ReturnType<typeof makeForecast>[] | null;
    isLoading?: boolean;
    error?: string | null;
  } = {}) {
    return {
      currentWeather: signal(options.weather ?? null),
      forecast: signal(options.forecast ?? null),
      isLoading: signal(options.isLoading ?? false),
      error: signal(options.error ?? null),
      searchQuery: signal(''),
      hasWeather: () => Boolean(options.weather),
      hasError: () => Boolean(options.error),
      searchCity: vi.fn(),
      loadWeatherByCoordinates: vi.fn().mockResolvedValue(undefined),
      clearError: vi.fn(),
    };
  }

  async function setup(store = createStore()): Promise<ReturnType<typeof createStore>> {
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [{ provide: WeatherStore, useValue: store }],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    return store;
  }

  beforeEach(() => {
    // jsdom does not implement matchMedia; the sky surface reads it on init.
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition: vi.fn() },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render the search bar so a visit is never a dead end', async () => {
    await setup();

    expect(fixture.nativeElement.querySelector('app-search-bar')).toBeTruthy();
  });

  it('should invite a search before any weather has arrived', async () => {
    await setup();

    expect(fixture.nativeElement.textContent).toContain('Search for a city');
  });

  it('should keep the sky canvas mounted as the page backdrop', async () => {
    await setup();

    expect(fixture.nativeElement.querySelector('app-sky-surface')).toBeTruthy();
  });

  it('should render the hero temperature, the band and the strip for a reading', async () => {
    await setup(
      createStore({
        weather: makeWeather({ temperature: 27.4, city: 'Palermo', country: 'AR' }),
        forecast: [makeForecast()],
      }),
    );

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('app-temperature')?.textContent).toContain('27');
    expect(element.querySelector('app-metric-band dl')).toBeTruthy();
    expect(element.querySelector('app-forecast-strip ol')).toBeTruthy();
    expect(element.textContent).toContain('Palermo, AR');
  });

  it('should show the skeleton while a reading is in flight', async () => {
    await setup(createStore({ isLoading: true }));

    expect(fixture.nativeElement.querySelector('app-skeleton-loader')).toBeTruthy();
  });

  it('should place the error message inside the page', async () => {
    await setup(createStore({ error: 'City not found. Please try again.' }));

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'City not found',
    );
  });

  it('should ask for the location once on load', async () => {
    await setup();

    expect(navigator.geolocation.getCurrentPosition).toHaveBeenCalledTimes(1);
  });

  it('should fall back to manual search when location is unavailable', async () => {
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: undefined });

    await expect(setup()).resolves.toBeTruthy();
    expect(fixture.nativeElement.querySelector('app-search-bar')).toBeTruthy();
  });

  it('should colour the hero from the sky so text stays readable', async () => {
    await setup(
      createStore({
        weather: makeWeather({ conditionCode: 741, cloudCoverPct: 100, isNight: false }),
      }),
    );

    const hero = fixture.nativeElement.querySelector('header') as HTMLElement;

    expect(hero.className).toContain('text-ink');
  });
});
