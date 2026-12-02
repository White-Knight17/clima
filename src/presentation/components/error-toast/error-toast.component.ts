import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { WeatherStore } from '../../state/weather.store';

@Component({
  selector: 'app-error-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.error(); as message) {
      <div
        role="alert"
        class="flex items-start justify-between gap-4 border-l-2 border-[#e2502a] bg-ink-soft/90 px-5 py-3 backdrop-blur-sm sm:px-8"
      >
        <p class="font-prose text-sm leading-snug text-paper">{{ message }}</p>

        <button
          type="button"
          (click)="store.clearError()"
          aria-label="Dismiss error"
          class="shrink-0 font-prose text-sm text-paper/60 underline decoration-paper/30 underline-offset-4 transition-colors hover:text-paper hover:decoration-paper"
        >
          Dismiss
        </button>
      </div>
    }
  `,
})
export class ErrorToastComponent {
  protected readonly store = inject(WeatherStore);
}
