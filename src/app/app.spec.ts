import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Component, signal } from '@angular/core';
import { App } from './app';
import { WeatherStore } from '../presentation/state/weather.store';
import { Weather } from '../domain/models/weather.model';

// Hoisted mocks so vitest intercepts module loading
const { mockLenisDestroy, mockLenisRaf, mockLenisConstructed } = vi.hoisted(() => {
  const mockLenisDestroy = vi.fn();
  const mockLenisRaf = vi.fn();
  const mockLenisConstructed = vi.fn();
  return { mockLenisDestroy, mockLenisRaf, mockLenisConstructed };
});

vi.mock('lenis', () => {
  return {
    default: vi.fn().mockImplementation(function (this: any) {
      mockLenisConstructed();
      this.raf = mockLenisRaf;
      this.destroy = mockLenisDestroy;
      return this;
    }),
  };
});

const { mockTickerAdd, mockTickerRemove, getTickerCallbacks } = vi.hoisted(() => {
  const tickerCallbacks: Array<(time: number) => void> = [];
  return {
    tickerCallbacks,
    mockTickerAdd: vi.fn((cb: (time: number) => void) => tickerCallbacks.push(cb)),
    mockTickerRemove: vi.fn((cb: (time: number) => void) => {
      const idx = tickerCallbacks.indexOf(cb);
      if (idx >= 0) tickerCallbacks.splice(idx, 1);
    }),
    getTickerCallbacks: () => tickerCallbacks,
  };
});

vi.mock('gsap', () => ({
  gsap: {
    ticker: {
      add: mockTickerAdd,
      remove: mockTickerRemove,
    },
  },
}));

// Stub HomePage
@Component({
  selector: 'app-home',
  standalone: true,
  template: '<div class="home-page">Home</div>',
})
class HomePageStub {}

describe('App', () => {
  let fixture: ComponentFixture<App>;

  function createMockStore() {
    return {
      currentWeather: signal<Weather | null>(null) as any,
      isLoading: signal(false) as any,
      weatherCondition: signal<string | null>(null) as any,
      error: signal<string | null>(null) as any,
      searchCity: vi.fn(),
    };
  }

  async function setup() {
    const mockStore = createMockStore();

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([{ path: '', component: HomePageStub }]),
        { provide: WeatherStore, useValue: mockStore },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    return { mockStore };
  }

  beforeEach(() => {
    vi.clearAllMocks();
    getTickerCallbacks().length = 0;
  });

  it('should create the app', async () => {
    await setup();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render router-outlet', async () => {
    await setup();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('router-outlet')).toBeTruthy();
  });

  it('should initialize Lenis in ngOnInit', async () => {
    await setup();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(mockLenisConstructed).toHaveBeenCalledTimes(1);
  });

  it('should connect Lenis to GSAP ticker', async () => {
    await setup();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(mockTickerAdd).toHaveBeenCalledTimes(1);
  });

  it('should call Lenis.raf with time * 1000 on ticker tick', async () => {
    await setup();
    fixture.detectChanges();
    await fixture.whenStable();

    const callbacks = getTickerCallbacks();
    expect(callbacks.length).toBe(1);
    callbacks[0](0.016);
    expect(mockLenisRaf).toHaveBeenCalledWith(16);
  });

  it('should destroy Lenis on component destroy', async () => {
    await setup();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(mockLenisDestroy).not.toHaveBeenCalled();
    fixture.destroy();
    expect(mockLenisDestroy).toHaveBeenCalledTimes(1);
  });

  it('should remove GSAP ticker callback on destroy', async () => {
    await setup();
    fixture.detectChanges();
    await fixture.whenStable();

    fixture.destroy();
    expect(mockTickerRemove).toHaveBeenCalledTimes(1);
  });

  it('should have dynamic background class from weather condition', async () => {
    const { mockStore } = await setup();
    mockStore.currentWeather.set({
      city: 'Paris',
      country: 'FR',
      temperature: 15,
      feelsLike: 13,
      humidity: 80,
      description: 'moderate rain',
      conditionCode: 501,
      windSpeed: 5,
      windDirection: 180,
      precipitation: 90,
      icon: '10d',
      isNight: false,
    });
    fixture.detectChanges();
    await fixture.whenStable();

    const wrapper = fixture.nativeElement.querySelector('.app-wrapper') as HTMLElement;
    expect(wrapper).toBeTruthy();
    expect(wrapper.className).toContain('bg-rain');
  });

  it('should have clear sky background class for clear weather', async () => {
    const { mockStore } = await setup();
    mockStore.currentWeather.set({
      city: 'Madrid',
      country: 'ES',
      temperature: 28,
      feelsLike: 27,
      humidity: 40,
      description: 'clear sky',
      conditionCode: 800,
      windSpeed: 3,
      windDirection: 220,
      precipitation: 0,
      icon: '01d',
      isNight: false,
    });
    fixture.detectChanges();
    await fixture.whenStable();

    const wrapper = fixture.nativeElement.querySelector('.app-wrapper') as HTMLElement;
    expect(wrapper).toBeTruthy();
    expect(wrapper.className).toContain('bg-clear-day');
  });

  it('should apply night background for night weather', async () => {
    const { mockStore } = await setup();
    mockStore.currentWeather.set({
      city: 'Tokyo',
      country: 'JP',
      temperature: 20,
      feelsLike: 19,
      humidity: 60,
      description: 'clear sky',
      conditionCode: 800,
      windSpeed: 2,
      windDirection: 90,
      precipitation: 0,
      icon: '01n',
      isNight: true,
    });
    fixture.detectChanges();
    await fixture.whenStable();

    const wrapper = fixture.nativeElement.querySelector('.app-wrapper') as HTMLElement;
    expect(wrapper).toBeTruthy();
    expect(wrapper.className).toContain('bg-night');
  });
});
