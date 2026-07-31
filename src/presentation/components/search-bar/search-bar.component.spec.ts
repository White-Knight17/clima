import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { SearchBarComponent } from './search-bar.component';
import { WeatherStore } from '../../state/weather.store';

describe('SearchBarComponent', () => {
  let fixture: ComponentFixture<SearchBarComponent>;
  let mockStore: Partial<WeatherStore>;

  beforeEach(async () => {
    mockStore = {
      searchCity: vi.fn(),
      isLoading: vi.fn(() => false) as any,
      searchQuery: vi.fn(() => '') as any,
    };

    await TestBed.configureTestingModule({
      imports: [SearchBarComponent, FormsModule],
      providers: [{ provide: WeatherStore, useValue: mockStore }],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchBarComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  function getInput(): HTMLInputElement {
    return fixture.nativeElement.querySelector('input');
  }

  function getSearchButton(): HTMLButtonElement | null {
    return fixture.nativeElement.querySelector('button[aria-label="Search"]');
  }

  it('should render a search input with ARIA label', () => {
    const input = getInput();
    expect(input).toBeTruthy();
    expect(input.getAttribute('aria-label')).toContain('Search');
  });

  it('should render a search button', () => {
    const button = getSearchButton();
    expect(button).toBeTruthy();
  });

  it('should call WeatherStore.searchCity with query when search is triggered', () => {
    const input = getInput();
    input.value = 'Paris';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    // Click search button
    getSearchButton()?.click();
    fixture.detectChanges();

    expect(mockStore.searchCity).toHaveBeenCalledWith('Paris');
  });

  it('should call searchCity on Enter key', () => {
    const input = getInput();
    input.value = 'London';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(mockStore.searchCity).toHaveBeenCalledWith('London');
  });

  it('should not search for empty query', () => {
    const input = getInput();
    input.value = '';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(mockStore.searchCity).not.toHaveBeenCalled();
  });

  it('should not search for whitespace-only query', () => {
    const input = getInput();
    input.value = '   ';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(mockStore.searchCity).not.toHaveBeenCalled();
  });

  describe('debounce', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should NOT search immediately when user types', () => {
      const input = getInput();
      input.value = 'Par';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(mockStore.searchCity).not.toHaveBeenCalled();
    });

    it('should search after 300ms of inactivity', () => {
      const input = getInput();
      input.value = 'Paris';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(mockStore.searchCity).not.toHaveBeenCalled();

      vi.advanceTimersByTime(300);
      fixture.detectChanges();

      expect(mockStore.searchCity).toHaveBeenCalledWith('Paris');
    });

    it('should cancel previous timeout on new keystroke', () => {
      const input = getInput();

      // Type "P"
      input.value = 'P';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      vi.advanceTimersByTime(200);
      expect(mockStore.searchCity).not.toHaveBeenCalled();

      // Type "Par" - should cancel previous timeout
      input.value = 'Par';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      vi.advanceTimersByTime(200);
      expect(mockStore.searchCity).not.toHaveBeenCalled();

      // Wait full 300ms after last keystroke
      vi.advanceTimersByTime(100);
      expect(mockStore.searchCity).toHaveBeenCalledWith('Par');
      expect(mockStore.searchCity).toHaveBeenCalledTimes(1);
    });

    it('should NOT auto-search for empty query after debounce', () => {
      const input = getInput();
      input.value = '';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      vi.advanceTimersByTime(300);
      fixture.detectChanges();

      expect(mockStore.searchCity).not.toHaveBeenCalled();
    });

    it('should NOT auto-search for whitespace-only query after debounce', () => {
      const input = getInput();
      input.value = '   ';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      vi.advanceTimersByTime(300);
      fixture.detectChanges();

      expect(mockStore.searchCity).not.toHaveBeenCalled();
    });

    it('should search immediately on Enter key (bypass debounce)', () => {
      const input = getInput();
      input.value = 'Tokyo';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      // Don't wait for debounce - press Enter immediately
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      fixture.detectChanges();

      expect(mockStore.searchCity).toHaveBeenCalledWith('Tokyo');
    });

    it('should search immediately on button click (bypass debounce)', () => {
      const input = getInput();
      input.value = 'Berlin';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      getSearchButton()?.click();
      fixture.detectChanges();

      expect(mockStore.searchCity).toHaveBeenCalledWith('Berlin');
    });
  });
});
