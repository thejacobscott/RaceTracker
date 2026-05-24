# Changelog

## v1.0.0 — Initial release

The full 12-step V1 build, shipped end-to-end. ~7,500 lines across 14 lib modules, ~40 components, 9 pages.

### Step 1 — Scaffold + visual system
Vite + React + TS, Tailwind with design tokens, self-hosted fonts (Newsreader, IBM Plex Sans, IBM Plex Mono), `AppShell`, editorial `Nav`, `SectionLabel`, page stubs, router.

### Step 2 — Data layer
Dexie schema (7 tables: sessions, gear, settings, milestones, badges, prs, nutrition). Reactive hooks via `dexie-react-hooks` for every table. `seedDevData()` + `clearAllData()` dev helpers.

### Step 3 — Dashboard
Eight stacked sections: countdown hero, phase strip, readiness score (0–100 with 6 sub-component bars), swim alert (>5 days), 14-day discipline row, 8-week load chart, this-week grid, recent sessions list. `phase.ts` + `readiness.ts` + `fmt.ts` math libs.

### Polish pass (after step 3)
Numbers → Sora (modern sans). Accent oxblood → golden brown `#a87b3a`. Paces shown beneath each split. Inline-editable target finishes via pencil toggle. Readiness sub-component bars fill with accent. Zero-state for first-run.

### Step 4 — Log session + Apple Watch parser
Modal with 5-discipline type cards, date/distance/duration, brick legs fieldset, open-water flag, optional watch metrics, RPE 1–10, gear-used chip selector, notes. **Apple Watch paste-parser** auto-fills 7 fields. Sessions page merged with History (filterable, month-grouped).

### Step 5 — Analytics
Six magazine spreads: projected finish (`prediction.ts`), pace trends (3 panes per discipline), HR trends, volume progression vs phase target, **training load ACWR** (acute/chronic ratio with zone bands), PR board (8 categories via `prs.ts`).

### Step 6 — Gear Locker
Cost dashboard, gear cards with wear-and-tear status (`fine` / `warn` / `replace` / `retired`), wear math (`gear.ts`): shoes count run miles, bike counts miles since service, wetsuit counts open-water uses. Gear-used multi-select extended into the log modal.

### Step 7 — Milestones
`badges.ts` (15 definitions with criteria), `milestones.ts` (10 ordered, auto-detected), `streaks.ts` (weekly training / swim discipline / Saturday long ride, current + best ever). Journey timeline component, badge grid, streak display. Earned state auto-persisted to Dexie.

### Step 8 — Race-Day Pacing
`pacing.ts` plan builder. Full page: race-day summary, swim leg + sighting note, T1 panel, **bike leg with quartered pacing strategy** (the centerpiece), T2 panel, run leg with negative-split markers + 3 zones, course notes textarea. Print CSS for race-day reference.

### Step 9 — Race Finder
`races.ts` — 25 curated IM 70.3 events across 6 regions with conditions + course-specific strategy. Triple filter (region/terrain/month). Race detail modal with "select this race" action that writes raceName + selectedRaceId + courseNotes.

### Step 10 — Bike Nutrition
`nutrition.ts` — long-ride detection (≥40mi), gut-feel 1–5 color scale. Modal with ride selector, per-hour fueling row, electrolytes, items consumed, gut-feel buttons. **Carbs/hr trend chart**: scatter colored by gut feel with 60–90g goal band shaded.

### Step 11 — Settings + JSON export/import
Full settings page (Race / Targets / Athlete / Data). Save-on-blur per field. **Export all data → JSON download**. **Import via file picker or paste**. **Reset** with double confirmation. Initial-setup empty state.

### Step 12 — Polish + PWA
Bike-mph chart axis fix (no repeated integer ticks). **vite-plugin-pwa** + Workbox. Editorial SVG icons (any + maskable + apple-touch). Manifest with golden-brown theme, standalone display. Service worker precaches 147 entries including fonts. Production build emits `dist/sw.js` + `manifest.webmanifest`.
