# Atmosphere identity — clima portfolio piece

Objective: replace the tutorial-grade glass-card look with a computed atmospheric surface driven by real API data, then layer an AI assistant on top.
Branch: `feat/atmosphere` (from `origin`, the repo default) · Delivery: work-unit commits, no push/PR until asked · Runner: `npm test` (vitest, 145 baseline tests green).

## Specs

**S1 — Sky is computed, not class-mapped.** Atmosphere parameters (zenith/horizon color, cloud veil, precipitation intensity, star opacity, wind shear) are derived by a pure function from `{ conditionCode, cloudCoverPct, rainMm1h, snowMm1h, windSpeed, sunElevation, isNight }`. The per-condition CSS gradient classes in `src/styles.css` (`bg-clear-day`, `bg-night`, …) are removed.

**S2 — No fabricated metrics.** Every metric on screen reads a real payload field (`visibility`, `main.pressure`, `clouds.all`, `rain.1h`/`snow.1h`). When a field is absent, the UI states it is unavailable instead of rendering `—` or an invented range such as `0-25%`. `weather.mapper.ts` no longer hardcodes `precipitation: 0`.

**S3 — Default visit is complete.** The geolocation path loads current weather **and** the 5-day forecast, the same content a text search produces. Today it loads the card and leaves the forecast empty.

**S4 — Deliberate typography.** Display and numerals in Archivo (variable, expanded width, tabular figures); supporting text in Newsreader. The hero number never falls back to the system font stack. Fonts load with `display=swap` and preconnect.

**S5 — No card kit.** No `bg-white/10 backdrop-blur` containers, no repeated `rounded-xl` tiles, no uniform soft shadow. Metrics live in one hairline-ruled band; the page has exactly one hero (the temperature). Content is left-aligned.

**S6 — Accent is derived.** The accent color comes from the temperature (cold→warm ramp) and is used for the forecast probability bar. No hardcoded brand accent color.

**S7 — Motion answers an action.** On new data the sky morphs and the temperature rolls to the new value. No fade-up on every section. `prefers-reduced-motion: reduce` renders the final state instantly; the branch is covered by a test. The morph is time-based, never frame-count-based.

**S8 — Test-first.** Each pure function added by this work has a unit test observed RED before implementation; the rebuilt components have component tests asserting real values and the unavailable state.

**S9 — Copy.** English, sentence case, no all-caps labels. An empty state invites a search instead of showing nothing.

**S10 — Responsive and accessible.** 360 px wide with no horizontal overflow; desktop capped near 1200 px. Visible keyboard focus on every interactive element; the sky paints a veil at both type ends so the reading stays legible on light and dark skies.

Deferred (phase 2, not started): natural-language weather answers ("Will I need an umbrella in Palermo tomorrow?") over the existing domain data. Open decision: bring-your-own-key in `localStorage` (stays static) vs. a minimal edge function (breaks the no-backend rule in `AGENTS.md`).

## Tasks

| ID | Specs | Route | Status | Commit |
|----|-------|-------|--------|--------|
| T1 | S2, S8 | inline | done | `53e581f` |
| T2 | S3, S8 | inline | done | `53e581f` |
| T3 | S1, S6, S8 | inline | done | `5a5af19` |
| T4 | S1, S7, S8 | inline | done | `5a5af19` |
| T5 | S4, S5, S9, S10 | inline | done | `5a5af19` |
| T6 | S5, S6, S10 | inline | done | `5a5af19` |
| T7 | S7, S8, S10 | inline | done | `5a5af19` |

## Log

**L1 (user, verbatim):** "Quiero que de esta pagina se mejore algo, a ver, esta bien pero me gustaria que se viera... algo no tan generico, si es para mostrar las habilidades que tengo sobre IA y front+api, y esto esta medio medio. Es lo que digo a decir verdad"

**L2 (user, verbatim):** "Las dos cosas, en dos fases" — answering the differentiator question: visual identity + real data first as a closed phase, AI layer on top afterwards.

### Plan

Design tokens: ink `#0C1116`, ink-soft `#141C24`, paper `#EDF1F4`, paper-dim `#9FADB9`, hairline `currentColor/12%`, temperature ramp `#7FB4FF → #E2502A`. Radius 0. Two type families: Archivo (display/numerals, `wdth 112`, tabular) + Newsreader (prose, descriptions, labels).

Layout: full-bleed sky surface as the only decoration, temperature as a huge left-aligned hero, one ink band with hairline-separated metrics, forecast as a five-column strip with a labelled probability micro-chart.

Rejected defaults: cream+serif+clay, near-black+acid accent, broadsheet columns, SaaS card kit, all-caps eyebrows, mono micro-labels, `→` in buttons. The single bold moment is the live sky; everything around it stays quiet.

### Decisions taken while building

**L3 — Clouds are a veil, not blobs.** First implementation drew drifting radial-gradient blobs. Screenshots at 1440 px showed a grey bokeh soup that read as a generated gradient, and it destroyed text contrast at 100% cover. Replaced with a flat overcast veil whose opacity scales with real cloud cover: an overcast sky is milky and bright, a clear sky keeps its saturation. Citation: the first desktop capture, `dist` preview at 1440×900.

