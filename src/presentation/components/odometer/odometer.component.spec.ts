import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { OdometerComponent } from './odometer.component';

describe('OdometerComponent', () => {
  let fixture: ComponentFixture<OdometerComponent>;
  const originalMatchMedia = window.matchMedia;

  async function setup(celsius: number, reducedMotion = true): Promise<void> {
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

    await TestBed.configureTestingModule({ imports: [OdometerComponent] }).compileComponents();

    fixture = TestBed.createComponent(OdometerComponent);
    fixture.componentRef.setInput('celsius', celsius);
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

  it('should render one digit window per digit', async () => {
    await setup(26);

    expect(fixture.nativeElement.querySelectorAll('.digit-window')).toHaveLength(2);
  });

  it('should keep a minus sign static instead of rolling it', async () => {
    await setup(-7);

    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('-');
    expect(fixture.nativeElement.querySelectorAll('.digit-window')).toHaveLength(1);
  });

  it('should park each column on its digit', async () => {
    await setup(26);

    const columns = Array.from(
      fixture.nativeElement.querySelectorAll('[data-index]') as NodeListOf<HTMLElement>,
    );

    expect(columns[0].style.transform).toBe('translateY(-20%)');
    expect(columns[1].style.transform).toBe('translateY(-60%)');
  });

  it('should set a narrow width on a cold reading', async () => {
    await setup(-5);

    const width = (fixture.nativeElement.querySelector('.instrument-number') as HTMLElement).style
      .fontVariationSettings;

    expect(Number(width.match(/(\d+)/)?.[1])).toBe(82);
  });

  it('should widen the type as the reading gets hotter', async () => {
    await setup(36);

    const width = (fixture.nativeElement.querySelector('.instrument-number') as HTMLElement).style
      .fontVariationSettings;

    expect(Number(width.match(/(\d+)/)?.[1])).toBeGreaterThan(110);
  });

  it('should print the degree sign once', async () => {
    await setup(26);

    expect((fixture.nativeElement.textContent as string).match(/°/g)).toHaveLength(1);
  });
});
