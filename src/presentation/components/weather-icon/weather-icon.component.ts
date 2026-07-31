import { Component, input } from '@angular/core';
import { LucideAngularModule, LUCIDE_ICONS, LucideIconProvider } from 'lucide-angular';
import type { LucideIconData } from 'lucide-angular';

// Import all icons we might need
import {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  CloudDrizzle,
  Wind,
} from 'lucide-angular';

/**
 * Maps OpenWeatherMap condition code + isNight to a Lucide icon name.
 * Extracted as a pure function for testability.
 */
export function mapConditionToIcon(conditionCode: number, isNight: boolean): string {
  // Night: use moon for clear/partly cloudy
  if (isNight && (conditionCode === 800 || conditionCode === 801)) {
    return 'moon';
  }

  if (conditionCode >= 200 && conditionCode < 300) return 'cloud-lightning';
  if (conditionCode >= 300 && conditionCode < 400) return 'cloud-drizzle';
  if (conditionCode >= 500 && conditionCode < 600) return 'cloud-rain';
  if (conditionCode >= 600 && conditionCode < 700) return 'cloud-snow';
  if (conditionCode === 771) return 'wind';
  if (conditionCode >= 700 && conditionCode < 800) return 'cloud-fog';
  if (conditionCode === 800) return 'sun';
  if (conditionCode === 801) return 'cloud-sun';
  if (conditionCode === 802 || conditionCode === 803) return 'cloud';
  if (conditionCode === 804) return 'cloud';

  return 'sun';
}

/** Maps icon names to actual Lucide icon data */
const ICON_MAP: Record<string, LucideIconData> = {
  sun: Sun,
  moon: Moon,
  cloud: Cloud,
  'cloud-sun': CloudSun,
  'cloud-rain': CloudRain,
  'cloud-snow': CloudSnow,
  'cloud-lightning': CloudLightning,
  'cloud-fog': CloudFog,
  'cloud-drizzle': CloudDrizzle,
  wind: Wind,
};

@Component({
  selector: 'app-weather-icon',
  standalone: true,
  imports: [LucideAngularModule],
  providers: [
    {
      provide: LUCIDE_ICONS,
      multi: true,
      useValue: new LucideIconProvider(ICON_MAP),
    },
  ],
  template: `
    <lucide-angular
      [img]="iconData()"
      [size]="size()"
      [strokeWidth]="strokeWidth()"
    ></lucide-angular>
  `,
})
export class WeatherIconComponent {
  readonly conditionCode = input.required<number>();
  readonly isNight = input(false);
  readonly size = input(24);
  readonly strokeWidth = input(2);

  protected readonly iconData = () => {
    const name = mapConditionToIcon(this.conditionCode(), this.isNight());
    return ICON_MAP[name] ?? ICON_MAP['sun'];
  };
}
