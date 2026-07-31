import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { WeatherCardComponent } from './weather-card.component';
import { WeatherIconComponent } from '../weather-icon/weather-icon.component';
import { Weather } from '../../../domain/models/weather.model';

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
    precipitation: 0,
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
});
