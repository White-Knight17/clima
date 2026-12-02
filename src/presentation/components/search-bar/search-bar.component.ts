import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WeatherStore } from '../../state/weather.store';

const DEBOUNCE_MS = 300;

@Component({
  selector: 'app-search-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div
      class="flex items-end gap-3 border-b border-current/40 pb-2 transition-colors duration-300 focus-within:border-current"
    >
      <label for="city-search" class="sr-only">City</label>
      <input
        id="city-search"
        type="text"
        [ngModel]="query"
        (ngModelChange)="onQueryChange($event)"
        (keydown.enter)="onSearch()"
        placeholder="City"
        aria-label="Search for a city"
        autocomplete="off"
        spellcheck="false"
        class="w-full min-w-0 bg-transparent font-display text-[0.95rem] text-current placeholder:text-current/45 focus:outline-none"
      />

      <button
        type="button"
        (click)="onSearch()"
        aria-label="Search"
        class="shrink-0 font-prose text-sm text-current/80 underline decoration-current/40 underline-offset-4 transition-colors hover:text-current hover:decoration-current"
      >
        Search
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
