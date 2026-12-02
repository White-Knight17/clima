import { describe, it, expect, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, input } from '@angular/core';
import { ForecastViewComponent } from './forecast-view.component';
import { WeatherIconComponent } from '../weather-icon/weather-icon.component';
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

// Stub for WeatherIconComponent
@Component({
  selector: 'app-weather-icon',
  standalone: true,
  template: '<span class="icon-stub">icon</span>',
})
class WeatherIconStubComponent {
  readonly conditionCode = input.required<number>();
  readonly isNight = input(false);
  readonly size = input(24);
}

function createForecastDay(overrides: Partial<Forecast> = {}): Forecast {
  return {
    date: '2026-08-01',
    dayName: 'Mon',
    highTemp: 28,
    lowTemp: 18,
    conditionCode: 800,
    description: 'clear sky',
    icon: '01d',
    precipitationChancePct: 0,
    ...overrides,
  };
}

const mockFiveDayForecast: Forecast[] = [
  createForecastDay({ dayName: 'Today', date: '2026-07-31', highTemp: 26, lowTemp: 17 }),
  createForecastDay({ dayName: 'Mon', date: '2026-08-01', highTemp: 28, lowTemp: 18 }),
  createForecastDay({ dayName: 'Tue', date: '2026-08-02', highTemp: 30, lowTemp: 20 }),
  createForecastDay({ dayName: 'Wed', date: '2026-08-03', highTemp: 27, lowTemp: 19 }),
  createForecastDay({ dayName: 'Thu', date: '2026-08-04', highTemp: 25, lowTemp: 16 }),
];

describe('ForecastViewComponent', () => {
  async function setup(forecast: Forecast[] | null = mockFiveDayForecast): Promise<ComponentFixture<ForecastViewComponent>> {
    await TestBed.configureTestingModule({
      imports: [ForecastViewComponent],
    })
      .overrideComponent(ForecastViewComponent, {
        remove: { imports: [WeatherIconComponent] },
        add: { imports: [WeatherIconStubComponent] },
      })
      .compileComponents();

    const fixture = TestBed.createComponent(ForecastViewComponent);
    fixture.componentRef.setInput('forecast', forecast);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('should render 5 forecast cards when 5 days are provided', async () => {
    const fixture = await setup();
    const element = fixture.nativeElement as HTMLElement;

    const cards = element.querySelectorAll('[data-testid="forecast-card"]');
    expect(cards.length).toBe(5);
  });

  it('should display "Today" for the first forecast card', async () => {
    const fixture = await setup();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Today');
  });

  it('should display day names for other days', async () => {
    const fixture = await setup();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Mon');
    expect(element.textContent).toContain('Tue');
  });

  it('should display high and low temperatures', async () => {
    const fixture = await setup();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('26°');
    expect(element.textContent).toContain('17°');
  });

  it('should display forecast descriptions', async () => {
    const fixture = await setup();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent?.toLowerCase()).toContain('clear sky');
  });

  it('should not display when forecast is null', async () => {
    const fixture = await setup(null);
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent?.trim()).toBe('');
  });

  describe('animations', () => {
    let mockGsapFromTo: ReturnType<typeof vi.fn>;
    let mockGsapKillTweensOf: ReturnType<typeof vi.fn>;

    beforeEach(async () => {
      const gsapModule = await import('gsap');
      mockGsapFromTo = gsapModule.gsap.fromTo as any;
      mockGsapKillTweensOf = gsapModule.gsap.killTweensOf as any;
      mockGsapFromTo.mockClear();
      mockGsapKillTweensOf.mockClear();
    });

    it('should animate forecast cards with stagger', async () => {
      const fixture = await setup();
      expect(mockGsapFromTo).toHaveBeenCalled();
    });

    it('should apply stagger delay of 50ms per card', async () => {
      const fixture = await setup();

      const callArgs = mockGsapFromTo.mock.calls[0];
      if (callArgs) {
        expect(callArgs[1]).toMatchObject({ opacity: 0, y: 20 });
        expect(callArgs[2]).toMatchObject({
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.05,
          ease: 'power2.out',
        });
      }
    });

    it('should NOT animate when forecast is null', async () => {
      mockGsapFromTo.mockClear();
      const fixture = await setup(null);
      expect(mockGsapFromTo).not.toHaveBeenCalled();
    });

    it('should skip animations when prefers-reduced-motion is set', async () => {
      const matchMedia = window.matchMedia as any;
      matchMedia.mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      });
      mockGsapFromTo.mockClear();

      const fixture = await setup();
      expect(mockGsapFromTo).not.toHaveBeenCalled();

      // Restore
      matchMedia.mockReturnValue({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      });
    });

    it('should clean up tweens on destroy', async () => {
      const fixture = await setup();
      mockGsapKillTweensOf.mockClear();

      fixture.destroy();
      expect(mockGsapKillTweensOf).toHaveBeenCalled();
    });
  });
});
