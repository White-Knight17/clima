import { Atmosphere } from './atmosphere.model';

export interface SkySize {
  width: number;
  height: number;
}

const STAR_COUNT = 110;
const MAX_DROPS = 160;
const MAX_FLAKES = 110;

/** Deterministic pseudo-random value in [0, 1) from an integer seed. */
function noise(seed: number): number {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
}

function drawStars(ctx: CanvasRenderingContext2D, size: SkySize, atmosphere: Atmosphere): void {
  if (atmosphere.starOpacity <= 0) return;

  ctx.fillStyle = '#ffffff';

  for (let index = 0; index < STAR_COUNT; index++) {
    const x = noise(index + 1) * size.width;
    const y = noise(index + 211) * size.height * 0.72;
    const radius = 0.5 + noise(index + 431) * 0.9;

    ctx.globalAlpha = atmosphere.starOpacity * (0.25 + noise(index + 97) * 0.75);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
}

function drawRain(
  ctx: CanvasRenderingContext2D,
  size: SkySize,
  atmosphere: Atmosphere,
  timeSeconds: number,
): void {
  const count = Math.round(atmosphere.precipitation * MAX_DROPS);
  const speed = 420 + atmosphere.precipitation * 520;
  const lean = 3 + atmosphere.windShear * 10;

  ctx.strokeStyle = 'rgba(214, 232, 245, 0.55)';
  ctx.lineWidth = 1;

  for (let index = 0; index < count; index++) {
    const x = noise(index + 13) * size.width;
    const y = (noise(index + 29) * size.height + timeSeconds * speed) % size.height;
    const length = 8 + noise(index + 71) * 12;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + lean, y + length);
    ctx.stroke();
  }
}

function drawSnow(
  ctx: CanvasRenderingContext2D,
  size: SkySize,
  atmosphere: Atmosphere,
  timeSeconds: number,
): void {
  const count = Math.round(atmosphere.precipitation * MAX_FLAKES);
  const speed = 40 + atmosphere.precipitation * 70;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';

  for (let index = 0; index < count; index++) {
    const baseX = noise(index + 17) * size.width;
    const sway = Math.sin(timeSeconds + index) * 12;
    const x = (baseX + sway + size.width) % size.width;
    const y = (noise(index + 37) * size.height + timeSeconds * speed) % size.height;
    const radius = 1 + noise(index + 89) * 1.6;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Cloud cover as an even veil of light rather than drawn blobs: an overcast sky
 * is flat and milky, a clear one keeps its saturation. Blurred circles were
 * tried first and read as bokeh — a photographer's artefact, not weather.
 */
function drawOvercastVeil(
  ctx: CanvasRenderingContext2D,
  size: SkySize,
  atmosphere: Atmosphere,
): void {
  if (atmosphere.cloudDensity <= 0.02) return;

  const density = atmosphere.cloudDensity;
  const veil = ctx.createLinearGradient(0, 0, 0, size.height);
  veil.addColorStop(0, `rgba(206, 218, 227, ${(0.04 + density * 0.16).toFixed(3)})`);
  veil.addColorStop(1, `rgba(226, 233, 239, ${(0.08 + density * 0.3).toFixed(3)})`);

  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, size.width, size.height);
}

/**
 * Paints one frame of the sky.
 *
 * Drawn in layers: vertical gradient, stars, drifting cloud blobs, falling
 * precipitation, and a bottom scrim that keeps the hero text legible over any
 * sky. Pure canvas 2D — no shaders, no images, no external assets.
 */
export function drawSky(
  ctx: CanvasRenderingContext2D,
  size: SkySize,
  atmosphere: Atmosphere,
  timeSeconds: number,
): void {
  if (size.width <= 0 || size.height <= 0) return;

  ctx.clearRect(0, 0, size.width, size.height);

  const sky = ctx.createLinearGradient(0, 0, 0, size.height);
  sky.addColorStop(0, atmosphere.zenith);
  sky.addColorStop(1, atmosphere.horizon);

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, size.width, size.height);

  drawStars(ctx, size, atmosphere);
  drawOvercastVeil(ctx, size, atmosphere);

  if (atmosphere.precipitationKind === 'rain') {
    drawRain(ctx, size, atmosphere, timeSeconds);
  } else if (atmosphere.precipitationKind === 'snow') {
    drawSnow(ctx, size, atmosphere, timeSeconds);
  }

  // Type sits at the top and the bottom of the sky. Each end gets a veil in the
  // direction of the chosen text colour, so the reading stays legible over any
  // sky while the middle of the field keeps its full colour.
  const light = atmosphere.textOnSky === 'ink';
  const rgb = light ? '244, 247, 250' : '5, 8, 15';

  const top = ctx.createLinearGradient(0, 0, 0, size.height * 0.25);
  top.addColorStop(0, `rgba(${rgb}, ${light ? 0.45 : 0.4})`);
  top.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, size.width, size.height * 0.25);

  const bottom = ctx.createLinearGradient(0, size.height * 0.45, 0, size.height);
  bottom.addColorStop(0, `rgba(${rgb}, 0)`);
  bottom.addColorStop(1, `rgba(${rgb}, ${light ? 0.6 : 0.6})`);
  ctx.fillStyle = bottom;
  ctx.fillRect(0, size.height * 0.45, size.width, size.height * 0.55);
}
