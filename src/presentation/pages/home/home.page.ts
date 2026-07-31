import { Component, inject, OnInit } from '@angular/core';
import { WeatherStore } from '../../state/weather.store';
import { SearchBarComponent } from '../../components/search-bar/search-bar.component';
import { WeatherCardComponent } from '../../components/weather-card/weather-card.component';
import { ForecastViewComponent } from '../../components/forecast-view/forecast-view.component';
import { SkeletonLoaderComponent } from '../../components/skeleton-loader/skeleton-loader.component';
import { ErrorToastComponent } from '../../components/error-toast/error-toast.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    SearchBarComponent,
    WeatherCardComponent,
    ForecastViewComponent,
    SkeletonLoaderComponent,
    ErrorToastComponent,
  ],
  template: `
    <main class="min-h-screen transition-colors duration-500" role="main">
      <div class="mx-auto max-w-2xl px-2 sm:px-4">
        <!-- Search Bar -->
        <app-search-bar />

        <!-- Error Toast -->
        <app-error-toast />

        <!-- Loading State -->
        @if (store.isLoading()) {
          <app-skeleton-loader />
        }

        <!-- Weather Content -->
        @if (store.hasWeather()) {
          <app-weather-card [weather]="store.currentWeather()" />
          <app-forecast-view [forecast]="store.forecast()" />
        }
      </div>
    </main>
  `,
})
export class HomePage implements OnInit {
  protected readonly store = inject(WeatherStore);

  ngOnInit(): void {
    this.requestGeolocation();
  }

  private requestGeolocation(): void {
    if (!navigator.geolocation) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.store.loadWeatherByCoordinates(
          position.coords.latitude,
          position.coords.longitude,
        );
      },
      () => {
        // Geolocation denied or failed — user can search manually
      },
      { timeout: 10000 },
    );
  }
}
