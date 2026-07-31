import { Component, input } from '@angular/core';
import { Forecast } from '../../../domain/models/forecast.model';
import { WeatherIconComponent } from '../weather-icon/weather-icon.component';

@Component({
  selector: 'app-forecast-view',
  standalone: true,
  imports: [WeatherIconComponent],
  template: `
    @if (forecast(); as forecastData) {
      <div class="px-4 py-2">
        <h3 class="mb-3 text-lg font-semibold text-white">5-Day Forecast</h3>

        <!-- Responsive: scroll on mobile, grid on desktop -->
        <div class="flex gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:overflow-x-visible">
          @for (day of forecastData; track day.date; let i = $index) {
            <div
              data-testid="forecast-card"
              class="flex min-w-[120px] shrink-0 flex-col items-center rounded-xl bg-white/10 p-4 backdrop-blur-sm lg:min-w-0"
            >
              <span class="text-sm font-semibold text-white">
                {{ i === 0 ? 'Today' : day.dayName }}
              </span>
              <app-weather-icon
                [conditionCode]="day.conditionCode"
                [isNight]="false"
                [size]="32"
              />
              <span class="text-xs capitalize text-white/70">{{ day.description }}</span>
              <div class="mt-2 flex gap-2 text-sm">
                <span class="font-semibold text-white">{{ day.highTemp }}°</span>
                <span class="text-white/50">{{ day.lowTemp }}°</span>
              </div>
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class ForecastViewComponent {
  readonly forecast = input<Forecast[] | null>(null);
}
