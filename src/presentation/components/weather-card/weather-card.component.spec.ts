import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { WeatherCardComponent } from './weather-card.component';
import { WeatherIconComponent } from '../weather-icon/weather-icon.component';
import { Weather } from '../../../domain/models/weather.model';

// Mock matchMedia for prefers-reduced-motion
const mockMatchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
Object.defineProperty(window, 'matchMedia', { value: mockMatchMedia, writable: true });

// Mock GSAP
const { mockGsapFromTo, mockGsapKillTweensOf } = vi.hoisted(() => ({
  mockGsapFromTo: vi.fn().mockReturnValue({ kill: vi.fn() }),
  mockGsapKillTweensOf: vi.fn(),
}));

vi.mock('gsap', () => ({
  gsap: {
    fromTo: mockGsapFromTo,
    killTweensOf: mockGsapKillTweensOf,
  },
}));

// Stub for the WeatherIconComponent since it uses Lucide which needs real DOM setup
@Component({
  selector: 'app-weather-icon',
  standalone: true,
  template: '<span class="icon-stub" [attr.data-code]="conditionCode()" [attr.data-night]="isNight()">icon</span>',
})
class WeatherIconStubComponent {
  readonly conditionCode = input.required<number>();
  readonly isNight = input(false);
  readonly size = input(24);
}

function createWeather(overrides: Partial<Weather> = {}): Weather {
  return {
    city: 'Madrid',
    country: 'ES',
    temperature: 24,
    feelsLike: 22,
    humidity: 65,
    description: 'clear sky',
    conditionCode: 800,
    windSpeed: 3.6,
    windDirection: 220,
    rainMm1h: 0,
    snowMm1h: 0,
    visibilityM: 10000,
    pressureHpa: 1013,
    cloudCoverPct: 12,
    latitude: 40.41,
    longitude: -3.7,
    sunriseUnix: 1700000000,
    sunsetUnix: 1700040000,
    observedAtUnix: 1700020000,
    icon: '01d',
    isNight: false,
    ...overrides,
  };
}

describe('WeatherCardComponent', () => {
  let fixture: ComponentFixture<WeatherCardComponent>;

  async function setup(weather: Weather | null = createWeather()): Promise<ComponentFixture<WeatherCardComponent>> {
    await TestBed.configureTestingModule({
      imports: [WeatherCardComponent],
    })
      .overrideComponent(WeatherCardComponent, {
        remove: { imports: [WeatherIconComponent] },
        add: { imports: [WeatherIconStubComponent, DecimalPipe] },
      })
      .compileComponents();

    const f = TestBed.createComponent(WeatherCardComponent);
    fixture = f;
    f.componentRef.setInput('weather', weather);
    f.detectChanges();
    await f.whenStable();
    return f;
  }

  it('should display city name', async () => {
    const f = await setup(createWeather({ city: 'Tokyo' }));
    const element = f.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Tokyo');
  });

  it('should display temperature in Celsius', async () => {
    const f = await setup(createWeather({ temperature: 24 }));
    const element = f.nativeElement as HTMLElement;
    expect(element.textContent).toContain('24°');
  });

  it('should display weather description', async () => {
    const f = await setup(createWeather({ description: 'clear sky' }));
    const element = f.nativeElement as HTMLElement;
    expect(element.textContent?.toLowerCase()).toContain('clear sky');
  });

  it('should display humidity percentage', async () => {
    const f = await setup(createWeather({ humidity: 65 }));
    const element = f.nativeElement as HTMLElement;
    expect(element.textContent).toContain('65%');
  });

  it('should display wind speed', async () => {
    const f = await setup(createWeather({ windSpeed: 5.2 }));
    const element = f.nativeElement as HTMLElement;
    expect(element.textContent).toContain('5.2');
  });

  it('should display feels-like temperature', async () => {
    const f = await setup(createWeather({ feelsLike: 20 }));
    const element = f.nativeElement as HTMLElement;
    expect(element.textContent).toContain('20°');
  });

  it('should not display anything when weather is null', async () => {
    const f = await setup(null);
    const element = f.nativeElement as HTMLElement;
    // Should not have city name or temperature displayed
    expect(element.textContent?.trim()).toBe('');
  });

  describe('animations', () => {
    beforeEach(() => {
      mockGsapFromTo.mockClear();
      mockGsapKillTweensOf.mockClear();
      mockMatchMedia.mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
    });

    it('should animate card entrance when weather data is provided', async () => {
      await setup(createWeather());
      // Animation should be triggered on the card element
      expect(mockGsapFromTo).toHaveBeenCalled();
    });

    it('should use fade-in and slide-up animation properties', async () => {
      await setup(createWeather());

      const callArgs = mockGsapFromTo.mock.calls[0];
      if (callArgs) {
        // from properties
        expect(callArgs[1]).toMatchObject({ opacity: 0, y: 20 });
        // to properties
        expect(callArgs[2]).toMatchObject({ opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' });
      }
    });

    it('should NOT animate when weather is null', async () => {
      mockGsapFromTo.mockClear();
      await setup(null);
      expect(mockGsapFromTo).not.toHaveBeenCalled();
    });

    it('should skip animations when prefers-reduced-motion is set', async () => {
      mockMatchMedia.mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() });
      mockGsapFromTo.mockClear();

      await setup(createWeather());
      expect(mockGsapFromTo).not.toHaveBeenCalled();
    });

    it('should clean up tweens on destroy', async () => {
      const f = await setup(createWeather());
      mockGsapKillTweensOf.mockClear();

      f.destroy();
      expect(mockGsapKillTweensOf).toHaveBeenCalled();
    });
  });
});
