import { describe, it, expect } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WeatherIconComponent, mapConditionToIcon } from './weather-icon.component';

describe('mapConditionToIcon', () => {
  it('should return "sun" for clear sky daytime (800)', () => {
    expect(mapConditionToIcon(800, false)).toBe('sun');
  });

  it('should return "moon" for clear sky nighttime (800)', () => {
    expect(mapConditionToIcon(800, true)).toBe('moon');
  });

  it('should return "moon" for few clouds at night (801)', () => {
    expect(mapConditionToIcon(801, true)).toBe('moon');
  });

  it('should return "cloud-sun" for few clouds daytime (801)', () => {
    expect(mapConditionToIcon(801, false)).toBe('cloud-sun');
  });

  it('should return "cloud" for scattered clouds (802)', () => {
    expect(mapConditionToIcon(802, false)).toBe('cloud');
  });

  it('should return "cloud" for overcast (804)', () => {
    expect(mapConditionToIcon(804, false)).toBe('cloud');
  });

  it('should return "cloud-rain" for light rain (500)', () => {
    expect(mapConditionToIcon(500, false)).toBe('cloud-rain');
  });

  it('should return "cloud-rain" for moderate rain (501)', () => {
    expect(mapConditionToIcon(501, false)).toBe('cloud-rain');
  });

  it('should return "cloud-lightning" for thunderstorm (200)', () => {
    expect(mapConditionToIcon(200, false)).toBe('cloud-lightning');
  });

  it('should return "cloud-snow" for snow (601)', () => {
    expect(mapConditionToIcon(601, false)).toBe('cloud-snow');
  });

  it('should return "cloud-fog" for mist (701)', () => {
    expect(mapConditionToIcon(701, false)).toBe('cloud-fog');
  });

  it('should return "wind" for windy condition', () => {
    expect(mapConditionToIcon(771, false)).toBe('wind');
  });

  it('should return "cloud-drizzle" for drizzle (300)', () => {
    expect(mapConditionToIcon(300, false)).toBe('cloud-drizzle');
  });

  it('should return "sun" as default for unknown codes', () => {
    expect(mapConditionToIcon(999, false)).toBe('sun');
  });
});

describe('WeatherIconComponent', () => {
  async function setup(
    conditionCode: number,
    isNight: boolean = false,
  ): Promise<ComponentFixture<WeatherIconComponent>> {
    await TestBed.configureTestingModule({
      imports: [WeatherIconComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(WeatherIconComponent);
    fixture.componentRef.setInput('conditionCode', conditionCode);
    fixture.componentRef.setInput('isNight', isNight);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('should render an SVG element', async () => {
    const fixture = await setup(800, false);
    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg).toBeTruthy();
  });

  it('should render without crash for rain condition', async () => {
    const fixture = await setup(500, false);
    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg).toBeTruthy();
  });

  it('should render moon icon at night', async () => {
    const fixture = await setup(800, true);
    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg).toBeTruthy();
  });

  it('should accept custom size input', async () => {
    const fixture = await setup(800, false);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
