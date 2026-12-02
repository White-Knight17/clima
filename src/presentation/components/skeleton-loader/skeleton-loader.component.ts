import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-skeleton-loader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="status" class="animate-pulse px-0 py-2" aria-live="polite">
      <div class="h-3 w-28 bg-current/20"></div>
      <div class="mt-6 h-24 w-48 bg-current/20 sm:h-32 sm:w-64"></div>
      <div class="mt-4 h-3 w-40 bg-current/12"></div>

      <div class="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3">
        @for (item of [1, 2, 3, 4, 5, 6]; track item) {
          <div class="space-y-2">
            <div class="h-2 w-16 bg-current/12"></div>
            <div class="h-5 w-20 bg-current/20"></div>
          </div>
        }
      </div>

      <span class="sr-only">Loading conditions…</span>
    </div>
  `,
})
export class SkeletonLoaderComponent {}
