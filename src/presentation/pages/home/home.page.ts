import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  afterNextRender,
  computed,
  inject,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { animate, utils } from 'animejs';
import { WeatherStore } from '../../state/weather.store';
import { SearchBarComponent } from '../../components/search-bar/search-bar.component';
import { SkeletonLoaderComponent } from '../../components/skeleton-loader/skeleton-loader.component';
import { ErrorToastComponent } from '../../components/error-toast/error-toast.component';
import { InstrumentPanelComponent } from '../../components/instrument-panel/instrument-panel.component';
import { ForecastStripComponent } from '../../components/forecast-strip/forecast-strip.component';
import { OdometerComponent } from '../../components/odometer/odometer.component';
import { SunPathComponent } from '../../components/sun-path/sun-path.component';
import { fieldFor } from '../../design/field-palette';
import { formatObservedAt } from '../../format/weather-format';
import { prefersReducedMotion } from '../../motion';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DecimalPipe,
    SearchBarComponent,
    SkeletonLoaderComponent,
    ErrorToastComponent,
    InstrumentPanelComponent,
    ForecastStripComponent,
    OdometerComponent,
    SunPathComponent,
  ],
  template: `
    <main
      class="flex min-h-dvh flex-col transition-colors duration-700"
      [style.background-color]="palette().field"
      [style.color]="palette().ink"
    >
      <header
        data-enter="bar"
        class="flex items-center justify-between gap-4 border-b-2 border-current px-4 py-3 sm:px-6"
      >
        <h1 class="instrument-label text-[0.78rem]!">{{ place() }}</h1>
        <div class="w-44 shrink-0 sm:w-64">
          <app-search-bar />
        </div>
      </header>

      <div class="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1.1fr_0.9fr]">
        <section
          data-enter="hero"
          class="flex min-h-0 flex-col justify-center border-b-2 border-current px-4 py-5 sm:px-6 lg:border-b-0 lg:border-r-2"
        >
          @if (weather(); as current) {
            <app-odometer
              [celsius]="current.temperature"
              class="block text-[clamp(5.5rem,16vw,11rem)]"
            />

            <p class="mt-5 max-w-md text-[1.15rem] leading-[1.12] first-letter:uppercase">
              {{ current.description }}, feels like
              {{ current.feelsLike | number: '1.0-0' }}°
            </p>

            <div class="mt-10">
              <app-sun-path
                [sunriseUnix]="current.sunriseUnix"
                [sunsetUnix]="current.sunsetUnix"
                [observedAtUnix]="current.observedAtUnix"
                [isNight]="current.isNight"
                [accent]="palette().accent"
              />
            </div>
          } @else if (store.isLoading()) {
            <app-skeleton-loader />
          } @else {
            <p class="max-w-sm text-lg leading-tight">
              Search for a city, or allow location, and the panel fills in.
            </p>
          }
        </section>

        <app-instrument-panel
          data-enter="panel"
          class="block"
          [style.background-color]="palette().panel"
          [weather]="weather()"
          [accent]="palette().accent"
        />
      </div>

      <app-error-toast />

      <app-forecast-strip
        data-enter="strip"
        [forecast]="store.forecast()"
        [accent]="palette().accent"
      />

      <footer
        class="flex items-center justify-between border-t-2 border-current px-4 py-2 sm:px-6"
      >
        <p class="instrument-label opacity-70">{{ observed() }}</p>
        <p class="instrument-label opacity-70">OpenWeatherMap</p>
      </footer>
    </main>
  `,
})
export class HomePage implements OnInit, OnDestroy {
  protected readonly store = inject(WeatherStore);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private running: Array<{ revert: () => void }> = [];

  protected readonly weather = computed(() => this.store.currentWeather());
  protected readonly palette = computed(() => fieldFor(this.weather()));

  protected readonly place = computed(() => {
    const current = this.weather();
    return current ? `${current.city}, ${current.country}` : 'Awaiting a reading';
  });

  protected readonly observed = computed(() => {
    const current = this.weather();
    return current ? formatObservedAt(current.observedAtUnix) : 'No reading yet';
  });

  constructor() {
    afterNextRender(() => this.playEntrance());
  }

  ngOnInit(): void {
    this.requestGeolocation();
  }

  ngOnDestroy(): void {
    this.running.forEach((animation) => animation.revert());
    this.running.length = 0;
  }

  /**
   * One orchestrated entrance, not a fade on every block: the bar drops, the
   * hero rises, the panel and the strip follow. Under reduced motion every
   * value is written directly.
   */
  private playEntrance(): void {
    const blocks = Array.from(
      this.host.nativeElement.querySelectorAll<HTMLElement>('[data-enter]'),
    );
    if (!blocks.length) return;

    if (prefersReducedMotion()) {
      utils.set(blocks, { opacity: 1, translateY: 0 });
      return;
    }

    blocks.forEach((block, index) => {
      const role = block.dataset['enter'];
      const from = role === 'bar' ? -14 : role === 'hero' ? 18 : 26;

      this.running.push(
        animate(block, {
          opacity: [0, 1],
          translateY: [from, 0],
          duration: 640,
          delay: index * 90,
          ease: 'out(3)',
        }),
      );
    });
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
