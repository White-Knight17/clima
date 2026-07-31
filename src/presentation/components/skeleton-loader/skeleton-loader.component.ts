import { Component } from '@angular/core';

@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  template: `
    <div role="status" class="w-full animate-pulse space-y-4 p-4">
      <!-- City name skeleton -->
      <div class="h-6 w-40 rounded-full bg-gray-300 dark:bg-gray-600"></div>

      <!-- Main temperature skeleton -->
      <div class="flex items-center gap-4">
        <div class="h-16 w-24 rounded-lg bg-gray-300 dark:bg-gray-600"></div>
        <div class="space-y-2">
          <div class="h-4 w-32 rounded bg-gray-300 dark:bg-gray-600"></div>
          <div class="h-4 w-24 rounded bg-gray-300 dark:bg-gray-600"></div>
        </div>
      </div>

      <!-- Metrics skeleton grid -->
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-3">
        @for (item of [1, 2, 3, 4, 5, 6]; track item) {
          <div class="space-y-2 rounded-lg bg-white/20 p-3">
            <div class="mx-auto h-8 w-8 rounded-full bg-gray-300 dark:bg-gray-600"></div>
            <div class="mx-auto h-4 w-16 rounded bg-gray-300 dark:bg-gray-600"></div>
            <div class="mx-auto h-6 w-12 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
        }
      </div>

      <span class="sr-only">Loading weather data...</span>
    </div>
  `,
})
export class SkeletonLoaderComponent {}
