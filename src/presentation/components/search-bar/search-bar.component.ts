import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WeatherStore } from '../../state/weather.store';

const DEBOUNCE_MS = 300;

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="flex w-full items-center gap-2 px-4 py-3">
      <div class="relative flex-1">
        <input
          type="text"
          [ngModel]="query"
          (ngModelChange)="onQueryChange($event)"
          (keydown.enter)="onSearch()"
          placeholder="Search for a city..."
          aria-label="Search for a city"
          class="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 pr-12 text-white placeholder-white/60 backdrop-blur-sm transition-all focus:border-white/50 focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/20"
        />
        <svg
          class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/50"
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </div>

      <button
        (click)="onSearch()"
        aria-label="Search"
        class="rounded-xl bg-white/20 p-3 text-white backdrop-blur-sm transition-all hover:bg-white/30 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-white/20"
      >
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
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </button>
    </div>
  `,
})
export class SearchBarComponent {
  protected readonly store = inject(WeatherStore);
  protected query = '';

  private debounceTimer: ReturnType<typeof setTimeout> | null = null;

  onQueryChange(value: string): void {
    this.query = value;
    this.scheduleDebouncedSearch();
  }

  onSearch(): void {
    this.cancelDebounce();
    this.performSearch();
  }

  private scheduleDebouncedSearch(): void {
    this.cancelDebounce();

    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      this.performSearch();
    }, DEBOUNCE_MS);
  }

  private cancelDebounce(): void {
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }

  private performSearch(): void {
    const trimmed = this.query.trim();
    if (trimmed) {
      this.store.searchCity(trimmed);
    }
  }
}
