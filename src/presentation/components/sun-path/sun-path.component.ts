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
import { animate } from 'animejs';
import { dayProgress, sunArcPoint, sunElevationDeg } from '../../design/instrument-geometry';
import { prefersReducedMotion } from '../../motion';

const ARC_BASELINE = 96;
const ARC_WIDTH = 180;
const ARC_HEIGHT = 62;

/**
 * The sun's own path across the day: the marker is placed from the real solar
 * elevation, not from a decorative curve, and slides there when the city
 * changes. Sunset sits at the right end because that is where the day goes.
 */
@Component({
  selector: 'app-sun-path',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-end justify-between">
      <p class="width-narrow text-[0.66rem] leading-none opacity-70">Sunrise</p>
      <p class="width-narrow text-[0.66rem] leading-none opacity-70">Sunset</p>
    </div>

    <svg
      viewBox="0 0 200 110"
      class="h-full w-full max-h-[112px]"
      role="img"
      [attr.aria-label]="label()"
    >
      <path
        d="M 10 96 A 90 90 0 0 1 190 96"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-dasharray="3 5"
        opacity="0.55"
      />

      <line
        x1="10"
        y1="96"
        x2="190"
        y2="96"
        stroke="currentColor"
        stroke-width="2"
        opacity="0.9"
      />

      @if (!isNight()) {
        <circle
          #marker
          r="6"
          cx="0"
          cy="0"
          [attr.fill]="accent()"
          [attr.stroke]="'currentColor'"
          stroke-width="2"
        />
      }
    </svg>

    @if (isNight()) {
      <p class="instrument-label mt-1 opacity-70">Sun below the horizon</p>
    }
  `,
})
export class SunPathComponent implements OnDestroy {
  readonly sunriseUnix = input.required<number>();
  readonly sunsetUnix = input.required<number>();
  readonly observedAtUnix = input.required<number>();
  readonly isNight = input(false);
  readonly accent = input('currentColor');

  private readonly marker = viewChild<ElementRef<SVGCircleElement>>('marker');
  private animation: { revert: () => void } | null = null;
  private position: { x: number; y: number } | null = null;

  protected readonly progress = computed(() =>
    dayProgress({
      sunriseUnix: this.sunriseUnix(),
      sunsetUnix: this.sunsetUnix(),
      observedAtUnix: this.observedAtUnix(),
      isNight: this.isNight(),
    }),
  );

  protected readonly elevation = computed(() =>
    sunElevationDeg({
      sunriseUnix: this.sunriseUnix(),
      sunsetUnix: this.sunsetUnix(),
      observedAtUnix: this.observedAtUnix(),
      isNight: this.isNight(),
    }),
  );

  /** SVG coordinates for the marker. */
  readonly point = computed(() => {
    const arc = sunArcPoint(this.progress(), this.elevation());

    return {
      x: 10 + arc.x * ARC_WIDTH,
      y: ARC_BASELINE - arc.y * ARC_HEIGHT,
    };
  });

  readonly label = computed(() => `Sun ${Math.round(this.elevation())} degrees above the horizon`);

  constructor() {
    afterRenderEffect(() => {
      const target = this.point();
      const element = this.marker()?.nativeElement;
      if (!element) return;

      const from = this.position ?? target;

      if (prefersReducedMotion() || !this.position) {
        this.position = target;
        element.setAttribute('transform', `translate(${target.x}, ${target.y})`);
        return;
      }

      const state = { x: from.x, y: from.y };
      this.position = target;

      this.animation = animate(state, {
        x: target.x,
        y: target.y,
        duration: 900,
        ease: 'out(3)',
        onUpdate: () => {
          element.setAttribute('transform', `translate(${state.x}, ${state.y})`);
        },
      });
    });
  }

  ngOnDestroy(): void {
    this.animation?.revert();
    this.animation = null;
  }
}
