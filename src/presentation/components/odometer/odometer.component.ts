import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterRenderEffect,
  computed,
  input,
  viewChildren,
} from '@angular/core';
import { animate, utils } from 'animejs';
import { odometerCells } from '../../design/instrument-geometry';
import { temperatureWidth } from '../../design/field-palette';
import { formatTemperature } from '../../format/weather-format';
import { prefersReducedMotion } from '../../motion';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * A mechanical counter: every digit lives in a column of 0-9 and the column
 * rolls to its new position. The width of the number follows the temperature,
 * so the type itself reports how extreme the reading is.
 */
@Component({
  selector: 'app-odometer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="instrument-number inline-flex items-start"
      [style.font-variation-settings]="widthSettings()"
    >
      @for (cell of cells(); track $index) {
        @if (cell.index === null) {
          <span class="inline-block">{{ cell.char }}</span>
        } @else {
          <span class="digit-window inline-block overflow-hidden">
            <span #column class="flex flex-col" [attr.data-index]="cell.index">
              @for (digit of digits; track digit) {
                <span class="flex items-center justify-center">{{ digit }}</span>
              }
            </span>
          </span>
        }
      }
      <span class="ml-[0.05em] mt-[0.08em] text-[0.3em] leading-none">°</span>
    </span>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .instrument-number {
        font-family: var(--font-instrument);
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        letter-spacing: -0.03em;
        line-height: 0.82;
      }

      .digit-window {
        height: 1em;
        overflow: hidden;
        clip-path: inset(0.08em 0);
      }

      .digit-window > span > span {
        height: 1em;
        line-height: 1;
      }
    `,
  ],
})
export class OdometerComponent implements OnDestroy {
  readonly celsius = input.required<number>();
  readonly width = input<number | null>(null);

  protected readonly digits = DIGITS;

  private readonly columns = viewChildren<ElementRef<HTMLElement>>('column');
  private readonly running: Array<{ revert: () => void }> = [];
  private lastSignature = '';
  private hasRendered = false;

  protected readonly cells = computed(() => odometerCells(formatTemperature(this.celsius())));

  protected readonly widthSettings = computed(
    () => `'wdth' ${this.width() ?? temperatureWidth(this.celsius())}`,
  );

  constructor() {
    afterRenderEffect(() => {
      const cells = this.cells();
      const signature = cells.map((cell) => cell.char).join('');
      const targets = this.columns();
      if (!targets.length) return;
      if (signature === this.lastSignature && this.hasRendered) return;
      this.lastSignature = signature;

      const reduced = prefersReducedMotion();
      const first = !this.hasRendered;
      this.hasRendered = true;

      for (const ref of targets) {
        const column = ref.nativeElement;
        const index = Number(column.dataset['index'] ?? 0);
        const transform = `translateY(${-index * 10}%)`;

        if (first || reduced) {
          utils.set(column, { translateY: `${-index * 10}%` });
          continue;
        }

        this.running.push(
          animate(column, {
            translateY: transform,
            duration: 620,
            ease: 'out(3)',
          }),
        );
      }
    });
  }

  ngOnDestroy(): void {
    this.running.forEach((animation) => animation.revert());
    this.running.length = 0;
  }
}
