/**
 * The small amount of geometry the instrument panel needs. Everything here is a
 * pure function so the dials and the arc can be asserted without a browser.
 */

/**
 * Approximate solar elevation in degrees, 0 at the horizon and 90 at zenith.
 * Good enough to place a sun on an arc without an ephemeris dependency.
 */
export function sunElevationDeg(input: {
  sunriseUnix: number;
  sunsetUnix: number;
  observedAtUnix: number;
  isNight: boolean;
}): number {
  if (input.isNight) return 0;

  const daylight = input.sunsetUnix - input.sunriseUnix;
  if (daylight <= 0) return 0;

  const progress = Math.min(Math.max((input.observedAtUnix - input.sunriseUnix) / daylight, 0), 1);

  return Math.max(0, Math.round(Math.sin(Math.PI * progress) * 90));
}

/** Where the day currently sits between sunrise and sunset, 0..1. */
export function dayProgress(input: {
  sunriseUnix: number;
  sunsetUnix: number;
  observedAtUnix: number;
  isNight: boolean;
}): number {
  if (input.isNight) return 0;

  const daylight = input.sunsetUnix - input.sunriseUnix;
  if (daylight <= 0) return 0;

  return Math.min(Math.max((input.observedAtUnix - input.sunriseUnix) / daylight, 0), 1);
}

export interface ArcPoint {
  /** 0..1 across the arc, left to right. */
  x: number;
  /** Height on the arc, 0 at the baseline and 1 at the apex. */
  y: number;
}

/**
 * Position of the sun marker on its arc: horizontal travel from the day
 * progress, height from the actual solar elevation.
 */
export function sunArcPoint(progress: number, elevationDeg: number): ArcPoint {
  const x = Math.min(Math.max(progress, 0), 1);
  const height = Math.sin((Math.min(Math.max(elevationDeg, 0), 90) * Math.PI) / 180);

  return { x, y: Math.max(height, 0) };
}

/**
 * Needle angle for a dial, in degrees. Dials open from -120° to +120° so the
 * sweep reads like a physical gauge rather than a full circle.
 */
export function gaugeAngle(value: number, min: number, max: number): number {
  if (max <= min) return -120;

  const ratio = Math.min(Math.max((value - min) / (max - min), 0), 1);
  return -120 + ratio * 240;
}

export interface OdometerCell {
  char: string;
  /** Digit position 0-9, or null for a sign or a separator that does not spin. */
  index: number | null;
}

/** Splits a rendered number into odometer cells so each digit can roll. */
export function odometerCells(text: string): OdometerCell[] {
  return Array.from(text).map((char) => ({
    char,
    index: /[0-9]/.test(char) ? Number(char) : null,
  }));
}

export interface GaugeTick {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/**
 * Tick marks along the dial sweep, drawn as short radial lines. The dial is
 * centred on (100, 100) so the SVG viewBox and the type share one coordinate
 * space.
 */
export function gaugeTicks(count = 5, outer = 82, inner = 70): GaugeTick[] {
  const safeCount = Math.max(2, count);

  return Array.from({ length: safeCount }, (_, index) => {
    const angle = gaugeAngle(index, 0, safeCount - 1) * (Math.PI / 180);
    return {
      x1: 100 + Math.sin(angle) * inner,
      y1: 100 - Math.cos(angle) * inner,
      x2: 100 + Math.sin(angle) * outer,
      y2: 100 - Math.cos(angle) * outer,
    };
  });
}
