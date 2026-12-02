import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  effect,
  input,
  signal,
} from '@angular/core';
import { easeOutCubic, prefersReducedMotion } from '../../motion';

const ROLL_DURATION_MS = 420;

@Component({
  selector: 'app-temperature',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="display-number inline-flex items-start tabular-nums">
      <span>{{ display() }}</span>
      <span class="mt-[0.1em] ml-[0.03em] text-[0.32em] leading-none tracking-normal">°</span>
    </span>
  `,
})
export class TemperatureComponent implements OnDestroy {
  readonly value = input.required<number>();

  /** The number currently painted; rolls toward `value` when motion allows. */
  readonly display = signal(0);

  private frameId: number | null = null;
  private startedAt: number | null = null;
  private from = 0;
  private to = 0;
  private hasRendered = false;

  constructor() {
    effect(() => {
      const target = Math.round(this.value());

      if (!this.hasRendered || prefersReducedMotion()) {
        this.hasRendered = true;
        this.cancelRoll();
        this.display.set(target);
        return;
      }

      this.rollTo(target);
    });
  }

  ngOnDestroy(): void {
    this.cancelRoll();
  }

  private rollTo(target: number): void {
    this.cancelRoll();

    if (target === this.display()) return;

    this.from = this.display();
    this.to = target;
    this.startedAt = null;
    this.frameId = requestAnimationFrame(this.step);
  }

  private readonly step = (time: number): void => {
    if (this.startedAt === null) this.startedAt = time;

    const progress = Math.min((time - this.startedAt) / ROLL_DURATION_MS, 1);
    const value = this.from + (this.to - this.from) * easeOutCubic(progress);

    this.display.set(Math.round(value));

    if (progress < 1) {
      this.frameId = requestAnimationFrame(this.step);
    } else {
      this.frameId = null;
    }
  };

  private cancelRoll(): void {
    if (this.frameId === null) return;

    cancelAnimationFrame(this.frameId);
    this.frameId = null;
  }
}
