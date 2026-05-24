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

# preview the production build (http://localhost:4173)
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

## V1 build sequence

Twelve steps shipped. See [CHANGELOG.md](CHANGELOG.md) for the detailed breakdown.

## License

Personal use; not licensed for redistribution at this time.
