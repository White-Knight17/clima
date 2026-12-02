import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, input, viewChildren, afterRenderEffect } from '@angular/core';
import { animate, stagger } from 'animejs';
import { Forecast } from '../../../domain/models/forecast.model';
import { WeatherIconComponent } from '../weather-icon/weather-icon.component';
import { prefersReducedMotion } from '../../motion';

/**
 * The five-day strip as a mechanical row: each column is a slot in a ruled
 * instrument, the probability is a filled bar with its number underneath, and
 * hovering a day lifts it out of the row.
 */
@Component({
  selector: 'app-forecast-strip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WeatherIconComponent],
  template: `
    @if (forecast(); as days) {
      <section
        class="border-t-2 border-current px-4 pt-4 pb-3 sm:px-6"
        aria-labelledby="forecast-heading"
      >
        <h2 id="forecast-heading" class="instrument-label">Next five days</h2>

        <ol class="mt-2 grid grid-cols-5">
          @for (day of days; track day.date; let index = $index) {
            <li
              #column
              class="forecast-column flex flex-col gap-1.5 py-2.5 pr-2"
              [class.border-l-2]="index > 0"
              [class.border-current]="index > 0"
              [class.pl-3]="index > 0"
            >
              <p class="instrument-label">{{ index === 0 ? 'Today' : day.dayName }}</p>

              <app-weather-icon
                [conditionCode]="day.conditionCode"
                [isNight]="false"
                [size]="22"
                [strokeWidth]="2"
              />

              <p class="instrument-value text-[1.35rem]!">
                {{ day.highTemp }}°<span class="opacity-50"> {{ day.lowTemp }}°</span>
              </p>

              <div aria-hidden="true" class="mt-1">
                <div class="h-[3px] w-full bg-current/20">
                  <div
                    data-testid="precipitation-bar"
                    class="h-full"
                    [style.width.%]="day.precipitationChancePct"
                    [style.background-color]="accent()"
                  ></div>
                </div>
                <p class="instrument-label mt-1 opacity-70">{{ day.precipitationChancePct }}%</p>
              </div>

              <p class="sr-only">
                {{ day.description }}, {{ day.precipitationChancePct }}% chance of precipitation
              </p>
            </li>
          }
        </ol>
      </section>
    }
  `,
})
export class ForecastStripComponent implements OnDestroy {
  readonly forecast = input<Forecast[] | null>(null);
  readonly accent = input('currentColor');

  private readonly columns = viewChildren<ElementRef<HTMLElement>>('column');
  private running: Array<{ revert: () => void }> = [];
  private hasAnimated = false;

  constructor() {
    afterRenderEffect(() => {
      if (this.hasAnimated || prefersReducedMotion()) return;

      const targets = this.columns().map((ref) => ref.nativeElement);
      if (!targets.length) return;

      this.hasAnimated = true;

      for (const column of targets) {
        column.addEventListener('pointerenter', this.lift);
        column.addEventListener('pointerleave', this.drop);
      }

      this.running.push(
        animate(targets, {
          translateY: [12, 0],
          opacity: [0, 1],
          duration: 620,
          delay: stagger(70),
          ease: 'out(3)',
        }),
      );
    });
  }

  ngOnDestroy(): void {
    for (const column of this.columns().map((ref) => ref.nativeElement)) {
      column.removeEventListener('pointerenter', this.lift);
      column.removeEventListener('pointerleave', this.drop);
    }

    this.running.forEach((animation) => animation.revert());
    this.running.length = 0;
  }

  private readonly lift = (event: Event) => {
    this.running.push(animate(event.currentTarget as HTMLElement, {
      translateY: -4,
      duration: 260,
      ease: 'out(2)',
    }));
  };

  private readonly drop = (event: Event) => {
    this.running.push(animate(event.currentTarget as HTMLElement, {
      translateY: 0,
      duration: 420,
      ease: 'outElastic(1, 0.6)',
    }));
  };
}
