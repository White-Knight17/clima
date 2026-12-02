import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { signal } from '@angular/core';
import { HomePage } from './home.page';
import { WeatherStore } from '../../state/weather.store';
import { makeWeather, makeForecast } from '../../../testing/weather.factory';

describe('HomePage', () => {
  let fixture: ComponentFixture<HomePage>;
  let reducedMotion = true;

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
    reducedMotion = true;

    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: reducedMotion && query.includes('prefers-reduced-motion'),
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

  it('should paint the field from the condition palette', async () => {
    await setup(createStore({ weather: makeWeather({ conditionCode: 800, isNight: false }) }));

    const main = fixture.nativeElement.querySelector('main') as HTMLElement;

    expect(main.style.backgroundColor).toBe('rgb(255, 197, 61)');
  });

  it('should use a different field for a night reading', async () => {
    await setup(createStore({ weather: makeWeather({ conditionCode: 800, isNight: true }) }));

    const main = fixture.nativeElement.querySelector('main') as HTMLElement;

    expect(main.style.backgroundColor).toBe('rgb(16, 26, 51)');
  });

  it('should render the search bar so a visit is never a dead end', async () => {
    await setup();

    expect(fixture.nativeElement.querySelector('app-search-bar')).toBeTruthy();
  });

  it('should invite a search before any reading has arrived', async () => {
    await setup();

    expect(fixture.nativeElement.textContent).toContain('Search for a city');
  });

  it('should compose the odometer, the panel, the sun path and the strip', async () => {
    await setup(
      createStore({
        weather: makeWeather({ temperature: 27.4, city: 'Palermo', country: 'AR' }),
        forecast: [makeForecast()],
      }),
    );

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('app-odometer')).toBeTruthy();
    expect(element.querySelector('app-instrument-panel')).toBeTruthy();
    expect(element.querySelector('app-sun-path')).toBeTruthy();
    expect(element.querySelector('app-forecast-strip ol')).toBeTruthy();
    expect(element.textContent).toContain('Palermo, AR');
  });

  it('should show the skeleton while a reading is in flight', async () => {
    await setup(createStore({ isLoading: true }));

    expect(fixture.nativeElement.querySelector('app-skeleton-loader')).toBeTruthy();
  });

  it('should carry the error message inside the panel', async () => {
    await setup(createStore({ error: 'City not found. Please try again.' }));

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'City not found',
    );
  });

  it('should ask for the location once on load', async () => {
    await setup();

    expect(navigator.geolocation.getCurrentPosition).toHaveBeenCalledTimes(1);
  });

  it('should survive without a geolocation API', async () => {
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: undefined });

    await expect(setup()).resolves.toBeTruthy();
    expect(fixture.nativeElement.querySelector('app-search-bar')).toBeTruthy();
  });

  it('should reveal every block immediately when reduced motion is requested', async () => {
    await setup(createStore({ weather: makeWeather() }));

    const blocks = Array.from(
      fixture.nativeElement.querySelectorAll('[data-enter]') as NodeListOf<HTMLElement>,
    );

    expect(blocks.length).toBeGreaterThan(2);
    expect(blocks.every((block) => block.style.opacity === '1')).toBe(true);
  });
});
