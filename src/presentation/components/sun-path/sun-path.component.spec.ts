import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { SunPathComponent } from './sun-path.component';

describe('SunPathComponent', () => {
  let fixture: ComponentFixture<SunPathComponent>;
  const originalMatchMedia = window.matchMedia;

  const daylight = { sunriseUnix: 1000, sunsetUnix: 2000 };

  async function setup(observedAtUnix = 1500, isNight = false): Promise<void> {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    await TestBed.configureTestingModule({ imports: [SunPathComponent] }).compileComponents();

    fixture = TestBed.createComponent(SunPathComponent);
    fixture.componentRef.setInput('sunriseUnix', daylight.sunriseUnix);
    fixture.componentRef.setInput('sunsetUnix', daylight.sunsetUnix);
    fixture.componentRef.setInput('observedAtUnix', observedAtUnix);
    fixture.componentRef.setInput('isNight', isNight);
    fixture.detectChanges();
  }

  beforeEach(() => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0);
      return 1;
    });
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    vi.restoreAllMocks();
  });

  it('should put the marker at the top of the arc at midday', async () => {
    await setup(1500);

    const point = fixture.componentInstance.point();

    expect(point.x).toBeCloseTo(100, 5);
    expect(point.y).toBeCloseTo(34, 5);
  });

  it('should drop the marker to the horizon at sunrise', async () => {
    await setup(1000);

    const sunrise = fixture.componentInstance.point();
    expect(sunrise.x).toBeCloseTo(10, 5);
    expect(sunrise.y).toBeCloseTo(96, 5);
  });

  it('should put the marker on the horizon at sunset', async () => {
    await setup(2000);

    const sunset = fixture.componentInstance.point();
    expect(sunset.x).toBeCloseTo(190, 5);
    expect(sunset.y).toBeCloseTo(96, 5);
  });

  it('should park the marker at the left edge at night', async () => {
    await setup(2500, true);

    const point = fixture.componentInstance.point();

    expect(point.x).toBeCloseTo(10, 5);
    expect(point.y).toBeCloseTo(96, 5);
  });

  it('should place the marker in the document', async () => {
    await setup(1500);

    const marker = fixture.nativeElement.querySelector('circle') as SVGCircleElement;

    expect(marker.getAttribute('transform')).toBe('translate(100, 34)');
  });

  it('should name the solar elevation for a screen reader', async () => {
    await setup(1500);

    expect(fixture.nativeElement.querySelector('svg')?.getAttribute('aria-label')).toBe(
      'Sun 90 degrees above the horizon',
    );
  });
});
