import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Weather } from '../../../domain/models/weather.model';
import { GaugeComponent } from '../gauge/gauge.component';
import {
  UNAVAILABLE,
  formatAccumulation,
  formatDistance,
  formatPercent,
  formatWind,
} from '../../format/weather-format';

interface Reading {
  label: string;
  value: string;
}

/**
 * The right-hand instrument panel: two dials that carry a scale, then the
 * readings that are just numbers. Pressure and humidity get dials because they
 * have a meaningful range; the rest would be decoration as a gauge.
 */
@Component({
  selector: 'app-instrument-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GaugeComponent],
  template: `
    @if (weather(); as w) {
      <div class="flex h-full flex-col">
        <div class="border-b-2 border-current px-4 py-3 sm:px-6">
          <div class="flex items-baseline justify-between">
            <p class="instrument-label">Pressure</p>
            <p class="instrument-value">
              {{ pressureValue() }}
            </p>
          </div>

          @if (w.pressureHpa !== null) {
            <app-gauge
              class="mt-2 block"
              [value]="w.pressureHpa"
              [min]="970"
              [max]="1045"
              [accent]="accent()"
              [label]="'Pressure ' + pressureValue()"
            />
          } @else {
            <p class="instrument-note mt-2">Not reported for this station.</p>
          }
        </div>

        <div class="border-b-2 border-current px-4 py-3 sm:px-6">
          <div class="flex items-baseline justify-between">
            <p class="instrument-label">Humidity</p>
            <p class="instrument-value">{{ w.humidity }}%</p>
          </div>

          <app-gauge
            class="mt-2 block"
            [value]="w.humidity"
            [min]="0"
            [max]="100"
            [accent]="accent()"
            [label]="'Humidity ' + w.humidity + ' percent'"
          />
        </div>

        @for (reading of readings(); track reading.label) {
          <div class="flex-1 border-b-2 border-current px-4 py-3 sm:px-6">
            <p class="instrument-label">{{ reading.label }}</p>
            <p class="instrument-value mt-1">{{ reading.value }}</p>
          </div>
        }
      </div>
    }
  `,
})
export class InstrumentPanelComponent {
  readonly weather = input<Weather | null>(null);
  readonly accent = input('currentColor');

  protected readonly pressureValue = computed(() => {
    const pressure = this.weather()?.pressureHpa ?? null;
    return pressure === null ? UNAVAILABLE : `${Math.round(pressure)} hPa`;
  });

  protected readonly readings = computed<Reading[]>(() => {
    const w = this.weather();
    if (!w) return [];

    return [
      { label: 'Wind', value: formatWind(w.windSpeed, w.windDirection) },
      { label: 'Visibility', value: formatDistance(w.visibilityM) },
      { label: 'Cloud cover', value: formatPercent(w.cloudCoverPct) },
      { label: 'Precipitation', value: formatAccumulation(w) },
    ];
  });
}
