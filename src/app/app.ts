import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { WeatherStore } from '../presentation/state/weather.store';
import { Weather } from '../domain/models/weather.model';

/**
 * Maps weather condition code to a dynamic background class.
 * Pure function for testability.
 */
export function getWeatherBackgroundClass(
  weather: Weather | null,
): string {
  if (!weather) return 'bg-clear-day';
  if (weather.isNight) return 'bg-night';

  const code = weather.conditionCode;

  if (code >= 200 && code < 300) return 'bg-thunderstorm';
  if (code >= 300 && code < 400) return 'bg-drizzle';
  if (code >= 500 && code < 600) return 'bg-rain';
  if (code >= 600 && code < 700) return 'bg-snow';
  if (code >= 700 && code < 800) return 'bg-mist';
  if (code === 800) return 'bg-clear-day';
  if (code === 801) return 'bg-few-clouds';
  if (code >= 802) return 'bg-cloudy';

  return 'bg-clear-day';
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit, OnDestroy {
  private readonly store = inject(WeatherStore);
  private lenis: Lenis | null = null;
  private tickerCallback: ((time: number) => void) | null = null;

  protected readonly backgroundClass = computed(() => {
    return getWeatherBackgroundClass(this.store.currentWeather());
  });

  ngOnInit(): void {
    this.initLenis();
  }

  ngOnDestroy(): void {
    this.destroyLenis();
  }

  private initLenis(): void {
    this.lenis = new Lenis({
      smoothWheel: true,
      wheelMultiplier: 1,
    });

    this.tickerCallback = (time: number) => {
      this.lenis?.raf(time * 1000);
    };

    gsap.ticker.add(this.tickerCallback);
  }

  private destroyLenis(): void {
    if (this.tickerCallback) {
      gsap.ticker.remove(this.tickerCallback);
      this.tickerCallback = null;
    }

    if (this.lenis) {
      this.lenis.destroy();
      this.lenis = null;
    }
  }
}
