import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { WeatherStore } from '../../state/weather.store';
import { SearchBarComponent } from '../../components/search-bar/search-bar.component';
import { SkeletonLoaderComponent } from '../../components/skeleton-loader/skeleton-loader.component';
import { ErrorToastComponent } from '../../components/error-toast/error-toast.component';
import { MetricBandComponent } from '../../components/metric-band/metric-band.component';
import { ForecastStripComponent } from '../../components/forecast-strip/forecast-strip.component';
import { TemperatureComponent } from '../../components/temperature/temperature.component';
import { SkySurfaceComponent } from '../../atmosphere/sky-surface.component';
import { atmosphereFor, temperatureAccent } from '../../atmosphere/atmosphere.model';
import { formatObservedAt } from '../../format/weather-format';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DecimalPipe,
    SearchBarComponent,
    SkeletonLoaderComponent,
    ErrorToastComponent,
    MetricBandComponent,
    ForecastStripComponent,
    TemperatureComponent,
    SkySurfaceComponent,
  ],
  template: `
    <main class="flex min-h-dvh flex-col bg-ink">
      <!-- The sky is the whole decoration. Everything else is type and rules. -->
      <section
        class="relative isolate flex min-h-[54dvh] flex-col px-5 pt-5 pb-7 sm:px-8 lg:px-12"
      >
        <app-sky-surface [weather]="weather()" />

        <header class="relative z-10 flex items-start justify-between gap-6" [class]="skyTone()">
          <h1 class="max-w-[9rem] font-prose text-sm leading-tight sm:max-w-none">
            {{ place() }}
          </h1>
          <div class="w-44 shrink-0 sm:w-64">
            <app-search-bar />
          </div>
        </header>

        <div class="relative z-10 mt-auto" [class]="skyTone()">
          @if (weather(); as current) {
            <app-temperature
              [value]="current.temperature"
              class="block text-[clamp(4.5rem,22vw,12rem)]"
            />
            <p
              class="mt-4 max-w-md font-prose text-[1.05rem] leading-snug italic first-letter:uppercase"
            >
              {{ current.description }}, feels like
              {{ current.feelsLike | number: '1.0-0' }}°
            </p>
          } @else if (store.isLoading()) {
            <app-skeleton-loader />
          } @else {
            <p class="max-w-sm font-prose text-[1.05rem] leading-snug">
              Search for a city, or allow location, and the sky fills in.
            </p>
          }
        </div>
      </section>

      <app-error-toast />
      <app-metric-band [weather]="weather()" />
      <app-forecast-strip [forecast]="store.forecast()" [accent]="accent()" />

      <footer class="mt-auto border-t border-paper/10 px-5 py-4 sm:px-8 lg:px-12">
        <p class="font-prose text-xs text-paper-dim">
          @if (weather(); as current) {
            {{ observedAt(current.observedAtUnix) }} · OpenWeatherMap
          } @else {
            Data by OpenWeatherMap
          }
        </p>
      </footer>
    </main>
  `,
})
export class HomePage implements OnInit {
  protected readonly store = inject(WeatherStore);

  protected readonly weather = computed(() => this.store.currentWeather());

  protected readonly place = computed(() => {
    const current = this.weather();
    if (!current) return 'Your sky';
    return `${current.city}, ${current.country}`;
  });

  /** Dark ink on a pale sky, warm paper on a deep one. */
  protected readonly skyTone = computed(() =>
    atmosphereFor(this.weather()).textOnSky === 'ink' ? 'text-ink' : 'text-paper',
  );

  protected readonly accent = computed(() => {
    const current = this.weather();
    return current ? temperatureAccent(current.temperature) : '#9cc8f0';
  });

  ngOnInit(): void {
    this.requestGeolocation();
  }

  protected observedAt(unixSeconds: number): string {
    return formatObservedAt(unixSeconds);
  }

  private requestGeolocation(): void {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        void this.store.loadWeatherByCoordinates(
          position.coords.latitude,
          position.coords.longitude,
        );
      },
      () => {
        // Denied or unavailable: the search field is the way in.
      },
      { timeout: 10000 },
    );
  }
}
