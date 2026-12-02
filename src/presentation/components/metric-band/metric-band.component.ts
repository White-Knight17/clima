import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Weather } from '../../../domain/models/weather.model';
import {
  formatAccumulation,
  formatDistance,
  formatPercent,
  formatPressure,
  formatWind,
} from '../../format/weather-format';

export interface WeatherMetric {
  label: string;
  value: string;
}

/** The whole instrument band as data, so it can be asserted without markup. */
export function weatherMetrics(weather: Weather): WeatherMetric[] {
  return [
    { label: 'Humidity', value: formatPercent(weather.humidity) },
    { label: 'Wind', value: formatWind(weather.windSpeed, weather.windDirection) },
    { label: 'Cloud cover', value: formatPercent(weather.cloudCoverPct) },
    { label: 'Visibility', value: formatDistance(weather.visibilityM) },
    { label: 'Pressure', value: formatPressure(weather.pressureHpa) },
    { label: 'Precipitation', value: formatAccumulation(weather) },
  ];
}

@Component({
  selector: 'app-metric-band',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (weather(); as w) {
      <dl class="grid grid-cols-2 border-t border-paper/15 sm:grid-cols-3 lg:grid-cols-6">
        @for (metric of metrics(w); track metric.label) {
          <div class="border-b border-paper/10 px-5 py-4 sm:px-8 lg:px-6">
            <dt class="font-prose text-[0.78rem] leading-tight text-paper-dim">
              {{ metric.label }}
            </dt>
            <dd
              data-testid="metric-value"
              class="display-number mt-1.5 text-[1.35rem] sm:text-2xl"
            >
              {{ metric.value }}
            </dd>
          </div>
        }
      </dl>
    }
  `,
})
export class MetricBandComponent {
  readonly weather = input<Weather | null>(null);

  protected metrics(weather: Weather): WeatherMetric[] {
    return weatherMetrics(weather);
  }
}
