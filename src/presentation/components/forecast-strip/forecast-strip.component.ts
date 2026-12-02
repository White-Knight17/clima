import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Forecast } from '../../../domain/models/forecast.model';
import { WeatherIconComponent } from '../weather-icon/weather-icon.component';

@Component({
  selector: 'app-forecast-strip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WeatherIconComponent],
  template: `
    @if (forecast(); as days) {
      <section class="px-5 pt-5 pb-3 sm:px-8 lg:px-12" aria-labelledby="forecast-heading">
        <h2 id="forecast-heading" class="font-prose text-[0.78rem] tracking-wide text-paper-dim">
          Next five days
        </h2>

        <ol class="mt-3 grid grid-cols-5 border-t border-paper/15">
          @for (day of days; track day.date; let first = $first; let index = $index) {
            <li
              class="flex flex-col gap-1.5 py-4 pr-3"
              [class.border-l]="!first"
              [class.border-paper/10]="!first"
              [class.pl-3]="!first"
            >
              <p class="font-prose text-sm leading-none text-paper">
                {{ index === 0 ? 'Today' : day.dayName }}
              </p>

              <app-weather-icon
                [conditionCode]="day.conditionCode"
                [isNight]="false"
                [size]="18"
                [strokeWidth]="1.5"
              />

              <p class="display-number mt-1 flex items-baseline gap-1.5 text-[0.95rem]">
                <span>{{ day.highTemp }}°</span>
                <span class="text-paper-dim">{{ day.lowTemp }}°</span>
              </p>

              <!-- A labelled micro-chart: the bar is the shape, the number is the fact. -->
              <div class="mt-1" aria-hidden="true">
                <div class="h-[2px] w-full bg-paper/10">
                  <div
                    data-testid="precipitation-bar"
                    class="h-full"
                    [style.width.%]="day.precipitationChancePct"
                    [style.background-color]="accent()"
                  ></div>
                </div>
                <p class="mt-1 font-prose text-[0.68rem] leading-none text-paper-dim">
                  {{ day.precipitationChancePct }}%
                </p>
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
export class ForecastStripComponent {
  readonly forecast = input<Forecast[] | null>(null);
  /** Colour of the probability bars; derived from the temperature by the page. */
  readonly accent = input('#9cc8f0');
}
