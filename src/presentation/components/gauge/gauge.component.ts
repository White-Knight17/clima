import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterRenderEffect,
  computed,
  input,
  viewChild,
} from '@angular/core';
import { animate, utils } from 'animejs';
import { gaugeAngle, gaugeTicks } from '../../design/instrument-geometry';
import { prefersReducedMotion } from '../../motion';

/**
 * A physical dial: a 240° sweep, five ticks and a needle that springs to the
 * reading instead of sliding there.
 */
@Component({
  selector: 'app-gauge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      viewBox="0 0 200 152"
      class="mx-auto block h-auto w-full max-w-[196px]"
      role="img"
      [attr.aria-label]="label()"
    >
      <path
        d="M 29 141 A 82 82 0 1 1 171 141"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      />

      @for (tick of ticks; track $index) {
        <line
          [attr.x1]="tick.x1"
          [attr.y1]="tick.y1"
          [attr.x2]="tick.x2"
          [attr.y2]="tick.y2"
          stroke="currentColor"
          stroke-width="1.5"
        />
      }

      <line
        #needle
        x1="100"
        y1="100"
        x2="100"
        y2="26"
        [attr.stroke]="accent()"
        stroke-width="3.5"
        stroke-linecap="square"
        style="transform-origin: 100px 100px"
      />

      <circle cx="100" cy="100" r="4.5" fill="currentColor" />
    </svg>
  `,
})
export class GaugeComponent implements OnDestroy {
  readonly value = input.required<number>();
  readonly min = input(0);
  readonly max = input(100);
  readonly accent = input('currentColor');
  readonly label = input('Gauge');

  protected readonly ticks = gaugeTicks(5);

  private readonly needle = viewChild<ElementRef<SVGLineElement>>('needle');
  private running: { revert: () => void } | null = null;
  private hasRendered = false;

  readonly angle = computed(() => gaugeAngle(this.value(), this.min(), this.max()));

  constructor() {
    afterRenderEffect(() => {
      const angle = this.angle();
      const element = this.needle()?.nativeElement;
      if (!element) return;

      if (!this.hasRendered || prefersReducedMotion()) {
        utils.set(element, { rotate: angle });
        this.hasRendered = true;
        return;
      }

      this.running = animate(element, {
        rotate: angle,
        duration: 1100,
        ease: 'outElastic(1, 0.6)',
      });
    });
  }

  ngOnDestroy(): void {
    this.running?.revert();
    this.running = null;
  }
}
