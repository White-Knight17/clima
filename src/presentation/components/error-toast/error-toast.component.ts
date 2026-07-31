import { Component, inject } from '@angular/core';
import { WeatherStore } from '../../state/weather.store';

@Component({
  selector: 'app-error-toast',
  standalone: true,
  template: `
    @if (store.error()) {
      <div
        role="alert"
        class="mx-4 mb-4 flex items-center justify-between gap-3 rounded-lg border border-red-400/50 bg-red-500/10 p-4 text-red-600 dark:text-red-400"
      >
        <div class="flex items-center gap-2">
          <!-- Error icon -->
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span class="text-sm font-medium">{{ store.error() }}</span>
        </div>
        <button
          (click)="store.clearError()"
          class="shrink-0 rounded-md bg-red-500/20 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-red-500/30 focus:outline-none focus:ring-2 focus:ring-red-500/50"
          aria-label="Retry"
        >
          Retry
        </button>
      </div>
    }
  `,
})
export class ErrorToastComponent {
  protected readonly store = inject(WeatherStore);
}
