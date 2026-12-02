import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { GaugeComponent } from './gauge.component';

describe('GaugeComponent', () => {
  let fixture: ComponentFixture<GaugeComponent>;
  const originalMatchMedia = window.matchMedia;

  async function setup(value: number, min = 0, max = 100): Promise<void> {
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

    await TestBed.configureTestingModule({ imports: [GaugeComponent] }).compileComponents();

    fixture = TestBed.createComponent(GaugeComponent);
    fixture.componentRef.setInput('value', value);
    fixture.componentRef.setInput('min', min);
    fixture.componentRef.setInput('max', max);
    fixture.componentRef.setInput('label', 'Pressure 1013 hPa');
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

  it('should centre the needle at the middle of the scale', async () => {
    await setup(50);

    expect(fixture.componentInstance.angle()).toBe(0);
  });

  it('should pin the needle at the bottom of the scale', async () => {
    await setup(0);

    expect(fixture.componentInstance.angle()).toBe(-120);
  });

  it('should pin the needle at the top of the scale', async () => {
    await setup(100);

    expect(fixture.componentInstance.angle()).toBe(120);
  });

  it('should draw the scale and place the needle', async () => {
    await setup(1013, 970, 1045);

    const lines = fixture.nativeElement.querySelectorAll('line');

    // five ticks plus the needle
    expect(lines).toHaveLength(6);
  });

  it('should describe the reading for a screen reader', async () => {
    await setup(1013, 970, 1045);

    expect(fixture.nativeElement.querySelector('svg')?.getAttribute('aria-label')).toBe(
      'Pressure 1013 hPa',
    );
  });
});
