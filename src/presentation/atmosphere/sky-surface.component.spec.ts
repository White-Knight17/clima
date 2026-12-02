import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { SkySurfaceComponent } from './sky-surface.component';
import { makeWeather } from '../../testing/weather.factory';

describe('SkySurfaceComponent', () => {
  let fixture: ComponentFixture<SkySurfaceComponent>;
  const originalMatchMedia = window.matchMedia;

  function setReducedMotion(reduced: boolean): void {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: reduced && query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  }

  async function setup(reducedMotion = false): Promise<ComponentFixture<SkySurfaceComponent>> {
    setReducedMotion(reducedMotion);

    await TestBed.configureTestingModule({ imports: [SkySurfaceComponent] }).compileComponents();

    fixture = TestBed.createComponent(SkySurfaceComponent);
    return fixture;
  }

  beforeEach(() => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    vi.restoreAllMocks();
  });

  it('should render a decorative canvas', async () => {
    const f = await setup();
    f.detectChanges();

    const canvas = f.nativeElement.querySelector('canvas') as HTMLCanvasElement;

    expect(canvas).toBeTruthy();
    expect(canvas.getAttribute('aria-hidden')).toBe('true');
  });

  it('should survive a surface with no 2d context instead of throwing', async () => {
    const f = await setup();

    expect(() => f.detectChanges()).not.toThrow();
  });

  it('should animate continuously when motion is allowed', async () => {
    const f = await setup(false);
    f.detectChanges();

    expect(f.componentInstance.animating()).toBe(true);
  });

  it('should paint a single still frame when reduced motion is requested', async () => {
    const f = await setup(true);
    f.detectChanges();

    expect(f.componentInstance.animating()).toBe(false);
  });

  it('should stop animating on destroy', async () => {
    const f = await setup(false);
    f.detectChanges();

    f.destroy();

    expect(f.componentInstance.animating()).toBe(false);
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
  });

  it('should expose the computed sky for the current weather', async () => {
    const f = await setup(true);
    f.componentRef.setInput('weather', makeWeather({ conditionCode: 500, rainMm1h: 2, cloudCoverPct: 100 }));
    f.detectChanges();

    const atmosphere = (f.componentInstance as unknown as {
      atmosphere: () => { precipitationKind: string; cloudDensity: number };
    }).atmosphere();

    expect(atmosphere.precipitationKind).toBe('rain');
    expect(atmosphere.cloudDensity).toBeGreaterThan(0.9);
  });
});
