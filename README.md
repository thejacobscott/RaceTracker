# Tri Tracker

A personal training instrument for a single Ironman 70.3 build. Local-first, single-user, no backend, no sync. Built to be used daily for 10 months.

> The tool should feel like an instrument, not an app. Beautiful enough to enjoy opening. Restrained enough not to demand attention beyond logging.

## What's in it

Nine tabs covering the full training-to-race-day lifecycle:

| # | Tab | What it does |
|---|---|---|
| I | **Dashboard** | Countdown hero, phase strip, readiness score (0–100), swim alert, 14-day discipline totals, 8-week load chart, this-week grid, recent sessions. Target splits are inline-editable. |
| II | **Sessions** | Log a workout (Apple Watch paste-parser pre-fills 7 fields) or browse the full history grouped by month. Filter by discipline. |
| III | **Analytics** | Six magazine-style spreads: projected finish, pace trends per discipline, HR trends, weekly volume vs phase target, ACWR injury-risk ratio, and a PR board across 8 categories. |
| IV | **Gear Locker** | Wear-and-tear tracking — shoes count miles since purchase, bikes count miles since last service, wetsuits count open-water uses. Cost dashboard up top. |
| V | **Milestones** | Vertical journey timeline (10 ordered milestones), 15 collectible badges, 3 streak trackers (weekly training, swim discipline, Saturday long ride). |
| VI | **Race Finder** | Curated catalog of 25 IM 70.3 events with course conditions and tactical strategy notes. Selecting a race writes the name + date + course notes. |
| VII | **Race-Day Pacing** | Full executable plan: swim pace + sighting, T1 checklist, **quartered bike strategy** (the day's #1 risk), T2 checklist, run negative-split plan, course notes. Printable. |
| VIII | **Bike Nutrition** | Per-ride carbs/cal/fluid per hour + gut feel 1–5. Trend chart shows carbs/hr over time colored by gut feel, with the 60–90g goal band shaded. |
| IX | **Settings** | Race + targets + athlete vitals + JSON export/import + reset. |

## Visual direction

Editorial magazine meets precision instrument:
- Cream paper background, dark ink, hairline rules (no boxes everywhere)
- **Newsreader** serif for display, **IBM Plex Sans** for body, **IBM Plex Mono** for caps labels, **Sora** for all numerals
- Golden brown accent (`#a87b3a`), discipline tints for swim/bike/run/brick/strength
- Section numerals (`I.`, `II.`, `III.`) like a magazine table of contents
- Italic kickers above headings; tabular figures everywhere data lives

## Tech stack

- **Vite 6** + **React 18** + **TypeScript 5** (strict)
- **Tailwind 3** with custom design tokens
- **Dexie** (IndexedDB wrapper) with `dexie-react-hooks` for reactive queries
- **Recharts** for all visualizations
- **Lucide** for icons
- **React Router 6** (v7 future flags enabled)
- **vite-plugin-pwa** + Workbox for installable PWA

All fonts self-hosted via `@fontsource`. No CDNs, no analytics, no telemetry.

## Run it

```bash
# install
npm install

# dev (http://localhost:5173)
npm run dev

# production build → dist/
npm run build

# preview the production build (http://localhost:4173) — needed for PWA install
npm run preview
```

### Install as a standalone app

After `npm run build` + `npm run preview`, open `http://localhost:4173` in Chrome or Edge. Click the **install** icon in the address bar (or `⋮ → Install Tri Tracker`). The app installs to your machine and opens in its own window with no browser chrome.

For deployment to a public URL (Netlify / Vercel / Cloudflare Pages), the `dist/` directory is a static SPA — host as-is.

## Architecture

```
src/
├── components/
│   ├── layout/        (AppShell, Nav, SectionLabel, PageStub)
│   ├── dashboard/     (8 components)
│   ├── log/           (LogWorkoutModal, AppleWatchPaste)
│   ├── analytics/     (6 chart components)
│   ├── gear/          (GearCard, GearForm, CostDashboard)
│   ├── milestones/    (JourneyMap, BadgeGrid, StreakDisplay)
│   ├── pacing/        (PacingHeader, SwimLeg, BikeLeg, RunLeg, TransitionPanel, CourseNotes)
│   ├── races/         (RaceCard, RaceDetailModal)
│   └── nutrition/     (BikeNutritionLogModal, NutritionTrend)
├── lib/
│   ├── db.ts                 # Dexie schema + export/import
│   ├── hooks.ts              # Reactive Dexie hooks
│   ├── phase.ts              # Foundation / Build / Peak / Taper
│   ├── readiness.ts          # 0–100 score
│   ├── acwr.ts               # Acute:Chronic Workload Ratio
│   ├── prediction.ts         # Race-time projection
│   ├── prs.ts                # PR detection (8 categories)
│   ├── pacing.ts             # Race-day plan builder
│   ├── gear.ts               # Wear-and-tear math
│   ├── badges.ts             # 15 badge criteria
│   ├── milestones.ts         # 10 milestone auto-detection
│   ├── streaks.ts            # 3 streak calculators
│   ├── nutrition.ts          # Long-ride detection, gut-feel scale
│   ├── races.ts              # 25-event IM 70.3 catalog
│   ├── fmt.ts                # Duration / date / distance / pace formatters
│   └── appleWatchParser.ts   # Apple Workouts share-text parser
├── pages/             # One per nav tab
├── styles/            # tokens.css, fonts.css, globals.css (with print CSS)
└── App.tsx, main.tsx
```

## Data

Everything lives in IndexedDB on your machine. Seven tables:

- `sessions` — the workout log
- `gear` — locker items
- `settings` — singleton (race + targets + course notes + transitions + athlete vitals)
- `milestones` — completion state for the 10 journey nodes
- `badges` — earned-date records
- `prs` — reserved for future use; PR detection currently runs live
- `nutrition` — bike nutrition logs

**Export / Import**: Settings → Data → "Export all data" downloads a versioned JSON. "Import" restores from one. Round-trip is lossless.

**Dev helpers** (exposed on `window` in dev mode): `seedDevData()`, `clearAllData()`, `db`.

## What it deliberately is not

From the original brief:

- No multi-user / accounts / auth
- No cloud sync / backend / API
- No social sharing
- No AI coaching commentary
- No Strava / Garmin / Apple Health integrations (paste-parser only)
- No power-meter / FTP testing protocols
- No HR-zone training prescription

---

# How we got here — the 12-step build, what and why

The V1 build sequence was twelve sequential steps, each verified before moving on. This section is the full story: what landed in each step and why it was the right shape.

## Step 1 — Scaffold + visual system

**What we built.** A fresh Vite + React + TypeScript project. Tailwind 3 wired to custom CSS variables for cream paper, dark ink, hairline rules, and discipline tints. Self-hosted fonts via `@fontsource` — Newsreader (display serif), IBM Plex Sans (body), IBM Plex Mono (small-caps labels). `AppShell` with generous gutters, editorial `Nav` with roman-numeral menu items, `SectionLabel` primitive, and a single `PageStub` component used by every route to display the editorial type system even before features land.

**Why first.** The brief asks for an "editorial magazine meets precision instrument" feel with serif numerals as heroes. That kind of design language has to be settled before features land — retrofit it onto generic components and you get a Tailwind-default skeleton wearing a costume. By building the type ramp, color tokens, and layout primitives first, every component built later just inherits the language. The visual feel was visible on every empty-state route from day one.

**Decisions worth knowing.** Self-hosted fonts (vs Google Fonts CDN) keep the local-first, no-network ethos. Roman numerals in the nav and section labels do the magazine-table-of-contents thing without needing decorative graphics. Hairlines (1px `--rule`) replace card-everywhere layouts.

## Nav rework (between steps 1 and 2)

**What we built.** Merged the originally-planned `Log` and `History` tabs into a single `Sessions` tab. Added a new `Race Finder` tab.

**Why.** Quick feedback after step 1: logging and seeing your past sessions are the same mental task — splitting them was friction the brief had inherited from older tracker conventions. Race Finder filled a gap the original brief left open ("race TBD: Dec 2026 or Mar 2027") — a dedicated tool to *choose* the event made more sense than asking you to type a name into Settings.

## Step 2 — Data layer

**What we built.** Dexie schema with 7 tables (`sessions`, `gear`, `settings`, `milestones`, `badges`, `prs`, `nutrition`). Reactive hooks (`useSessions`, `useGear`, `useSettings`, etc.) via `dexie-react-hooks` so every component re-renders the moment underlying data changes. `seedDevData()` and `clearAllData()` exposed on `window` in dev mode.

**Why this matters.** Local-first means IndexedDB. Dexie wraps IndexedDB's awkward versioned-callback API in something type-safe. The reactive hook layer is what makes the tool feel like an instrument: log a workout in the Sessions modal, and the Dashboard's countdown stays put but the readiness score, discipline row, weekly load chart, and recent-sessions list all update *live* — no manual pub/sub, no refresh button. Without reactive hooks the same data flow would have required hand-rolled coordination across every component.

## Step 3 — Dashboard

**What we built.** Eight stacked magazine sections: countdown hero with race name kicker, phase strip (Foundation/Build/Peak/Taper), readiness score (single 0–100 number plus six sub-component bars: volume, swim, bike, run, bricks, recency), swim alert (only renders if >5 days since last swim), discipline row (14-day totals), 8-week stacked load chart with phase-target reference line, this-week grid (Mon–Sun, today highlighted), and recent-sessions list. Math libs: `phase.ts`, `readiness.ts`, `fmt.ts`.

**Why this shape.** The Dashboard is the daily-use screen — it has to answer "how ready am I, what did I do this week, what's at risk?" at a glance, ideally without scrolling. The readiness formula condenses six dimensions into one honest number: `0.20·volume + 0.20·swim + 0.20·bike + 0.15·run + 0.15·bricks + 0.10·recency`. Swim got 20% (not 15%) because it's the highest-risk limiter for first-time 70.3 athletes — the brief identified it as the weakest discipline and we encoded that bias into the metric. The 8-week load chart with a horizontal phase-target line tells you instantly whether volume is building or stalling without needing to read numbers.

## Polish pass (after step 3)

**What we changed.** Numbers font from IBM Plex Mono to **Sora** (modern geometric sans). Accent color from oxblood `#8b3a2e` to **golden brown `#a87b3a`**. Paces shown beneath each target split (`0:55 → 2:54/100m`, `3:15 → 17.2 mph`, `2:30 → 11:27/mi`). Inline-editable target splits via pencil-toggle on the Dashboard hero. Readiness sub-component bars fill with the new accent (instead of black/ink). Zero-state when no data exists so the readiness bars start empty rather than weirdly maxed.

**Why we paused for this.** First real visual feedback after seeing the Dashboard live. The original direction read as too austere — the numbers (Plex Mono) felt typewriterly, the accent felt aggressive. Sora gives the data a "this is from the coolest startup" energy without losing legibility. Golden brown reads better on cream — warmer, less alarming. Showing paces beneath the splits turned abstract target times into something actionable. Inline editing the targets meant the user could iterate on goals daily without going into Settings (which didn't exist yet — Settings was step 11).

## Step 4 — Log session + Apple Watch parser

**What we built.** A modal opened from the Sessions page with a 5-discipline type selector (swim, bike, run, brick, strength), date/distance/duration row, brick-specific fieldset, swim open-water checkbox, optional watch metrics (avg HR, max HR, calories, elevation), RPE 1–10, notes, and the gear-used chip selector (added later in step 6). The Sessions page itself: filter strip, sessions grouped by month, click any row to edit.

**The Apple Watch paste-parser** at the top of the modal is the biggest UX win: collapse-expand block with a textarea, paste the share-text from the Apple Workouts app, and the parser auto-fills type, duration, distance, avg HR, max HR, calories, elevation, and open-water flag. Tolerant of missing fields, label variations, and unit conversions (mi/km/m/yd).

**Why the parser matters.** Logging is the keystone habit. If logging takes 90 seconds of transcription, you stop doing it after week three. With the parser, logging takes 5 seconds: paste, glance, save. The original brief said "preserve v1 implementation" of the parser but there wasn't one — built from scratch, handling realistic Apple Workouts share shapes (one regex bug took a debug pass: `avg(?:erage)?` doesn't actually match "average" because `avg` isn't a prefix of `average` — fixed to `(?:avg|average)`).

## Step 5 — Analytics

**What we built.** Six magazine-style spreads, separated by hairline rules:

1. **Projected finish** — best paces from the last 4 weeks, applied to the standard 70.3 distances (1900m / 56mi / 13.1mi) plus T1/T2 estimates. Reports a basis tag (`recent_data` / `partial_data` / `targets_only`) so the UI is honest about confidence.
2. **Pace trends** — three stacked panes: swim s/100m, run s/mi, bike mph. Goal-pace dashed reference per pane.
3. **HR trends** — avg HR per session as a connected line, max HR scatter overlay, optional resting-HR reference (read from Settings).
4. **Volume progression** — stacked weekly hours by discipline from plan start to today, with the current-phase weekly-hours target as a dashed reference.
5. **Training Load (ACWR)** — the big one. Acute (7-day) / Chronic (28-day ÷ 4) ratio with the four zones (`detraining < 0.6`, `sweet 0.6–1.3`, `caution 1.3–1.5`, `danger > 1.5`). 90-day ratio line over zone bands shaded behind.
6. **PR board** — 8 categories: longest swim/bike/run/brick, fastest mile, biggest week (hours), longest training-day streak, longest open-water swim.

**Why these six.** Each one earns its space. Pace trends and volume show whether the work is building. HR trends spot cardiac drift early. ACWR is the gold-standard injury-risk metric from sports-science literature (Gabbett 2016) — it's the single chart that tells you "you're ramping too aggressively, back off this week" *before* the injury happens. Race-time projection extrapolates from recent fitness rather than being a static targets-extrapolation, so it improves naturally as the build progresses. PR board provides celebration moments without nagging — earned PRs become permanent in the data structure even if you later delete sessions.

## Step 6 — Gear Locker

**What we built.** Cost dashboard at the top (total spend in golden, by-category breakdown, biggest purchase, average). Filter strip (all/active/retired + per-type). Uniform-height grid of gear cards — each card has icon, name, status pill (`fine` / `warn` / `replace` / `retired`), big usage stat with a wear bar that fills in the status color, days owned, cost. Click to open the edit modal with type-conditional fields. The log modal got a gear-used chip selector here, so wear math actually accumulates from real workouts.

**Why this exists.** Shoes wear out — running on dead shoes is a real injury risk that most athletes ignore until they're sidelined. Bikes need service intervals or they break in inconvenient places. Wetsuits get one-time damage from kelp/rocks. Knowing the wear state proactively (yellow at 80%, red at 100%) means you replace before failure, not after. The cost dashboard is a quiet honesty mirror — a serious 70.3 build is expensive ($3-5K is normal once gear, races, coaching are summed), and seeing the running total grounds the investment in something visible.

## Step 7 — Milestones

**What we built.** Three components on a single page:

- **Journey timeline** — 10 ordered milestones from "Pool test 500m" to "Taper begins". Completed nodes show a golden-brown ✓ square with the auto-detected earned date; upcoming nodes show hollow numbered squares connected by a vertical spine.
- **Badge grid** — 15 collectible badges (First Lap, Pool Lung, Iron Lungs, Salt & Sky, Saddle Time, Long Hauler, Brick Layer, Brick Mason, Half Done, Engine Built, Disciplined, Iron Habit, Ready to Race, Brick of Bricks, On Standard). Earned ones get a golden border and the "earned lede" (`first swim logged`); locked ones show the criteria hint.
- **Streak display** — Weekly training (≥3 sessions/week), Swim discipline (≥2 swims/week — the critical one), Saturday long ride. Current and best-ever, with current rendering in golden brown when it equals best.

Earned badges and completed milestones auto-write to Dexie with the earned date, so they persist historically even if the underlying data later shifts.

**Why gamification, restrained.** A 10-month build has a long, mostly-flat reward arc — most days you don't see progress. The journey breaks it into 10 visible landmarks ahead of you. Badges add discrete collectible moments without nagging. The swim-discipline streak in particular defends against the most common amateur-70.3 failure mode: skipping pool sessions because they're inconvenient. Once you have a 12-week streak, breaking it stings — which is the point.

## Step 8 — Race-Day Pacing

**What we built.** A full executable race-day plan. Header with target finish + leg breakdown + "Print plan" button. Swim leg (total time, per-100m pace, sighting reminder, 4 cues). T1 panel (target time, 6-step checklist). Bike leg with **four quarter cards** — the day's highest-value tactical content. T2 panel. Run leg with negative-split markers (3 zones: conservative open, settle to goal, open if anything left) and a graduated-intensity visual strip. Course notes textarea (saved on blur, prints with the plan). Print CSS that strips nav/footer/chrome.

**Why the quartered bike is the centerpiece.** 70.3 races are won or lost on the bike. The most common amateur failure: going too hard on the first 30 miles, then walking the run. The four-quarter framework — `Q1 don't be a hero`, `Q2 find your rhythm`, `Q3 hold the line` (this is where races break), `Q4 save the legs` — encodes the single most useful piece of tactical race-day advice in the whole app. Each quarter card has the mile range, an effort label in accent, a serif headline, and a tactical paragraph in italic body text.

**Why print.** Race-day phones go in transition bags. Physical paper in your jersey pocket is what you actually read at mile 30 when you've forgotten the plan you made in February. The `@media print` CSS strips chrome and softens hairlines so a B&W printer doesn't waste ink.

## Step 9 — Race Finder

**What we built.** A curated catalog of 25 IM 70.3 events across 6 regions in `races.ts`. Each event has: name, location, region, typical month, swim type, water temperature range, bike elevation gain, terrain, weather window, difficulty 1–5, and the value-add — a 1–2 sentence **course-specific strategy** note. Page has a triple filter strip (region · terrain · month) and a uniform card grid. Click any card to see the full detail modal with a golden-bordered "course strategy" callout and a **Select this race** action that writes raceName, selectedRaceId, defaults raceDate if blank, and seeds courseNotes from the strategy if empty.

**Why the strategy note is the unlock.** Choosing a race is choosing what kind of day you want. Lanzarote (mountainous, windy) is a wildly different race than Augusta (downstream swim, flat). Generic stats like "3,200 ft of climb" don't tell you *what to do*. A line like `Snow Canyon climb at mile 40 is the day-maker — soft-pedal everything before it, then save legs for a hot run` is what an experienced coach would tell you. Wiring that into `courseNotes` means the tactical knowledge propagates to the Pacing planner automatically — you don't re-research it.

## Step 10 — Bike Nutrition

**What we built.** Per-ride fueling logs attached to bike or brick sessions ≥40 miles. Form: ride selector (long rides only), carbs/cal/fluid per hour row, electrolytes, items consumed, **5-button gut-feel row** (1=sick, 2=rough, 3=ok, 4=good, 5=dialed) with color coding (warm red → cool green spectrum), notes. The trend chart: scatter of carbs/hr over date, **dots colored by gut feel**, with the 60–90 g/hr goal band shaded behind in accent-soft golden. A "rides awaiting nutrition logs" prompt list flags unlogged long rides at the top of the page.

**Why this gets its own tab.** Bonking on the run because you under-fueled the bike is the #1 amateur 70.3 failure mode. The fix is dialing in 60–90 g carbs/hour with a 5/5 gut by Peak phase — but that takes months of trial-and-error. The gut-feel coloring on the chart is the key insight: a high-carb session that left you nauseous (red dot) is bad data; a moderate-carb session with a great gut (green dot) is the gold standard for your gut. The visual pattern across many rides teaches you what works for *your* gut, which you then replicate exactly on race day.

## Step 11 — Settings + JSON export/import

**What we built.** A full settings page with four hairline-ruled sections: **Race** (name, date, plan start, plan length, picked-from-Race-Finder indicator), **Targets** (finish + 3 splits + T1 + T2 minutes), **Athlete** (name, weight, resting HR), **Data** (export, import, reset). Save-on-blur per field. Empty-state setup form for first-time users. Export downloads a versioned JSON of all 7 tables (`{ version: 1, exportedAt, sessions: [...], gear: [...], settings: {...}, ... }`). Import accepts file picker or paste, validates the version + shape, then transactionally replaces every table. Reset uses double `confirm()` before wiping.

**Why this came late, not early.** Settings as a destination matters less than the inline editing pattern we'd already built (target splits editable from Dashboard via pencil toggle). Save-on-blur per field rather than a single "Save changes" button because everything in the app reacts live to settings — any intermediate-unsaved state would be misleading. Export/import is the safety net: a 10-month dataset is precious, and one accidental browser clear or drive failure shouldn't lose it. The reset uses two confirms not one because losing data is bad but recoverable (from export), and we want a touch of friction without being precious.

## Step 12 — Polish + PWA

**What we built.** Fixed the bike-mph pace chart's repeated integer ticks (`17 · 17 · 16` → `17 · 16 · 15`) by setting `allowDecimals={false}` + an explicit domain. Installed `vite-plugin-pwa` with Workbox. Created three editorial SVG icons (any + maskable + apple-touch). Updated `index.html` with the new theme color and icon links. Configured Vite with a manifest (name, short_name, description, golden theme color, cream background, display standalone, portrait orientation, 3 icons). Service worker precaches the app shell + 147 entries including all fonts.

**Why the PWA finale.** Installing as a standalone app makes the tool feel like an instrument, not a webpage. After install: it's in your Start Menu / dock, opens in its own window without browser chrome, gets its own desktop space if you want, and works offline after the first load. The service worker pre-caches the fonts (otherwise cold-start in airplane mode or a gym basement would show fallback typefaces, killing the editorial feel). The maskable variant ensures Android's adaptive icon shapes don't crop the design. Tauri native wrap is deferred to v2 — PWA is enough for V1 and ships in one step instead of three.

---

## License

Personal use; not licensed for redistribution at this time.
