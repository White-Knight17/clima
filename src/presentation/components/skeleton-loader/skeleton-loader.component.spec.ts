import { describe, it, expect } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkeletonLoaderComponent } from './skeleton-loader.component';

describe('SkeletonLoaderComponent', () => {
  async function setup(): Promise<ComponentFixture<SkeletonLoaderComponent>> {
    await TestBed.configureTestingModule({
      imports: [SkeletonLoaderComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(SkeletonLoaderComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('should render skeleton placeholder elements', async () => {
    const fixture = await setup();
    const element = fixture.nativeElement as HTMLElement;

    // Should contain animated skeleton divs
    const skeletonElements = element.querySelectorAll('.animate-pulse');
    expect(skeletonElements.length).toBeGreaterThan(0);
  });

  it('should have an accessible role for loading', async () => {
    const fixture = await setup();
    const element = fixture.nativeElement as HTMLElement;

    const statusElement = element.querySelector('[role="status"]');
    expect(statusElement).toBeTruthy();
  });

  it('should include visually hidden loading text for screen readers', async () => {
    const fixture = await setup();
    const element = fixture.nativeElement as HTMLElement;

    const srText = element.querySelector('.sr-only');
    expect(srText).toBeTruthy();
    expect(srText?.textContent?.trim().toLowerCase()).toContain('loading');
  });
});
