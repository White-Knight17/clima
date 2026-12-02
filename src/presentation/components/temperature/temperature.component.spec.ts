import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { TemperatureComponent } from './temperature.component';
import { easeOutCubic, prefersReducedMotion } from '../../motion';

describe('motion helpers', () => {
  it('should clamp the easing curve to its endpoints', () => {
    expect(easeOutCubic(-1)).toBe(0);
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(2)).toBe(1);
  });

  it('should decelerate rather than move linearly', () => {
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5);
  });

  it('should respect the reduced motion preference', () => {
    const original = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({ matches: true } as MediaQueryList);

    expect(prefersReducedMotion()).toBe(true);

    window.matchMedia = original;
  });
});

describe('TemperatureComponent', () => {
  let fixture: ComponentFixture<TemperatureComponent>;
  let frames: FrameRequestCallback[] = [];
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

  function pumpFrames(count: number, stepMs = 40): void {
    let time = 0;
    for (let index = 0; index < count; index++) {
      time += stepMs;
      const pending = frames;
      frames = [];
      pending.forEach((callback) => callback(time));
    }
  }

  async function setup(value: number, reducedMotion = true): Promise<void> {
    setReducedMotion(reducedMotion);
    await TestBed.configureTestingModule({ imports: [TemperatureComponent] }).compileComponents();

    fixture = TestBed.createComponent(TemperatureComponent);
    fixture.componentRef.setInput('value', value);
    fixture.detectChanges();
  }

  beforeEach(() => {
    frames = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    vi.restoreAllMocks();
  });

  it('should render the rounded temperature with a degree sign', async () => {
    await setup(24.6);

    expect(fixture.nativeElement.textContent).toContain('25');
    expect(fixture.nativeElement.textContent).toContain('°');
  });

  it('should render subzero temperatures', async () => {
    await setup(-7.4);

    expect(fixture.nativeElement.textContent).toContain('-7');
  });

  it('should jump straight to a new value when reduced motion is requested', async () => {
    await setup(20);
    fixture.componentRef.setInput('value', 31);
    fixture.detectChanges();

    // A roll would leave the painted value at the previous reading (20).
    expect(fixture.componentInstance.display()).toBe(31);
  });

  it('should roll toward a new value instead of jumping when motion is allowed', async () => {
    await setup(20, false);
    fixture.componentRef.setInput('value', 30);
    fixture.detectChanges();

    expect(fixture.componentInstance.display()).toBe(20);
    expect(frames.length).toBeGreaterThan(0);

    pumpFrames(4);
    const midway = fixture.componentInstance.display();
    expect(midway).toBeGreaterThan(20);
    expect(midway).toBeLessThan(30);

    pumpFrames(20);
    expect(fixture.componentInstance.display()).toBe(30);
  });

  it('should cancel a roll in flight on destroy', async () => {
    await setup(20, false);
    fixture.componentRef.setInput('value', 30);
    fixture.detectChanges();

    fixture.destroy();

    expect(window.cancelAnimationFrame).toHaveBeenCalled();
  });
});
