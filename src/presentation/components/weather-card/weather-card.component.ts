import { Component, input, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { gsap } from 'gsap';
import { Weather } from '../../../domain/models/weather.model';
import { WeatherIconComponent } from '../weather-icon/weather-icon.component';

/**
 * Converts wind direction degrees to compass direction string.
 * Pure function for testability.
 */
export function degreesToCompass(degrees: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
}

@Component({
  selector: 'app-weather-card',
  standalone: true,
  imports: [WeatherIconComponent, DecimalPipe],
  template: `
    @if (weather(); as w) {
      <div #cardElement data-animate="card" class="mx-4 rounded-2xl bg-white/10 p-6 backdrop-blur-md">
        <!-- Header: City & Icon -->
        <div class="mb-6 flex items-start justify-between">
          <div>
            <h2 class="text-2xl font-bold text-white">{{ w.city }}</h2>
            <p class="text-sm text-white/70">{{ w.country }}</p>
          </div>
          <div class="flex flex-col items-center">
            <app-weather-icon
              [conditionCode]="w.conditionCode"
              [isNight]="w.isNight"
              [size]="64"
            />
            <p class="mt-1 text-sm capitalize text-white/80">{{ w.description }}</p>
          </div>
        </div>

        <!-- Main Temperature -->
        <div class="mb-6 text-center">
          <span class="text-5xl font-light text-white sm:text-7xl">{{ w.temperature | number:'1.0-1' }}°</span>
          <p class="mt-1 text-sm text-white/70">Feels like {{ w.feelsLike | number:'1.0-1' }}°</p>
        </div>

        <!-- Metrics Grid -->
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <!-- Humidity -->
          <div class="flex flex-col items-center rounded-xl bg-white/10 p-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mb-1 text-blue-300" aria-hidden="true">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
            </svg>
            <span class="text-xs text-white/60">Humidity</span>
            <span class="text-lg font-semibold text-white">{{ w.humidity }}%</span>
          </div>

          <!-- Wind -->
          <div class="flex flex-col items-center rounded-xl bg-white/10 p-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mb-1 text-teal-300" aria-hidden="true">
              <path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/>
            </svg>
            <span class="text-xs text-white/60">Wind</span>
            <span class="text-lg font-semibold text-white">{{ w.windSpeed }} m/s</span>
            @if (w.windDirection) {
              <span class="text-xs text-white/50">{{ degreesToCompass(w.windDirection) }}</span>
            }
          </div>

          <!-- Feels Like -->
          <div class="flex flex-col items-center rounded-xl bg-white/10 p-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mb-1 text-orange-300" aria-hidden="true">
              <path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>
            </svg>
            <span class="text-xs text-white/60">Feels Like</span>
            <span class="text-lg font-semibold text-white">{{ w.feelsLike | number:'1.0-1' }}°</span>
          </div>

          <!-- Visibility -->
          <div class="flex flex-col items-center rounded-xl bg-white/10 p-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mb-1 text-purple-300" aria-hidden="true">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="16" x2="12" y2="12"/>
              <line x1="12" y1="8" x2="12.01" y2="8"/>
            </svg>
            <span class="text-xs text-white/60">Visibility</span>
            <span class="text-lg font-semibold text-white">
              {{ w.visibilityM === null ? 'Unavailable' : (w.visibilityM / 1000 | number:'1.0-0') + ' km' }}
            </span>
          </div>

          <!-- Precipitation -->
          <div class="flex flex-col items-center rounded-xl bg-white/10 p-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mb-1 text-blue-200" aria-hidden="true">
              <path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"/>
              <path d="M8 14v1"/>
              <path d="M8 19v2"/>
              <path d="M12 14v1"/>
              <path d="M12 19v2"/>
              <path d="M16 14v1"/>
              <path d="M16 19v2"/>
            </svg>
            <span class="text-xs text-white/60">Rain (1h)</span>
            <span class="text-lg font-semibold text-white">{{ w.rainMm1h }} mm</span>
          </div>

          <!-- Clouds (condition-based) -->
          <div class="flex flex-col items-center rounded-xl bg-white/10 p-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mb-1 text-gray-300" aria-hidden="true">
              <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>
            </svg>
            <span class="text-xs text-white/60">Cloud cover</span>
            <span class="text-lg font-semibold text-white">
              {{ w.cloudCoverPct === null ? 'Unavailable' : w.cloudCoverPct + '%' }}
            </span>
          </div>
        </div>
      </div>
    }
  `,
})
export class WeatherCardComponent implements AfterViewInit, OnDestroy {
  readonly weather = input<Weather | null>(null);

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {}

  degreesToCompass = degreesToCompass;

  ngAfterViewInit(): void {
    this.animateEntrance();
  }

  ngOnDestroy(): void {
    gsap.killTweensOf(this.elementRef.nativeElement);
  }

  private animateEntrance(): void {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const cardElement = this.elementRef.nativeElement.querySelector<HTMLElement>(
      '[data-animate="card"]',
    );
    if (!cardElement) return;

    gsap.fromTo(
      cardElement,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
    );
  }

  getCloudCoverage(code: number): string {
    if (code >= 800 && code <= 801) return '0-25%';
    if (code === 802) return '25-50%';
    if (code === 803) return '50-75%';
    if (code === 804) return '75-100%';
    if (code >= 200 && code < 800) return '50-100%';
    return '—';
  }
}
