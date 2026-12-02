# Atmosphere identity — clima portfolio piece

Objective: replace the tutorial-grade glass-card look with a computed atmospheric surface driven by real API data, then layer an AI assistant on top.
Branch: `feat/atmosphere` (from `origin`, the repo default) · Delivery: work-unit commits, no push/PR until asked · Runner: `npm test` (vitest, 145 baseline tests green).

## Specs

**S1 — Sky is computed, not class-mapped.** Atmosphere parameters (zenith/horizon color, cloud density, precipitation intensity, star opacity, wind shear) are derived by a pure function from `{ conditionCode, cloudCoverPct, rainMm1h, windSpeed, sunElevationDeg }`. The per-condition CSS gradient classes in `src/styles.css` (`bg-clear-day`, `bg-night`, …) are removed.

**S2 — No fabricated metrics.** Every metric on screen reads a real payload field (`visibility`, `main.pressure`, `clouds.all`, `rain.1h`/`snow.1h`). When a field is absent, the UI states it is unavailable instead of rendering `—` or an invented range such as `0-25%`. `weather.mapper.ts` no longer hardcodes `precipitation: 0`.

**S3 — Default visit is complete.** The geolocation path loads current weather **and** the 5-day forecast, the same content a text search produces. Today it loads the card and leaves the forecast empty.

**S4 — Deliberate typography.** Display and numerals in Archivo (variable, expanded width, tabular figures); supporting text in Newsreader. The hero number never falls back to the system font stack. Fonts load with `display=swap` and preconnect.

**S5 — No card kit.** No `bg-white/10 backdrop-blur` containers, no repeated `rounded-xl` tiles, no uniform soft shadow. Metrics live in one hairline-ruled band; the page has exactly one hero (the temperature). Content is left-aligned.

**S6 — Accent is derived.** The accent color comes from the temperature (cold→warm ramp) and is used only for the current-position marker and the forecast probability bar. No hardcoded brand accent color.

**S7 — Motion answers an action.** On new data the sky morphs (rAF easing) and the temperature rolls to the new value. No fade-up on every section. `prefers-reduced-motion: reduce` renders the final state instantly; the branch is covered by a test.

**S8 — Test-first.** Each pure function added by this work has a unit test observed RED before implementation; the rebuilt components have component tests asserting real values and the unavailable state.

**S9 — Copy.** English, sentence case, no all-caps labels. An empty state invites a search instead of showing nothing.

**S10 — Responsive and accessible.** 360 px wide with no horizontal overflow; desktop capped near 1200 px. Visible keyboard focus on every interactive element; contrast meets WCAG AA on both the sky zone and the ink band.

Deferred (phase 2, not started): natural-language weather answers ("Will I need an umbrella in Palermo tomorrow?") over the existing domain data. Open decision: bring-your-own-key in `localStorage` (stays static) vs. a minimal edge function (breaks the no-backend rule in `AGENTS.md`).

## Tasks

| ID | Specs | Route | Status | Commit |
|----|-------|-------|--------|--------|
| T1 | S2, S8 | inline | pending | — |
| T2 | S3, S8 | inline | pending | — |
| T3 | S1, S6, S8 | inline | pending | — |
| T4 | S1, S7, S8 | inline | pending | — |
| T5 | S4, S5, S9, S10 | inline | pending | — |
| T6 | S5, S6, S10 | inline | pending | — |
| T7 | S7, S8, S10 | inline | pending | — |

## Log

**L1 (user, verbatim):** "Quiero que de esta pagina se mejore algo, a ver, esta bien pero me gustaria que se viera... algo no tan generico, si es para mostrar las habilidades que tengo sobre IA y front+api, y esto esta medio medio. Es lo que digo a decir verdad"

**L2 (user, verbatim):** "Las dos cosas, en dos fases" — answering the differentiator question: visual identity + real data first as a closed phase, AI layer on top afterwards.

### Plan

Design tokens: ink `#0C1116`, paper `#EDF1F4`, hairline `currentColor/12%`, temperature ramp `#6FA8FF → #FF7A3D`. Radius 0. Two type families: Archivo (display/numerals) + Newsreader (prose/labels).

Layout: full-bleed sky canvas as the only decoration, temperature as a huge left-aligned hero, one ink band at the bottom with hairline-separated metrics, forecast as a 5-column strip with probability bars. ASCII:

```
place · country                    [ city field ]
┌────────────────────────────────┐
│      computed sky surface      │
│  27°                           │
│  Overcast · feels like 29°     │
├────────────────────────────────┤
│ Humidity 62%   Wind 14 m/s NE  │
│ Clouds 88%     Visibility 10km │
│ Pressure 1013  Rain 0.4 mm     │
├────────────────────────────────┤
│ Mon ▁ Tue ▅ Wed ▇ Thu ▂ Fri ▁  │
└────────────────────────────────┘
```

Rejected defaults: cream+serif+clay, near-black+acid accent, broadsheet columns, SaaS card kit, all-caps eyebrows, mono micro-labels, `→` in buttons. The single bold moment is the live sky; everything around it stays quiet.

### Findings outside scope (need a decision, not a rewrite)

- `src/environments/environment.ts` and `environment.prod.ts` commit a live OpenWeatherMap API key in a public GitHub repo (`White-Knight17/clima`). Rotate the key and move it to a build-time env var before treating this repo as a portfolio artifact.
- `npm install` reports 4 critical / 10 high advisories (transitive toolchain). Independent of this redesign.
