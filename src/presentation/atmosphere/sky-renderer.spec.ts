import { describe, it, expect } from 'vitest';
import { drawSky } from './sky-renderer';
import { Atmosphere } from './atmosphere.model';

interface FakeContext {
  ctx: CanvasRenderingContext2D;
  stops: string[];
  arcs: number[];
  lineToCount: number;
  moveToCount: number;
  fillRects: Array<{ x: number; y: number; width: number; height: number }>;
}

function createFakeContext(): FakeContext {
  const stops: string[] = [];
  const arcs: number[] = [];
  const fillRects: Array<{ x: number; y: number; width: number; height: number }> = [];
  const gradient = { addColorStop: (_offset: number, color: string) => stops.push(color) };

  const ctx = {
    fillStyle: '' as unknown,
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    clearRect: () => undefined,
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
    fillRect: (x: number, y: number, width: number, height: number) =>
      fillRects.push({ x, y, width, height }),
    beginPath: () => undefined,
    arc: (_x: number, _y: number, radius: number) => arcs.push(radius),
    fill: () => undefined,
    moveTo: () => undefined,
    lineTo: () => {
      state.lineToCount++;
    },
    stroke: () => undefined,
  } as unknown as CanvasRenderingContext2D;

  const state = {
    ctx,
    stops,
    arcs,
    lineToCount: 0,
    moveToCount: 0,
    fillRects,
  };

  return state;
}

function atmosphere(overrides: Partial<Atmosphere> = {}): Atmosphere {
  return {
    zenith: '#2f6fa8',
    horizon: '#9fc4de',
    cloudDensity: 0,
    precipitation: 0,
    precipitationKind: 'none',
    starOpacity: 0,
    windShear: 0,
    textOnSky: 'paper',
    ...overrides,
  };
}

const SIZE = { width: 400, height: 300 };

describe('drawSky', () => {
  it('should paint a vertical gradient between the zenith and horizon colours', () => {
    const fake = createFakeContext();
    drawSky(fake.ctx, SIZE, atmosphere(), 0);

    expect(fake.stops).toContain('#2f6fa8');
    expect(fake.stops).toContain('#9fc4de');
  });

  it('should cover the whole surface with the sky', () => {
    const fake = createFakeContext();
    drawSky(fake.ctx, SIZE, atmosphere(), 0);

    expect(fake.fillRects[0]).toEqual({ x: 0, y: 0, width: 400, height: 300 });
  });

  it('should draw no stars when the sky is not a clear night', () => {
    const fake = createFakeContext();
    drawSky(fake.ctx, SIZE, atmosphere({ starOpacity: 0 }), 0);

    expect(fake.arcs).toHaveLength(0);
  });

  it('should draw stars on a clear night', () => {
    const fake = createFakeContext();
    drawSky(fake.ctx, SIZE, atmosphere({ starOpacity: 1, zenith: '#050a12', horizon: '#0f1a2a' }), 0);

    expect(fake.arcs.length).toBeGreaterThan(50);
  });

  it('should draw drifting rain as slanted strokes', () => {
    const fake = createFakeContext();
    drawSky(
      fake.ctx,
      SIZE,
      atmosphere({ precipitation: 1, precipitationKind: 'rain', windShear: 0.4 }),
      0,
    );

    expect(fake.lineToCount).toBeGreaterThan(50);
  });

  it('should not draw precipitation strokes for a dry sky', () => {
    const fake = createFakeContext();
    drawSky(fake.ctx, SIZE, atmosphere({ precipitation: 0, precipitationKind: 'none' }), 0);

    expect(fake.lineToCount).toBe(0);
  });

  it('should draw snow as small flakes instead of strokes', () => {
    const fake = createFakeContext();
    drawSky(fake.ctx, SIZE, atmosphere({ precipitation: 1, precipitationKind: 'snow' }), 0);

    expect(fake.lineToCount).toBe(0);
    expect(fake.arcs.some((radius) => radius < 3)).toBe(true);
  });

  it('should dim the base of the sky for light text and lift it for dark text', () => {
    const dark = createFakeContext();
    drawSky(dark.ctx, SIZE, atmosphere({ textOnSky: 'paper' }), 0);

    const light = createFakeContext();
    drawSky(light.ctx, SIZE, atmosphere({ textOnSky: 'ink' }), 0);

    expect(dark.stops).toContain('rgba(5, 8, 15, 0.6)');
    expect(dark.stops).toContain('rgba(5, 8, 15, 0.4)');
    expect(light.stops).toContain('rgba(244, 247, 250, 0.6)');
    expect(light.stops).toContain('rgba(244, 247, 250, 0.45)');
  });

  it('should return quietly when the surface has no area', () => {
    const fake = createFakeContext();

    expect(() => drawSky(fake.ctx, { width: 0, height: 0 }, atmosphere(), 0)).not.toThrow();
    expect(fake.fillRects).toHaveLength(0);
  });
});
