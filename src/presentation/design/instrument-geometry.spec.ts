import { describe, it, expect } from 'vitest';
import {
  dayProgress,
  gaugeAngle,
  gaugeTicks,
  odometerCells,
  sunArcPoint,
  sunElevationDeg,
} from './instrument-geometry';

describe('sunElevationDeg', () => {
  const base = { sunriseUnix: 1000, sunsetUnix: 2000, observedAtUnix: 1500, isNight: false };

  it('should peak at midday and sit at the horizon at both ends', () => {
    expect(sunElevationDeg(base)).toBe(90);
    expect(sunElevationDeg({ ...base, observedAtUnix: 1000 })).toBe(0);
    expect(sunElevationDeg({ ...base, observedAtUnix: 2000 })).toBe(0);
  });

  it('should be zero at night and safe when sunrise equals sunset', () => {
    expect(sunElevationDeg({ ...base, isNight: true })).toBe(0);
    expect(
      sunElevationDeg({
        sunriseUnix: 1000,
        sunsetUnix: 1000,
        observedAtUnix: 1000,
        isNight: false,
      }),
    ).toBe(0);
  });
});

describe('dayProgress', () => {
  const base = { sunriseUnix: 1000, sunsetUnix: 2000, observedAtUnix: 1500, isNight: false };

  it('should report the middle of the day as one half', () => {
    expect(dayProgress(base)).toBe(0.5);
  });

  it('should clamp outside the daylight window', () => {
    expect(dayProgress({ ...base, observedAtUnix: 0 })).toBe(0);
    expect(dayProgress({ ...base, observedAtUnix: 5000 })).toBe(1);
  });
});

describe('sunArcPoint', () => {
  it('should place the sun at the apex when it is straight overhead', () => {
    expect(sunArcPoint(0.5, 90).y).toBeCloseTo(1, 5);
  });

  it('should sit on the baseline at the horizon', () => {
    expect(sunArcPoint(0, 0)).toEqual({ x: 0, y: 0 });
    expect(sunArcPoint(1, 0)).toEqual({ x: 1, y: 0 });
  });

  it('should clamp out-of-range input', () => {
    expect(sunArcPoint(-2, -10)).toEqual({ x: 0, y: 0 });
    expect(sunArcPoint(3, 200).x).toBe(1);
  });
});

describe('gaugeAngle', () => {
  it('should open the dial from -120 to +120 degrees', () => {
    expect(gaugeAngle(0, 0, 100)).toBe(-120);
    expect(gaugeAngle(100, 0, 100)).toBe(120);
    expect(gaugeAngle(50, 0, 100)).toBe(0);
  });

  it('should clamp values outside the scale', () => {
    expect(gaugeAngle(-20, 0, 100)).toBe(-120);
    expect(gaugeAngle(300, 0, 100)).toBe(120);
  });

  it('should survive a degenerate scale', () => {
    expect(gaugeAngle(5, 10, 10)).toBe(-120);
  });

  it('should map a realistic pressure band', () => {
    expect(gaugeAngle(1013, 970, 1045)).toBeGreaterThan(-120);
    expect(gaugeAngle(1013, 970, 1045)).toBeLessThan(120);
  });
});

describe('odometerCells', () => {
  it('should expose each digit position so it can roll', () => {
    expect(odometerCells('26')).toEqual([
      { char: '2', index: 2 },
      { char: '6', index: 6 },
    ]);
  });

  it('should leave signs and separators static', () => {
    expect(odometerCells('-3')).toEqual([
      { char: '-', index: null },
      { char: '3', index: 3 },
    ]);
  });

  it('should handle a decimal reading', () => {
    const cells = odometerCells('12.4');

    expect(cells).toHaveLength(4);
    expect(cells[2]).toEqual({ char: '.', index: null });
    expect(cells[3].index).toBe(4);
  });
});

describe('gaugeTicks', () => {
  it('should spread the ticks across the whole sweep', () => {
    const ticks = gaugeTicks(5);

    expect(ticks).toHaveLength(5);
    expect(ticks[0].x1).toBeLessThan(100);
    expect(ticks[4].x1).toBeGreaterThan(100);
  });

  it('should stand the middle tick straight up', () => {
    const ticks = gaugeTicks(3);

    expect(ticks[1].x1).toBeCloseTo(100, 6);
    expect(ticks[1].x2).toBeCloseTo(100, 6);
    expect(ticks[1].y2).toBeLessThan(ticks[1].y1);
  });

  it('should refuse a degenerate tick count', () => {
    expect(gaugeTicks(1)).toHaveLength(2);
  });
});
