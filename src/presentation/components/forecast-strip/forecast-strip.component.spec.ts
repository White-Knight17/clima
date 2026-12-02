import { describe, it, expect } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ForecastStripComponent } from './forecast-strip.component';
import { makeForecast } from '../../../testing/weather.factory';

describe('ForecastStripComponent', () => {
  let fixture: ComponentFixture<ForecastStripComponent>;

  const fiveDays = [
    makeForecast({ dayName: 'Mon', precipitationChancePct: 0 }),
    makeForecast({ date: '2026-08-02', dayName: 'Tue', precipitationChancePct: 72 }),
    makeForecast({ date: '2026-08-03', dayName: 'Wed', precipitationChancePct: 40 }),
    makeForecast({ date: '2026-08-04', dayName: 'Thu', precipitationChancePct: 15 }),
    makeForecast({ date: '2026-08-05', dayName: 'Fri', precipitationChancePct: 90 }),
  ];

  async function setup(forecast = fiveDays, accent = '#f0b65c'): Promise<void> {
    await TestBed.configureTestingModule({ imports: [ForecastStripComponent] }).compileComponents();

    fixture = TestBed.createComponent(ForecastStripComponent);
    fixture.componentRef.setInput('forecast', forecast);
    fixture.componentRef.setInput('accent', accent);
    fixture.detectChanges();
  }

  it('should render five columns', async () => {
    await setup();

    expect(fixture.nativeElement.querySelectorAll('li')).toHaveLength(5);
  });

  it('should call the first column Today and the rest by name', async () => {
    await setup();

    const labels = Array.from(
      fixture.nativeElement.querySelectorAll('li p:first-child') as NodeListOf<HTMLElement>,
    ).map((node) => node.textContent?.trim());

    expect(labels[0]).toBe('Today');
    expect(labels[1]).toBe('Tue');
  });

  it('should size each bar from the real probability of precipitation', async () => {
    await setup();

    const bars = Array.from(
      fixture.nativeElement.querySelectorAll(
        '[data-testid="precipitation-bar"]',
      ) as NodeListOf<HTMLElement>,
    );

    expect(bars[0].style.width).toBe('0%');
    expect(bars[1].style.width).toBe('72%');
    expect(bars[4].style.width).toBe('90%');
  });

  it('should print the exact probability next to the chart', async () => {
    await setup();

    expect(fixture.nativeElement.textContent).toContain('72%');
  });

  it('should paint the bars with the accent derived from the temperature', async () => {
    await setup(fiveDays, '#f07a3c');

    const bar = fixture.nativeElement.querySelector(
      '[data-testid="precipitation-bar"]',
    ) as HTMLElement;

    expect(bar.style.backgroundColor).toBe('rgb(240, 122, 60)');
  });

  it('should describe the chance of precipitation to a screen reader', async () => {
    await setup();

    expect(fixture.nativeElement.textContent).toContain('72% chance of precipitation');
  });

  it('should render nothing when there is no forecast', async () => {
    await TestBed.configureTestingModule({ imports: [ForecastStripComponent] }).compileComponents();
    fixture = TestBed.createComponent(ForecastStripComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ol')).toBeNull();
  });
});
