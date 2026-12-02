import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Weather } from '../../domain/models/weather.model';
import {
  Atmosphere,
  NEUTRAL_ATMOSPHERE,
  atmosphereFor,
  blendAtmospheres,
} from './atmosphere.model';
import { drawSky } from './sky-renderer';
import { easeOutCubic, prefersReducedMotion } from '../motion';

/** How long a new city takes to become the new sky. */
const MORPH_DURATION_MS = 700;
const MAX_DEVICE_PIXEL_RATIO = 2;

@Component({
  selector: 'app-sky-surface',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <canvas
      #canvas
      class="h-full w-full"
      aria-hidden="true"
      [attr.data-animating]="animating()"
    ></canvas>
  `,
  styles: [
    `
      :host {
        display: block;
        position: absolute;
        inset: 0;
        overflow: hidden;
        pointer-events: none;
      }
    `,
  ],
})
export class SkySurfaceComponent implements AfterViewInit, OnDestroy {
  readonly weather = input<Weather | null>(null);

  /** True while the sky is moving; false once it has settled into a still frame. */
  readonly animating = signal(false);

  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  private context: CanvasRenderingContext2D | null = null;
  private frameId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;

  private target: Atmosphere = NEUTRAL_ATMOSPHERE;
  private current: Atmosphere = NEUTRAL_ATMOSPHERE;
  private morphFrom: Atmosphere = NEUTRAL_ATMOSPHERE;
  private morphStartedAt: number | null = null;

  private driftStartedAt: number | null = null;
  private elapsed = 0;

  private reducedMotion = false;
  private initialized = false;

  private readonly onVisibilityChange = () => {
    if (document.hidden) {
      this.stopLoop();
    } else if (!this.reducedMotion) {
      this.startLoop();
    }
  };

  protected readonly atmosphere = computed<Atmosphere>(() => atmosphereFor(this.weather()));

  constructor() {
    effect(() => {
      this.target = this.atmosphere();

      if (!this.initialized) return;

      if (this.reducedMotion) {
        this.current = this.target;
        this.paint();
        return;
      }

      this.morphFrom = this.current;
      this.morphStartedAt = null;
      this.startLoop();
    });
  }

  ngAfterViewInit(): void {
    this.reducedMotion = prefersReducedMotion();
    this.context = this.canvasRef().nativeElement.getContext('2d');
    this.current = this.target;
    this.observeSize();
    this.initialized = true;

    if (this.reducedMotion) {
      this.paint();
      return;
    }

    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.startLoop();
  }

  ngOnDestroy(): void {
    this.stopLoop();
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
  }

  private observeSize(): void {
    if (typeof ResizeObserver === 'undefined') return;

    this.resizeObserver = new ResizeObserver(() => {
      this.resizeCanvas();
      if (this.reducedMotion) this.paint();
    });
    this.resizeObserver.observe(this.canvasRef().nativeElement);
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef().nativeElement;
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);

    if (width > 0 && height > 0 && (canvas.width !== width || canvas.height !== height)) {
      canvas.width = width;
      canvas.height = height;
    }
  }

  private startLoop(): void {
    if (this.frameId !== null) return;

    this.frameId = requestAnimationFrame(this.tick);
    this.animating.set(true);
  }

  private stopLoop(): void {
    this.animating.set(false);

    if (this.frameId === null) return;

    cancelAnimationFrame(this.frameId);
    this.frameId = null;
  }

  private readonly tick = (time: number): void => {
    if (this.driftStartedAt === null) this.driftStartedAt = time;
    this.elapsed = (time - this.driftStartedAt) / 1000;

    if (this.morphStartedAt === null) this.morphStartedAt = time;

    // Time-based, so a 120Hz screen and a 30Hz one land on the same sky.
    const progress = Math.min((time - this.morphStartedAt) / MORPH_DURATION_MS, 1);
    this.current =
      progress >= 1
        ? this.target
        : blendAtmospheres(this.morphFrom, this.target, easeOutCubic(progress));

    this.paint();

    // A settled, dry sky does not need sixty frames a second.
    const settled = progress >= 1 && this.current.precipitation === 0;
    if (settled) {
      this.frameId = null;
      this.animating.set(false);
      return;
    }

    this.frameId = requestAnimationFrame(this.tick);
  };

  private paint(): void {
    if (!this.context) return;

    const canvas = this.canvasRef().nativeElement;
    drawSky(
      this.context,
      { width: canvas.width, height: canvas.height },
      this.current,
      this.elapsed,
    );
  }
}
