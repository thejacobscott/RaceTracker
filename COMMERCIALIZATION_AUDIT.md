# Commercialization Audit — Brief for Claude

> **How to use this**: Open a fresh conversation in Claude.ai (web or desktop) — **not Claude Code**. Share the GitHub URL `https://github.com/thejacobscott/RaceTracker` and paste this entire file as your first message. Claude will give you an independent commercial assessment without bias from the build conversation.

---

## What this product is

**Tri Tracker** is a personal, local-first Progressive Web App for triathletes building toward an Ironman 70.3. The owner built it from a detailed brief, end-to-end as a v1 over a single intensive build cycle. It's currently configured for a single user (the builder) with no auth, no backend, no sync — all data lives in IndexedDB on one device.

The codebase is around 7,500 lines: TypeScript + React + Vite + Tailwind + Dexie (IndexedDB) + Recharts.

### Feature surface (9 pages)

1. **Dashboard** — 8 stacked sections: countdown hero, phase strip (Foundation/Build/Peak/Taper), readiness score 0–100, swim alert, discipline totals, weekly load chart, this-week grid, recent sessions.
2. **Sessions** — workout log with Apple Watch share-text paste parser (auto-fills 7 fields from a copy/paste).
3. **Analytics** — 6 magazine-style spreads: race-time projection, pace trends per discipline, HR trends, volume progression vs phase target, ACWR (acute:chronic workload ratio — the gold-standard injury-risk metric), and 8-category PR board.
4. **Gear Locker** — wear-and-tear tracking (shoes count miles, bikes count miles since service, wetsuits count open-water uses) + cost dashboard.
5. **Milestones** — 10-node journey timeline, 15 badges, 3 streak trackers.
6. **Race Finder** — 25 curated IM 70.3 events worldwide with course-specific tactical strategy notes. Picking a race writes to Settings.
7. **Race-Day Pacing** — full executable race-day plan with the **quartered bike pacing strategy** (the day's highest-risk decision), printable for race day.
8. **Bike Nutrition** — per-ride fueling log with a gut-feel-colored trend chart against the 60–90 g/hr carb goal band.
9. **Settings** — full config + JSON export/import + reset.

### Visual direction

Editorial magazine meets precision instrument. Cream paper, dark ink, hairline rules, serif numerals (Newsreader), tech sans for data (Sora), section numerals (`I.`, `II.`), italic kickers above headings, golden brown single accent (`#a87b3a`). No drop shadows, no rounded-everywhere cards, no neon, no AI-coaching pep talk. Tabular figures everywhere data lives.

This is **deliberately different** from competitor products (TrainingPeaks, TriDot, Final Surge, Stryd, MyFitnessPal-style) which all lean dashboard-y and metric-overwhelmed.

### Deliberate non-goals (from the original brief)

- No multi-user / accounts / auth
- No cloud sync / backend / API
- No social sharing
- No AI coaching commentary
- No Strava / Garmin / Apple Health integrations (paste-parser only)
- No power-meter / FTP testing protocols
- No HR-zone training prescription

---

## What I want from this audit

A grounded, honest commercial assessment. The owner is a first-year IB analyst — strong on numbers, mid on shipping software, time-constrained. He's investing 10 months of personal use in this tool and is curious whether it has a real commercial shape.

Please address all of the following. Be specific, opinionated, and willing to say "no, this isn't a business."

### 1. Market assessment

- Who would pay for this and why?
- **Sizing**: how many triathletes are there globally and in the US? What share complete an IM 70.3 each year? What's the addressable market for a training tool at $X/mo? Show your numbers.
- **Willingness-to-pay reality check**: TrainingPeaks ($20/mo), TriDot ($15-65/mo), Final Surge ($10/mo), Stryd ($20/mo + hardware). Where does this product realistically slot?
- Who is the *type* of user this resonates with — and what % of the triathlete population are they?

### 2. Competitive position

- Honest competitive landscape — name the top 5 competitors and where this product is genuinely differentiated vs. me-too.
- Which features are table-stakes (must add to compete) vs. genuine moat?
- The editorial design direction — is that a real differentiator or a vanity choice that won't influence purchase decisions?

### 3. Critical gaps for commercialization

Given the deliberate non-goals, what would the owner have to relax or change to ship a product? Specifically:

- **Multi-tenancy / auth**: necessary?
- **Cloud sync**: how critical, and what's the simplest viable architecture (Supabase / Firebase / Convex / self-hosted Postgres)?
- **Integrations**: which platforms are mandatory (Strava, Garmin, Apple Health, Wahoo, Polar, Zwift)? Without these, is this DOA?
- **Mobile native**: PWA on iOS Safari is functional but second-class. Does this need React Native / Capacitor / native iOS + Android?
- **AI features**: the brief explicitly excluded AI coaching commentary. In a 2026 commercial product, is that still a tenable position?

### 4. Pricing & business model options

Lay out three concrete paths with pros, cons, and rough revenue math at typical conversion rates:

- **Freemium SaaS** — what's free, what's paid? What's the conversion rate this would need to work?
- **One-time purchase / lifetime license** — what price? Implication for support burden?
- **Premium-only subscription** — at what price? Initial CAC realities?

Bonus: any unconventional models worth considering (per-race fee, coach-sold B2B2C, hardware bundling)?

### 5. Go-to-market

If you were going to launch this, how?

- Where do triathletes congregate online? (Slowtwitch forum, r/triathlon, Beginner Triathlete, TrainerRoad community, Instagram / TikTok niches, coach networks)
- What does the **wedge** look like — the first 50 paying customers?
- Content/community strategy worth pursuing?
- Influencer / coach affiliate possibilities?

### 6. Defensibility

Once it works, what stops a bigger player (TrainingPeaks, Strava, even Garmin Connect) from copying it?

### 7. Strategic alternatives to "build a SaaS"

Be honest about whether the *highest-value* outcome is:

- Build the SaaS
- Open-source it and build reputation
- Sell to an existing player (TrainingPeaks acquihire?)
- Keep it personal and focus on the day job
- License the design system / editorial direction to a different product entirely
- Build a content / Substack around triathlon decisioning, with this as the artifact

### 8. Estimated work to ship a commercial v1

Rough breakdown — weeks of engineering to add:

- Multi-tenant auth + cloud sync
- 3 essential integrations (Strava, Garmin, Apple Health)
- iOS native app or Capacitor wrap
- Payment + subscription billing
- Basic admin dashboard
- Reasonable customer support tooling

What does a realistic v1.0 commercial launch timeline look like, assuming the owner ships this part-time alongside an IB job?

### 9. Specific feature critique

Look at the code on GitHub. For each of the 9 tabs, what feels:

- **Genuinely strong** (lean into it)
- **Mid** (could go either way)
- **Weak** (cut, redesign, or de-prioritize)

Be willing to call out specific things that read as "personal tool" rather than "commercial product."

### 10. Final recommendation

A one-paragraph honest recommendation: should the owner pursue commercialization, and if so, what's the *single highest-leverage action* to take in the next 30 days?

---

## Output shape

Please structure your response as a single comprehensive document, in order of the questions above. Use clear hierarchy. Don't be afraid to say "I don't know" or "this needs primary research." Where you make a claim about market size, conversion rate, or competitor pricing, indicate confidence.

Be **honest, not flattering**. The owner can take a "this isn't a business" answer — they would much rather hear that now than after a year of building.
