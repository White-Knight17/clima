import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ErrorToastComponent } from './error-toast.component';
import { WeatherStore } from '../../state/weather.store';

describe('ErrorToastComponent', () => {
  let mockStore: Partial<WeatherStore>;

  async function setup(errorMessage: string | null = null): Promise<ComponentFixture<ErrorToastComponent>> {
    mockStore = {
      error: vi.fn(() => errorMessage) as any,
      clearError: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ErrorToastComponent],
      providers: [{ provide: WeatherStore, useValue: mockStore }],
    }).compileComponents();

    const fixture = TestBed.createComponent(ErrorToastComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('should render error message when error signal has a value', async () => {
    const fixture = await setup('City not found. Please try again.');
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('City not found. Please try again.');
  });

  it('should not render when error is null', async () => {
    const fixture = await setup(null);
    const element = fixture.nativeElement as HTMLElement;

    // The @if block should render nothing — no alert element
    const alertElement = element.querySelector('[role="alert"]');
    expect(alertElement).toBeNull();
  });

  it('should call WeatherStore.clearError() on retry button click', async () => {
    const fixture = await setup('Some error');
    const element = fixture.nativeElement as HTMLElement;

    const retryButton = element.querySelector('button');
    expect(retryButton).toBeTruthy();

    retryButton!.click();
    fixture.detectChanges();

    expect(mockStore.clearError).toHaveBeenCalledTimes(1);
  });
});