**L4 — The sky decides the type colour, and the type gets veils.** `textOnSky` is computed from base-palette luminance *plus* the veil the renderer will paint (the earlier formula ignored clouds, so an overcast day got white text on a mid-grey sky — visible in capture 1). Type sits at the top and the bottom of the sky, so each end gets a gradient veil in the direction of the chosen colour; the middle of the field keeps its full colour.

**L5 — The morph is time-based.** The first version lerped a fixed fraction per frame, so the sky settled at different speeds depending on refresh rate, and never reached the target under throttled rendering (the day capture was stuck mid-morph, still showing the neutral night sky and its stars). Now progress is computed from elapsed milliseconds with `easeOutCubic` over 700 ms, and the loop stops once the sky is settled and dry.

**L6 — Five days means five.** OpenWeatherMap returns 40 three-hour slots that can touch six calendar dates. The mapper now returns at most five, which is what the product says on screen; the sixth day wrapped onto a second row in capture 2.

**L7 — Reporting `None` beats inventing a range.** `Precipitation` reads `None` when nothing was reported in the last hour; the previous build printed `{{ precipitation }}%` over a field the mapper had hardcoded to `0`, and printed an invented `0-25%` cloud range derived from the condition code.

**L8 — Verification.** `npm test`: 28 files, 212 tests, all green (baseline was 145). `npm run build`: clean, 106 kB initial transfer. Visual states checked in a headless Chromium against the live API with a city-search trigger injected only into a throwaway copy of `dist/`: overcast day (Buenos Aires), dusk with broken cloud (Cairo), night (Tokyo), coastal overcast (Lima), and the 404 error state; plus 390×844 mobile. No horizontal overflow, the five-day strip stays on one row, and the type flips between ink and paper with the sky.

### Findings outside scope (need a decision, not a rewrite)

- `src/environments/environment.ts` and `environment.prod.ts` commit a live OpenWeatherMap API key in a public GitHub repo (`White-Knight17/clima`). Rotate the key and move it to a build-time env var before treating this repo as a portfolio artifact.
- `npm install` reports 4 critical / 10 high advisories (transitive toolchain). Independent of this redesign.

---

## Revisión 2 — Instrumento de color (supersede S1, S4, S5, S6, S7)

**L9 (user, verbatim):** "A decir verdad, no deja de ser generico,ya me habias usado ese tipo de fuentes. La verdad que me gustaba mas antes. Pense que ibas agregar animaciones ya que tenes skill como animejs, o algun desing"

**L10 (user, verbatim):** "Instrumento de color (recomendado)" — answering the visual-language question.

Accepted diagnosis: the editorial direction was a different generic; the grotesque+italic-serif pairing is a template move; the app lost colour and life; motion was requested from the start and was not delivered.

Specs replacing the earlier ones:

- **S11 — Field, not sky.** The page background is one saturated flat colour derived from the condition (storm indigo, clear amber, rain blue, snow ice, night navy), with a secondary panel tone. No canvas, no gradient mesh, no blur.
- **S12 — Chunky instrument geometry.** 2 px rules in ink, radius 0, one hard offset shadow on the hero block. No soft shadows, no translucent surfaces.
- **S13 — Typography is a system, not a pairing.** One variable family (Anybody) used through its width axis: numeric width follows the temperature, labels stay narrow. No second serif.
- **S14 — Instrument motion (anime.js v5).** Odometer digits on the temperature, spring-driven gauge needles for pressure and humidity, a sun-path marker placed from the real solar elevation, one orchestrated entrance timeline with stagger, and colour/needle/digit transitions on city change.
- **S15 — Reduced motion.** Every animation writes its final value with `utils.set()` and skips; `createScope().revert()` runs on destroy.

Tasks: T8 field palette model · T9 solar arc + gauge + odometer pure models · T10 odometer and gauge components · T11 sun path · T12 page composition · T13 strip and states · T14 anime.js entrance/transition timelines and cleanup.

### Revisión 2 — verification

**L11 — Result.** The editorial direction and the sky canvas were removed (`src/presentation/atmosphere/`, `temperature`, `metric-band` deleted). Built: `design/field-palette.ts` (condition -> field/panel/ink/accent, panel derived by mixing the field toward its ink), `design/instrument-geometry.ts` (sun elevation, day progress, arc point, gauge angle, tick geometry, odometer cells), and three anime.js instruments — odometer (digit columns roll), gauge (240° dial, needle springs), sun path (marker placed from the real elevation, no marker at night). The page composes a staged entrance, a colour wash on city change, and a hover lift on the forecast columns. Every animation writes final values with `utils.set()` under reduced motion and is reverted on destroy.

**L12 — Evidence.** `npm test`: 27 files, 197 tests green. `ng build` clean, 107 kB initial transfer. Captured against the live API in headless Chromium at 1440x900 and 390x844: overcast day (light blue field), night (navy field, cream type, "Sun below the horizon"), mobile single column. Two capture traps worth remembering: headless Chrome does not advance CSS transitions under `--virtual-time-budget` (screenshots showed half-washed fields until `transition: none` was injected into the throwaway preview copy), and a `createTimeline()` built in `afterNextRender` stranded its later targets at opacity 0, so the entrance uses one `animate()` per block with an index delay.

**L13 — Bugs found by looking.** The gauge arc was a 180° semicircle while its ticks spanned the 240° sweep, so the outer ticks sat outside the dial. The odometer clipped at 0.78em and let the next digit bleed in; fixed with a full 1em cell plus `clip-path: inset(0.08em 0)`.
