import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { WeatherStore } from '../../state/weather.store';

@Component({
  selector: 'app-error-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.error(); as message) {
      <div
        role="alert"
        class="flex items-start justify-between gap-4 border-b-2 border-current bg-current/10 px-4 py-3 sm:px-6"
      >
        <p class="font-prose text-sm leading-snug text-current">{{ message }}</p>

        <button
          type="button"
          (click)="store.clearError()"
          aria-label="Dismiss error"
          class="shrink-0 font-prose text-sm text-current/60 underline decoration-current/40 underline-offset-4 transition-colors hover:text-current hover:decoration-current"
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
