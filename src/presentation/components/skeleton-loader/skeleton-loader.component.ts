import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-skeleton-loader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="status" class="animate-pulse px-5 py-8 sm:px-8" aria-live="polite">
      <div class="h-3 w-28 bg-paper/15"></div>
      <div class="mt-6 h-24 w-48 bg-paper/15 sm:h-32 sm:w-64"></div>
      <div class="mt-4 h-3 w-40 bg-paper/10"></div>

      <div class="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3">
        @for (item of [1, 2, 3, 4, 5, 6]; track item) {
          <div class="space-y-2">
            <div class="h-2 w-16 bg-paper/10"></div>
            <div class="h-5 w-20 bg-paper/15"></div>
          </div>
        }
      </div>

      <span class="sr-only">Loading conditions…</span>
    </div>
  `,
})
export class SkeletonLoaderComponent {}
