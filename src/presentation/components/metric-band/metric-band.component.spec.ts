import { describe, it, expect } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { MetricBandComponent, weatherMetrics } from './metric-band.component';
import { makeWeather } from '../../../testing/weather.factory';

describe('weatherMetrics', () => {
  it('should report every measurement the payload actually carries', () => {
    const metrics = weatherMetrics(makeWeather());

    expect(metrics.map((metric) => metric.label)).toEqual([
      'Humidity',
      'Wind',
      'Cloud cover',
      'Visibility',
      'Pressure',
      'Precipitation',
    ]);
    expect(metrics[0].value).toBe('62%');
    expect(metrics[1].value).toBe('4 m/s SW');
    expect(metrics[2].value).toBe('12%');
    expect(metrics[3].value).toBe('10 km');
    expect(metrics[4].value).toBe('1013 hPa');
    expect(metrics[5].value).toBe('None');
  });

  it('should say a measurement is unavailable when the provider omitted it', () => {
    const metrics = weatherMetrics(
      makeWeather({ visibilityM: null, pressureHpa: null, cloudCoverPct: null }),
    );

    expect(metrics[2].value).toBe('Unavailable');
    expect(metrics[3].value).toBe('Unavailable');
    expect(metrics[4].value).toBe('Unavailable');
  });

  it('should report the real accumulation instead of a placeholder', () => {
    const metrics = weatherMetrics(makeWeather({ rainMm1h: 2.4 }));

    expect(metrics[5].value).toBe('2.4 mm rain');
  });
});

describe('MetricBandComponent', () => {
  let fixture: ComponentFixture<MetricBandComponent>;

  async function setup(weather = makeWeather()): Promise<void> {
    await TestBed.configureTestingModule({ imports: [MetricBandComponent] }).compileComponents();

    fixture = TestBed.createComponent(MetricBandComponent);
    fixture.componentRef.setInput('weather', weather);
    fixture.detectChanges();
  }

  it('should render one row per measurement', async () => {
    await setup();

    expect(fixture.nativeElement.querySelectorAll('dd')).toHaveLength(6);
  });

  it('should render the values as text rather than an em dash', async () => {
    await setup(makeWeather({ visibilityM: 6400 }));

    const values = Array.from(
      fixture.nativeElement.querySelectorAll('dd') as NodeListOf<HTMLElement>,
    ).map((node) => node.textContent?.trim());

    expect(values).toContain('6.4 km');
    expect(values).not.toContain('—');
  });

  it('should render nothing at all before weather arrives', async () => {
    await TestBed.configureTestingModule({ imports: [MetricBandComponent] }).compileComponents();
    fixture = TestBed.createComponent(MetricBandComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('dl')).toBeNull();
  });
});
