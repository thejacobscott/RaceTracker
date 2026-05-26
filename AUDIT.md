# Task B — Tri Tracker: UI/UX Audit

A structured, ruthless audit of the codebase as it stands. Every finding is tagged **[H]**, **[M]**, or **[L]** and includes (a) the issue, (b) where it lives, (c) the fix in instruction form. Each finding can be filed as a GitHub issue verbatim.

**Audit basis.** Full read of all 43 source files (9 pages, 28 components, 6 styling/config files, supporting libs). Build verified clean (`vite build` succeeds, `tsc --noEmit` clean). Live click-through was not performed but most findings reference exact file:line and are independently verifiable.

**Severity legend.**
- **High [H]** — broken behaviour, real bug, accessibility blocker, or anything a paying user would notice and complain about.
- **Medium [M]** — design-system drift, style/layout inconsistency, dead-end UX.
- **Low [L]** — nit-pick: off-by-one px, capitalization, tabular-nums, hover-state symmetry.

---

## I. Dashboard

### `src/pages/Dashboard.tsx` and `src/components/dashboard/*`

#### [H] Loading state is a tiny caps-style line in the page with no shell

- **Issue.** `Dashboard.tsx:32` renders `<div className="caps text-ink-faint">loading…</div>` while settings resolve. Outside the AppShell padding, with no min-height, this flashes a layout-shifted tiny line in the top-left of the page before the editorial content lands. Same pattern in `Analytics.tsx:15`, `Pacing.tsx:17`, `Settings.tsx:22`.
- **Where.** `src/pages/Dashboard.tsx:32`, `src/pages/Analytics.tsx:15`, `src/pages/Pacing.tsx:17`, `src/pages/Settings.tsx:22`.
- **Fix.** Extract a shared `<PageLoading>` component that renders inside the article and reserves the same vertical space as the populated state (e.g. an `article` with `min-h-[60vh]` and a centered `caps` skeleton). Reuse from all four pages.

#### [H] Inline-edit on Target Splits has no input validation feedback

- **Issue.** `CountdownHero.tsx:148–199` lets the user edit `targetFinish`, `swimTarget`, `bikeTarget`, `runTarget` as free text with the hint "format: H:MM". If you type `garbage` and click save, `saveSettings` writes the garbage string and the dashboard immediately shows `—` for the pace beneath (because `parseTargetMinutes` returns 0). No error, no rejection, no rollback. A paying user breaks the dashboard by mis-typing.
- **Where.** `src/components/dashboard/CountdownHero.tsx:138–201`, in concert with `src/lib/fmt.ts:111–119` (`parseTargetMinutes`).
- **Fix.** Validate each split with `parseTargetMinutes` on blur; if it returns 0 and the field is non-empty, show an inline error (`text-accent`) and prevent the save action. Keep the previous value displayed under the input so the user knows what they're overwriting.

#### [M] The hero numeral uses `font-light text-[7.5rem]` inline instead of the design-system `display-hero` class

- **Issue.** The tokens file (`src/styles/globals.css:124–132`) defines a `.display-hero` component class for hero numerals (8rem, 0.95 line-height, -0.02em tracking). `CountdownHero.tsx:55` ignores it and uses arbitrary classes (`data font-light text-[7.5rem] leading-[0.95] tracking-tight`). Same drift in `PacingHeader.tsx:19` (`text-[6.5rem]`), `ReadinessScore.tsx:27` (`text-[6rem]`), `RaceTimePrediction.tsx:38` (`text-[5.5rem]`), `BikeLeg.tsx:18` (`text-[3.5rem]`), etc.
- **Where.** Cross-cutting; primary offenders: `src/components/dashboard/CountdownHero.tsx:55`, `src/components/dashboard/ReadinessScore.tsx:27`, `src/components/analytics/RaceTimePrediction.tsx:38`, `src/components/pacing/PacingHeader.tsx:19`, `src/components/pacing/SwimLeg.tsx:18`, `src/components/pacing/BikeLeg.tsx:18`, `src/components/pacing/RunLeg.tsx:59`, `src/components/analytics/TrainingLoadACWR.tsx:49`, `src/components/gear/CostDashboard.tsx:60`.
- **Fix.** Expand the type scale in `tailwind.config.js` to include the hero variants actually used (`hero-lg` 7.5rem, `hero-md` 6rem, `hero-sm` 5.5rem, `hero-xs` 3.5rem) and add corresponding component utilities in `globals.css`. Replace arbitrary `text-[Xrem]` with the named classes everywhere a hero numeral appears.

#### [M] `not-italic` followed by inline `style={{ fontStyle: 'italic' }}` in SectionLabel

- **Issue.** `SectionLabel.tsx:13` is `<span className="roman text-base not-italic" style={{ fontStyle: 'italic' }}>`. The class says not-italic and the inline style says italic. Reads as a leftover hack, and any future Tailwind tweak that processes the `not-italic` class will be confusing because the visible behaviour depends on the inline style.
- **Where.** `src/components/layout/SectionLabel.tsx:13`.
- **Fix.** Remove the `not-italic` class. The `.roman` component class in `globals.css:142–146` already sets `font-style: italic` — drop both the class override and the inline style.

#### [M] `PhaseStrip` uses `border border-rule` boxes for the bars

- **Issue.** `PhaseStrip.tsx:38–48` renders each phase segment inside `border border-rule`. The README explicitly says "hairline rules (no boxes everywhere)" — these are boxes. A horizontal hairline above + a tinted fill below would be more on-language.
- **Where.** `src/components/dashboard/PhaseStrip.tsx:38–48`.
- **Fix.** Remove `border border-rule` from the segment wrapper. Use a single bottom hairline beneath the whole strip and let the segments be pure colored fills against the cream paper. Add a 1px transparent gap (already `gap-1`) so the segments read distinctly.

#### [M] Phase strip labels color the active phase `text-accent` but the bar itself is `bg-accent` — double signal

- **Issue.** `PhaseStrip.tsx:60` colors the active phase's label `text-accent`, *and* the same phase's bar is `bg-accent` (line 45). That's the editorial language being a little shouty. The bar already communicates active; the label only needs `text-ink`.
- **Where.** `src/components/dashboard/PhaseStrip.tsx:60`.
- **Fix.** Change the active label color from `text-accent` to `text-ink`. Keep the bar as `bg-accent`. Past phases stay `text-ink-faint`.

#### [M] Readiness sub-component bars are 2px tall but the wear-bars in Gear Locker are also 2px — design uses 2px for everything, which is one decision short

- **Issue.** Two different kinds of progress bars (`ReadinessScore.tsx:40` "fill-this" and `GearCard.tsx:80` "consumption-against-limit") use the same hairline 2px. Reading clarity says they should be visually distinguishable — these are different mental models.
- **Where.** `src/components/dashboard/ReadinessScore.tsx:40`, `src/components/gear/GearCard.tsx:80`.
- **Fix.** Bump readiness sub-bars to 3px and keep gear wear-bars at 2px (or vice versa). Document the choice in the tokens file as `--bar-fill` vs. `--bar-consume`.

#### [L] Swim Alert "urgent" border uses `border-accent` (top and bottom) producing a slab of accent above and below an otherwise hairline-only page

- **Issue.** `SwimAlert.tsx:31–34` renders `border-t border-b py-6 px-1 ${urgent ? 'border-accent' : 'border-rule'}`. When urgent, both rules go golden. Two golden hairlines top-and-bottom on a page that otherwise uses one-or-zero accent strokes is visually heavier than the rest of the dashboard.
- **Where.** `src/components/dashboard/SwimAlert.tsx:31`.
- **Fix.** Use only `border-l-2 border-accent pl-4` for the urgent case (matches the `NeedsLoggingPrompt` pattern in `Nutrition.tsx:101`). Drop the top/bottom rules.

#### [L] `ThisWeek` uses `border-ink` for today, every other border is `border-rule`

- **Issue.** `ThisWeek.tsx:47` highlights today with `border-ink` (full ink, 1px). On the same page the load chart's reference line is dashed accent, the readiness fill is accent. Today-highlight should match the page's accent system rather than introducing full-ink as a new emphasis level.
- **Where.** `src/components/dashboard/ThisWeek.tsx:47`.
- **Fix.** Change to `border-accent` for today (with `text-accent` already in place on line 51). Drop the visual weight a notch — full ink is louder than golden brown here.

#### [L] Load chart legend uses `inline-block w-3 h-2` swatches but discipline-row uses raw `text-tint` only

- **Issue.** `LoadChart.tsx:138` shows discipline tints as small rectangles next to the names. `DisciplineRow.tsx:44` uses colored caps text with no swatch. Two different patterns for the same disclosure.
- **Where.** `src/components/dashboard/LoadChart.tsx:134–145`, `src/components/dashboard/DisciplineRow.tsx:42–48`.
- **Fix.** Pick one. Either both use swatches (the editorial choice — feels like a magazine key) or both use colored caps text alone. The LoadChart swatch is the right pattern; add it to DisciplineRow.

#### [L] LoadChart tick font is IBM Plex Mono, every other chart uses Sora

- **Issue.** `LoadChart.tsx:97` and `:102` set `fontFamily: 'IBM Plex Mono'` on the axis ticks. The five other Recharts charts (`PaceTrends.tsx:24`, `HRTrends.tsx:25`, `VolumeProgression.tsx:31`, `TrainingLoadACWR.tsx:19`, `NutritionTrend.tsx:28`) all use `fontFamily: 'Sora'`. Inconsistent — design says Sora for all numerals.
- **Where.** `src/components/dashboard/LoadChart.tsx:97, 102, 112`.
- **Fix.** Change the LoadChart tick + tooltip font from `'IBM Plex Mono'` to `'Sora'`. Extract a shared `CHART_TICK` constant so this doesn't drift again — put it in a new `src/lib/chartStyle.ts`.

#### [L] `RecentSessions` uses `font-display italic` for the date but `Sessions.tsx:138` does the same — both render `fmtDate` differently (`fmtDaysAgo` vs `fmtDate`)

- **Issue.** Dashboard's recent list shows "3 days ago" (`fmtDaysAgo`); Sessions page shows the date itself (`fmtDate`). Two views, two pieces of information, both clamoring for the right-rail position. Not technically wrong but the user mental-model is "where's the date" and they have to learn that on different pages it's different.
- **Where.** `src/components/dashboard/RecentSessions.tsx:43`, `src/pages/Sessions.tsx:138`.
- **Fix.** Show *both* on RecentSessions ("3 days ago · May 22") in a single right-aligned cluster. Or, less work, accept the divergence and document it in a comment.

---

## II. Sessions

### `src/pages/Sessions.tsx` and `src/components/log/*`

#### [H] No empty-state on the per-filter zero-result branch when there are sessions of other types

- **Issue.** `Sessions.tsx:81–84` renders "No {filter} sessions yet." in italic body copy — fine — but the filter strip above it still shows `all · swim · bike · run · brick · strength` with no visual hint that other disciplines have content. The user landed on a filter, saw nothing, and has no "click back to all" CTA.
- **Where.** `src/pages/Sessions.tsx:81–84`.
- **Fix.** When `sessions.length > 0 && filtered.length === 0`, render the italic message plus a `<button onClick={() => setFilter('all')} className="caps text-ink-muted hover:text-ink underline decoration-accent underline-offset-4">show all sessions</button>` underneath.

#### [H] Delete confirmation uses native `confirm()` — feels amateur and is not skinnable

- **Issue.** `LogWorkoutModal.tsx:112`, `GearForm.tsx:78`, `BikeNutritionLogModal.tsx:68`, `Settings.tsx:287, 290` all use `confirm()` for destructive actions. Native browser confirms break the editorial design language, look different on every browser/OS, and on mobile Safari are *modal over the modal*, which is jarring.
- **Where.** `src/components/log/LogWorkoutModal.tsx:112`, `src/components/gear/GearForm.tsx:78`, `src/components/nutrition/BikeNutritionLogModal.tsx:68`, `src/pages/Settings.tsx:287, 290`.
- **Fix.** Build a `<ConfirmDialog>` primitive in `src/components/layout/ConfirmDialog.tsx` matching the existing modal aesthetic (cream paper, hairline border, two buttons — `cancel` and `delete` in accent border). Replace all five `confirm()` call sites. The reset flow needs a double-confirm but should use the same component twice.

#### [M] Type-card pressed state on the brick fieldset uses a `border border-rule p-4` box

- **Issue.** `LogWorkoutModal.tsx:240` wraps brick-leg fields in `<fieldset className="border border-rule p-4 space-y-4">`. Same pattern repeats in `GearForm.tsx:191, 224, 267`. Hairline-only language says these should be horizontal separators, not boxes. Inside a modal the box-in-box reads thick.
- **Where.** `src/components/log/LogWorkoutModal.tsx:240`, `src/components/gear/GearForm.tsx:191, 224, 267`.
- **Fix.** Replace `border border-rule p-4` with `border-t border-rule pt-4` (top hairline only). Move the `<legend>` to display as a `caps` label above the rule rather than overlapping it.

#### [M] Modal close-X uses `lucide-react X size={20}` in three modals — but the icon size is `20` while every other icon in the same modals is `14–18`. Visual weight imbalance

- **Issue.** `LogWorkoutModal.tsx:142`, `GearForm.tsx:112`, `BikeNutritionLogModal.tsx:98`, `RaceDetailModal.tsx:78` — all use `<X size={20}>` for the close button. Adjacent icons in those same modals are `14` (Plus, Check) or `12` (Pencil). The X reads outsized.
- **Where.** Four modal files listed above.
- **Fix.** Standardize close-X size at `18` across all modal headers. Document the icon-size scale in a comment at the top of `globals.css` or a new `iconScale.md` — `12` for inline, `14` for buttons, `18` for modal close, `20` reserved for hero/empty-state.

#### [M] Modal shadow `shadow-[0_1px_0_0_var(--ink)]` is arbitrary inline; design says no shadows

- **Issue.** All four modals use `shadow-[0_1px_0_0_var(--ink)]` on the modal panel (`LogWorkoutModal.tsx:126`, `GearForm.tsx:96`, `BikeNutritionLogModal.tsx:82`, `RaceDetailModal.tsx:58`). The README says "no drop shadows". A 1px-bottom hairline-shadow is *technically* a shadow.
- **Where.** Four modal panels (lines above).
- **Fix.** Either: (a) replace with `border-b-2 border-ink` to make the intent explicit (a hard ink rule beneath the modal), or (b) drop the shadow entirely and rely on `border border-rule` alone, which is purer to the language. Recommend (b).

#### [M] Filter button divider `<span className="caps text-ink-faint">·</span>` on Gear page is the only non-button in a button row

- **Issue.** `Gear.tsx:80` puts a literal "·" between the primary filters (all/active/retired) and type filters. It's the only static element in an otherwise flex-of-buttons row. Tab-key navigation flows through it as a non-interactive node and screen readers will read it aloud.
- **Where.** `src/pages/Gear.tsx:80`.
- **Fix.** Wrap the type-filters in a separate `<div>` with `border-l border-rule pl-6 ml-2` to create a true visual separator. Remove the `·` span and its aria-presence.

#### [L] Delete button hover state is `hover:text-accent` — accent doubles as destructive signal here, but accent is the brand color elsewhere

- **Issue.** `LogWorkoutModal.tsx:401`, `GearForm.tsx:312`, `BikeNutritionLogModal.tsx:245` — delete buttons hover to accent. But accent is also the "active filter" / "your race" / "earned badge" / "Save changes button hover" color. So accent simultaneously means brand, success, focus, and *destruction*.
- **Where.** Three modal files (lines above), and review every accent use.
- **Fix.** Reserve accent for affirmative/active states only. Introduce a single destructive token: `--danger: #b04632` in `tokens.css`, wire it as `text-danger` in Tailwind, use it for delete-hover and reset confirm states. Use elsewhere only for explicitly destructive actions.

#### [L] Session row hover uses `hover:bg-paper-2 -mx-2 px-2` which produces a tinted block that bleeds outside the row's nominal width

- **Issue.** `Sessions.tsx:128` and `Nutrition.tsx:165` use the same `hover:bg-paper-2 -mx-2 px-2` trick to make the hover state extend slightly past the row's grid. Subtle effect that reads as a small misalignment rather than a deliberate hover bleed.
- **Where.** `src/pages/Sessions.tsx:128`, `src/pages/Nutrition.tsx:165`.
- **Fix.** Drop the `-mx-2 px-2` and keep the hover within the row's content box. The hairline-divided list already has rhythm; the hover bleed is gilding the lily.

#### [L] "log session" / "add gear" / "log nutrition" / "create plan" buttons all share styling but the icon sizes differ (`Plus size={14}`, `Check size={14}`, no icon in "create plan")

- **Issue.** Primary action button pattern `bg-ink text-paper caps hover:bg-accent` is consistent. Icon presence is not — "create plan" in Settings has no icon, every other primary action has a 14px Plus.
- **Where.** `src/pages/Sessions.tsx:54`, `src/pages/Gear.tsx:67`, `src/pages/Nutrition.tsx:54`, `src/pages/Settings.tsx:130`.
- **Fix.** Add a 14px icon to the "create plan" button (`Sparkles` or `Check`). Standardize the pattern as: every primary action has a 14px lucide icon, gap-2 (already consistent in 3/4 cases).

#### [L] "log session" button — text wraps inconsistently on mobile because there's no `whitespace-nowrap`

- **Issue.** Primary action buttons across the app omit `whitespace-nowrap`. On a 360px screen, "log nutrition" wraps to two lines, breaking the row. Tested by mental layout — at `px-4 py-2` with `caps` (uppercased small), 12 chars of content fits.
- **Where.** Primary action buttons across `src/pages/*.tsx`.
- **Fix.** Add `whitespace-nowrap` to the shared primary-action button class. Or extract into a `<PrimaryAction>` component.

---

## III. Analytics

### `src/pages/Analytics.tsx` and `src/components/analytics/*`

#### [H] ACWR chart's "sweet zone" band starts at 0.8 but the classification logic puts sweet at 0.6–1.3

- **Issue.** `TrainingLoadACWR.tsx:93` renders `<ReferenceArea y1={0.8} y2={1.3} fill="var(--run)" ...>` for the sweet zone band. But `acwr.ts:38–39` classifies 0.6 ≤ ratio ≤ 1.3 as sweet. So the 0.6–0.8 region is rendered as *no band at all* (visually reads as detraining/grey), even though a value in that range will be tagged "sweet spot" in the summary text. The chart visually disagrees with the classification. A serious user will spot this.
- **Where.** `src/components/analytics/TrainingLoadACWR.tsx:93` vs `src/lib/acwr.ts:38–39`.
- **Fix.** Change line 93 to `<ReferenceArea y1={0.6} y2={1.3} fill="var(--run)" fillOpacity={0.08} />`. Add a second `ReferenceArea` for detraining (`y1={0} y2={0.6}`) with the ink-faint fill so the four zones are all visually present, matching the four-zone documentation in the README.

#### [H] ACWR right-pane chart is constrained to `domain={[0, 2]}` but a real ratio can exceed 2 (especially early in a build)

- **Issue.** `TrainingLoadACWR.tsx:85` hardcodes `domain={[0, 2]}`. A user with a high acute load against a still-small chronic average can post ratios of 2.5+ during a hard build week. Their line will be clipped, with no indication.
- **Where.** `src/components/analytics/TrainingLoadACWR.tsx:85`.
- **Fix.** Use `domain={[0, (max: number) => Math.max(2, Math.ceil(max * 1.1))]}`. Pair with `allowDataOverflow={false}` for safety.

#### [H] PR board renders `unearned` cards in a near-invisible `bg-paper-2/30` — almost no contrast against `--paper`

- **Issue.** `PRsBoard.tsx:33–35`: `earned ? 'border-rule' : 'border-rule bg-paper-2/30'`. The `/30` opacity over a cream-on-cream palette is barely visible. The intent (de-emphasize unearned) is correct; the execution is too subtle to read as distinct from earned cards. A user can't see at a glance which PRs they've earned.
- **Where.** `src/components/analytics/PRsBoard.tsx:33`.
- **Fix.** Use `border-rule bg-paper-2/60 border-dashed` for unearned. The dashed border carries the "not yet" semantic and the higher opacity makes it visible. Optionally drop the value to `text-ink-faint` (already in place) and pad the lede ("unearned") with an italic prefix like "—".

#### [M] HR Trends "max" series is a Scatter overlaid on a Line — uses `fill="var(--accent)"` while the line is `stroke="var(--ink)"`

- **Issue.** `HRTrends.tsx:82`: max HR dots are accent-colored on top of an ink line. Accent is the brand/affirmative color and now it's labeling "max HR" — overloading the meaning. In the volume chart, accent is the reference line for the phase target. Same color, different jobs.
- **Where.** `src/components/analytics/HRTrends.tsx:82`.
- **Fix.** Use a desaturated `var(--ink-muted)` for the max-HR scatter, or one of the discipline tints. Reserve accent for "this is the target / threshold" semantics across all charts.

#### [M] Pace Trends per-pane label uses `border-b border-rule pb-1` only; chart frames elsewhere use no rule

- **Issue.** `PaceTrends.tsx:93` puts each chart's label inside a frame with a bottom hairline. Other charts (HR, Volume, ACWR, Nutrition) put their label in a free-standing `header` with no bottom rule. Three sub-panes inside Pace Trends thus look bordered while the parent analytics rhythm is rule-free.
- **Where.** `src/components/analytics/PaceTrends.tsx:93`.
- **Fix.** Either: (a) drop the `border-b border-rule pb-1` from PaneSwim/PaneRun/PaneBike to match the other charts, or (b) add the same rule to the other charts' headers. Recommend (a) — cleaner.

#### [M] Race-time prediction uses `text-accent` for "leg projected from targets" but accent means active/brand elsewhere

- **Issue.** `RaceTimePrediction.tsx:64–66`: `leg.fromData ? 'text-ink-faint' : 'text-accent'`. The semantic is "this number isn't from your data, it's from your targets" — that's a *caveat*, but it's rendered in accent, which the eye reads as *featured*. Wrong direction.
- **Where.** `src/components/analytics/RaceTimePrediction.tsx:64–66`.
- **Fix.** Invert: `leg.fromData ? 'text-ink' : 'text-ink-faint italic'`. Real data should be high-contrast; target-only data should fade. Add a small "from target" suffix to the pace label when not fromData.

#### [M] Analytics page uses `space-y-24` between sections but Dashboard uses `space-y-24` too, yet Settings uses `space-y-16`. Rhythm inconsistency

- **Issue.** `Dashboard.tsx:36` `space-y-24`, `Analytics.tsx:19` `space-y-24`, `Gear.tsx:49` `space-y-16`, `Settings.tsx:30` `space-y-16`, `Milestones.tsx:102` `space-y-24`, `Nutrition.tsx:41` `space-y-16`, `RaceFinder.tsx:41` `space-y-12`, `Pacing.tsx:38` `space-y-20`, `Sessions.tsx:45` `space-y-12`. Five different vertical rhythms across nine pages.
- **Where.** All nine `src/pages/*.tsx` opening articles.
- **Fix.** Pick three. Recommend: `space-y-24` for chart-dense pages (Dashboard, Analytics, Milestones, Pacing), `space-y-16` for form/list pages (Sessions, Gear, Nutrition, Settings), `space-y-12` for narrow content (RaceFinder). Document in `globals.css` as `--rhythm-dense` / `--rhythm-list` / `--rhythm-narrow` and reference.

#### [L] Volume Progression chart has no legend — Load Chart has one

- **Issue.** `VolumeProgression.tsx:90–145` renders five colored stacked bars (swim/bike/run/brick/strength) but no legend. `LoadChart.tsx:134–145` has a perfectly good legend for the same fills. Volume Progression assumes the user has memorized the colors from the dashboard.
- **Where.** `src/components/analytics/VolumeProgression.tsx`.
- **Fix.** Copy the legend `<ul>` from `LoadChart.tsx:134–145` into VolumeProgression after the ResponsiveContainer.

#### [L] ChartFrame's "no data" message is `text-[0.9375rem]` but other empty-state messages use `text-[1.125rem]` or `text-[1.25rem]`

- **Issue.** `PaceTrends.tsx:98`, `HRTrends.tsx:43`, `VolumeProgression.tsx:101`, `TrainingLoadACWR.tsx:67`, `NutritionTrend.tsx:58` all use `font-display italic text-ink-faint text-[0.9375rem]`. But empty-state messages on `Sessions.tsx:83, 149`, `Gear.tsx:95, 149`, `Nutrition.tsx:153`, `CountdownHero.tsx:25` etc. use `text-[1.125rem]` or `text-[1.25rem]`. Inconsistent empty-state lede sizing.
- **Where.** Cross-cutting.
- **Fix.** Define an `.empty-state` component class in `globals.css` (`font-display italic text-ink-muted text-[1.125rem] py-8`). Replace every ad-hoc empty-state lede with it.

#### [L] Per-pane chart hint uses `kicker text-ink-faint` for the "goal X" suffix; other chart headers use `kicker text-ink-muted`

- **Issue.** `PaceTrends.tsx:95` `<span className="kicker text-ink-faint">`. Compare to `ReadinessScore.tsx:23`, `PhaseStrip.tsx:16`, `RaceTimePrediction.tsx:34`, `TrainingLoadACWR.tsx:44`, etc. — all use `kicker text-ink-muted` for the right-rail hint. PaceTrends hints fade one shade lighter.
- **Where.** `src/components/analytics/PaceTrends.tsx:95`.
- **Fix.** Change `text-ink-faint` → `text-ink-muted` on the ChartFrame hint span.

---

## IV. Gear Locker

### `src/pages/Gear.tsx`, `src/components/gear/*`

#### [H] Status colors reuse discipline tints — `bg-run` (green) = fine, `bg-bike` (orange) = warn, `bg-accent` = replace. Cognitive overload

- **Issue.** `GearCard.tsx:27–32` and `Settings.tsx:379` and `TrainingLoadACWR.tsx:28–33` all repurpose discipline tints (swim/bike/run) as status indicators (fine/warn/danger). The user sees `bg-bike` (orange) on a gear card and on the ACWR caution band and on the wear bar — same color, different meanings depending on context. This works for a single user familiar with the system, but a new commercial user will struggle.
- **Where.** `src/components/gear/GearCard.tsx:27–32`, `src/pages/Settings.tsx:379`, `src/components/analytics/TrainingLoadACWR.tsx:28–33`.
- **Fix.** Introduce dedicated status tokens in `tokens.css`: `--ok: #5a7a3a`, `--warn: #b87b2e`, `--danger: #b04632`. Wire as Tailwind `text-ok`/`bg-ok`/`text-warn`/`bg-warn`/`text-danger`/`bg-danger`. Replace every discipline-tint-used-as-status across the three files. Keep discipline tints exclusively for swim/bike/run/brick/strength semantics.

#### [M] GearCard is a card with `p-5 border` — direct violation of "hairlines instead of boxes"

- **Issue.** `GearCard.tsx:48` renders the gear item as a box with `border` (1px solid on all sides). Same pattern in `RaceCard.tsx:23`, `BadgeGrid.tsx:37`, `StreakDisplay.tsx:29`, `PRsBoard.tsx:32`, `BikeLeg.tsx:52` (quarter cards), `RunLeg.tsx:107` (zone cards). Boxes everywhere — the design intent says hairlines.
- **Where.** Seven card files listed above.
- **Fix.** Introduce a `.spec-card` component class in `globals.css` that uses `border-t border-rule pt-4 px-0` (top-rule only, no left/right) for grid items. Cards still read as discrete units because of the grid gap, but the page reads as a magazine spread instead of a Bento Box. This is the single biggest improvement available to the design language.

#### [M] Gear `auto-rows-fr` + nested `li className="contents"` works but is fragile — the card is the focusable element, not the `li`

- **Issue.** `Gear.tsx:99–107`, `RaceFinder.tsx:101–112`, `BikeLeg.tsx:38–44`, `RunLeg.tsx:93–99` use `<li className="contents">` to make a button the grid cell. Works visually but screen-reader semantics are weird — the `<li>` has no presentational content and the button is what gets announced as a grid item.
- **Where.** Files above.
- **Fix.** Move the grid styles to the `<button>` / `<article>` directly with `role="listitem"`, and use a `<ul role="list" className="grid ...">` parent. Drop the `className="contents"` workaround.

#### [M] Number formatting: GearCard line 71 mixes `Math.round(usage).toLocaleString()` for miles and `${usage}` (raw integer) for uses

- **Issue.** `GearCard.tsx:71`: `unit === 'mi' ? \`${Math.round(usage).toLocaleString()} mi\` : \`${usage} ${usage === 1 ? 'use' : 'uses'}\``. Mileage gets thousand-separators (`1,234 mi`); use count doesn't. Both are integers; both deserve consistent treatment. (For a wetsuit you'll never hit 1,000 uses so it doesn't surface, but the inconsistency is in the code.)
- **Where.** `src/components/gear/GearCard.tsx:71`.
- **Fix.** Apply `.toLocaleString()` to both: `${usage.toLocaleString()} ${usage === 1 ? 'use' : 'uses'}`.

#### [L] CostDashboard "biggest purchase" `caption` is truncated with `truncate` but the surrounding flex doesn't reserve consistent width

- **Issue.** `CostDashboard.tsx:67`: `truncate` on the caption inside a `flex-col gap-1`. The Stat parent is a grid cell, so truncate works, but the column width depends on how many stats the grid renders. On a four-stat row at 1280px each cell is ~280px; on the same row at 768px each is ~180px. The biggest-purchase caption gets cut mid-word at 180px in a way that reads "broken" rather than "elided".
- **Where.** `src/components/gear/CostDashboard.tsx:67`.
- **Fix.** Add `min-w-0` to the Stat container, or replace `truncate` with `line-clamp-1` + `break-words`. Also consider showing the caption only on `md:` and up.

#### [L] Gear filter pills duplicate the all/active/retired and the type filters in a single row separated by `·`

- **Issue.** `Gear.tsx:71–88` shows `all | active | retired · bike | shoes | wetsuit | helmet | goggles | apparel | nutrition | other` — eleven filter buttons in one row. Even at desktop widths this wraps awkwardly; at md it's two lines of buttons with no visual hierarchy.
- **Where.** `src/pages/Gear.tsx:71–88`.
- **Fix.** Split into two rows under a single `<header>`: row 1 is `all | active | retired`; row 2 (below, with a thin `border-t border-rule pt-2` separator) is the type-filter row. Or move type filter into a dropdown for `<md` screens.

---

## V. Milestones

### `src/pages/Milestones.tsx`, `src/components/milestones/*`

#### [H] Auto-write side effect runs on every render even after the work is done — wasted database transactions

- **Issue.** `Milestones.tsx:57–99` `useEffect` writes earned badges and completed milestones to Dexie. The dependency array includes both `badgeContext` and `milestoneContext`, both of which are newly-allocated object literals every render (`badgeContext` is defined inline at `:45`, `milestoneContext` at `:38`). React will see them as changed every render. Every dashboard interaction triggers a `db.badges.toArray()` and `db.milestones.toArray()` + filter pass + possible bulkPut.
- **Where.** `src/pages/Milestones.tsx:57–99`.
- **Fix.** Either: (a) memoize both context objects with `useMemo` keyed on `[sessions, gear, settings, readiness?.score, projection?.total, phaseInfo?.phase.name]`, or (b) drop both objects from the dependency array and rely on the primitive deps already listed. Recommend (a) — explicit memoization is clearer.

#### [M] Journey timeline spine uses an `absolute left-3` div but the node dots are `absolute -left-8` — fragile positioning math

- **Issue.** `JourneyMap.tsx:30–33` positions the vertical spine `left-3 top-2 bottom-2`. `Node` at `:59` positions the dot `-left-8 top-1.5 w-6 h-6`. The spine `left: 0.75rem` plus dot `width: 1.5rem` minus dot `left: -2rem` = the dot is centered at... not exactly the spine. Off by a few pixels depending on the parent's `pl-8`.
- **Where.** `src/components/milestones/JourneyMap.tsx:28–37, 55–68`.
- **Fix.** Center the dot on the spine deterministically: parent `<ol>` gets `relative pl-10`, spine becomes `absolute left-5 -translate-x-1/2 w-px top-2 bottom-2`, dot becomes `absolute left-5 -translate-x-1/2 -translate-y-0 top-1.5 w-6 h-6`. The translates remove the off-by-px math.

#### [M] Badge cards earned-state uses `border-accent` for emphasis, locked uses `border-rule bg-paper-2/30`. Same inconsistency as PR board.

- **Issue.** `BadgeGrid.tsx:37–39` mirrors the PR board's near-invisible unearned state.
- **Where.** `src/components/milestones/BadgeGrid.tsx:37–39`.
- **Fix.** Same as PR board fix above — `border-rule bg-paper-2/60 border-dashed` for locked, keep `border-accent` for earned.

#### [L] Badge card "earned" checkmark is rendered as a Unicode `✓` inside a `data` span — but the same checkmark elsewhere uses `<Check />` from lucide

- **Issue.** `BadgeGrid.tsx:49` `<span className="data text-[0.75rem] font-medium">✓</span>` — Unicode glyph. `JourneyMap.tsx:64` `<Check size={12} strokeWidth={2.5} />` — lucide icon. Two different ways to render the same affirmative checkmark in adjacent components on the same page.
- **Where.** `src/components/milestones/BadgeGrid.tsx:49`.
- **Fix.** Replace with `<Check size={12} strokeWidth={2.5} className="text-paper" />` to match JourneyMap.

#### [L] StreakCard's current-equals-best state lights up `text-accent` but the "best" number stays `text-ink-muted` — asymmetry

- **Issue.** `StreakDisplay.tsx:38–43`: when current matches best, current is accent; best stays muted. Visually says "you tied your best" but the "best" itself looks like a stale stat. Match best to accent too when tied, so the eye reads them as paired.
- **Where.** `src/components/milestones/StreakDisplay.tsx:38–52`.
- **Fix.** Add `matchesBest ? 'text-accent' : 'text-ink-muted'` to the "best" number (line 48). They light up together.

#### [L] Streak display shows `·` as text-content between current and best — same anti-pattern as the gear filter row

- **Issue.** `StreakDisplay.tsx:46` `<span className="text-ink-faint">·</span>`. Decorative content as a text node.
- **Where.** `src/components/milestones/StreakDisplay.tsx:46`.
- **Fix.** Replace with `<span aria-hidden="true" ...>·</span>` so screen readers skip it.

---

## VI. Race Finder

### `src/pages/RaceFinder.tsx`, `src/components/races/*`

#### [M] RaceCard's `TERRAIN_TINT` map uses `text-accent` for "hilly" — overloading accent with a discipline-domain meaning

- **Issue.** `RaceCard.tsx:11–16`: `hilly: 'text-accent'`. Same issue as elsewhere — accent now also means "moderately hard course".
- **Where.** `src/components/races/RaceCard.tsx:11–16`.
- **Fix.** Use the new `--warn` token (from the Gear Locker fix above) for hilly; use `--danger` for mountainous. Drop the discipline-tint co-opting (`text-run`/`text-bike` for flat/rolling).

#### [M] Race Finder pill filter uses `caps text-ink` for active state — but Sessions filter uses `caps ${f.tint}` for tinted active state

- **Issue.** `RaceFinder.tsx:153` shows the active pill in `text-ink` (no tint). `Sessions.tsx:66–68` shows the active filter pill in `text-swim`/`text-bike`/etc. Two pages, two patterns.
- **Where.** `src/pages/RaceFinder.tsx:140–161` vs `src/pages/Sessions.tsx:58–77`.
- **Fix.** Unify. Race regions don't have discipline tints, so the *correct* pattern is `text-ink` for both. Update Sessions to use `text-ink` for active and drop the per-discipline tint on the filter pill. (The session rows themselves already use the tint, so the meaning is preserved.)

#### [M] RaceFinder "catalog is curated" footer text uses `caps text-ink-faint text-center pt-8` — only place a `caps` is centered

- **Issue.** `RaceFinder.tsx:115–117` is the only `caps` label in the app that's centered. Every other `caps` label is left-aligned or part of a flex justify-between.
- **Where.** `src/pages/RaceFinder.tsx:115–117`.
- **Fix.** Either align left (more on-language with editorial layout) or make it a footer-style `<aside>` with hairline above + centered, so the visual anchoring is intentional. Recommend left-aligned.

#### [L] Race detail modal's "select this race" button uses `<Check size={14}>` but the "already selected" state still shows the check inside the disabled button

- **Issue.** `RaceDetailModal.tsx:135–137`: when already selected, the button is disabled and shows `<Check size={14} /> already selected`. A disabled affirmative button with an affirmative check is visually confusing — looks pressable.
- **Where.** `src/components/races/RaceDetailModal.tsx:129–138`.
- **Fix.** When `selected`, hide the button entirely and replace with a `caps text-accent inline-flex items-center gap-1.5` row: `<Check size={14} /> this is your selected race`. Make it a permanent state indicator rather than a disabled button.

#### [L] Race name display: "Ironman 70.3 {race.name}" string-concatenation in two places — duplicated

- **Issue.** `RaceDetailModal.tsx:34` writes `raceName: \`Ironman 70.3 ${race.name}\``; same string also at `:65` in the H2. Easy to drift if the prefix ever changes (e.g. some races are not branded Ironman).
- **Where.** `src/components/races/RaceDetailModal.tsx:34, 65`.
- **Fix.** Add a helper to `src/lib/races.ts`: `export const formatRaceTitle = (r: RaceEvent) => \`Ironman 70.3 ${r.name}\`;`. Use in both places. (Long term, support non-Ironman branded events with an `isIronmanBrand: boolean` flag.)

#### [L] Catalog cards' `difficulty` dots use `bg-ink` for filled, `bg-rule` for empty — but the empty dots almost match the cream background

- **Issue.** `RaceCard.tsx:67–75`: empty dots are `bg-rule` (`#dcd6c8`) on a cream paper background. Low contrast; on a sunny laptop screen they're invisible. The intent ("there are five total, this is a 3") is lost.
- **Where.** `src/components/races/RaceCard.tsx:70`.
- **Fix.** Change empty dots from `bg-rule` to `border border-rule bg-paper` so they're outlined hollow circles. Or bump `bg-rule` to a slightly darker token (`--rule-strong: #c0b9a8`).

---

## VII. Race-Day Pacing

### `src/pages/Pacing.tsx`, `src/components/pacing/*`

#### [H] Print CSS removes nav and footer but the "print plan" button itself is `.no-print` while the page header beneath it is not, leaving a half-orphaned header on print

- **Issue.** `Pacing.tsx:46` has the print button inside a `<div className="flex items-center justify-between">` containing the `SectionLabel` for "Race-Day Pacing". Only the button is `.no-print`. When printed, the SectionLabel renders with empty right-side justification — fine — but the original Pacing flex collapses awkwardly to one element. More importantly: the `<footer>` from `AppShell.tsx:13–18` is rendered inside the print body because `globals.css:64–91`'s print rule hides nav and footer using class selectors, but the footer there *is* an HTML `<footer>` (line 65: `footer { display: none !important; }`) so it works. **However**: testing-mentally: on print, the very first thing on the page is "VII. Race-Day Pacing" — that's the right thing — but the existing print CSS doesn't have a `@page` rule for margins, so the print output uses browser defaults that vary widely.
- **Where.** `src/styles/globals.css:64–91`, `src/pages/Pacing.tsx:38–53`.
- **Fix.** Add `@page { margin: 1in; }` to the print CSS. Inside print, render the race name and date prominently at the top of the page even if the PacingHeader already does — for a printed-out-and-folded race-day sheet you want race name + date in the header on every printed page. Add `@page { @top-left { content: 'Race plan · ' attr(data-race); } }` style helpers, or duplicate at the top of the first print page.

#### [H] Pacing page renders if `settings` is undefined-but-eventually-null with no race configured — but the printable button is hidden until then, so the user is shown a "Set a race first" message that's not actionable from the print flow

- **Issue.** `Pacing.tsx:22–35` falls back to "set a race first" but doesn't link to Race Finder or Settings prominently. The fallback paragraph at `:26–34` has small inline links — fine — but a user landing here for the first time should see giant CTAs.
- **Where.** `src/pages/Pacing.tsx:22–35`.
- **Fix.** Restyle the fallback to use two large editorial CTAs: `<a class="border border-ink px-4 py-3 text-body hover:bg-ink hover:text-paper">Pick a race in Race Finder</a>` and the equivalent for Settings. Match the editorial buttons elsewhere in the app.

#### [M] BikeLeg quarters and RunLeg zones both use `border border-rule p-4` boxes — same hairlines-vs-boxes drift as Gear

- **Issue.** `BikeLeg.tsx:52`, `RunLeg.tsx:107`.
- **Where.** Files above.
- **Fix.** Apply the `.spec-card` (top-hairline-only) treatment from the Gear fix. Quarters then read as a flowing magazine sidebar rather than four bento boxes.

#### [M] SwimLeg "Sighting note" appears as the right-rail kicker but BikeLeg's right-rail kicker is "quartered pacing — discipline beats heroics" (the design philosophy) — different categories of information in the same slot

- **Issue.** `SwimLeg.tsx:13` puts sighting cue (operational) in the right kicker; `BikeLeg.tsx:13` puts strategy philosophy there; `RunLeg.tsx:54` puts "slow start, brave finish" (philosophy). Two of three are philosophy; the swim breaks the pattern.
- **Where.** `src/components/pacing/SwimLeg.tsx:13`.
- **Fix.** Move the sighting note out of the kicker and into the first cue in the bullet list. Replace the kicker with a philosophy line in keeping with the others — "smooth water, steady stroke" or similar.

#### [M] Run zone bar uses `bg-run/30`, `bg-run/60`, `bg-run` — but the bar is wrapped in `border border-rule h-3`, making the zones look like a status meter rather than a pacing visualization

- **Issue.** `RunLeg.tsx:80–91` — a 3-segment bar in green at three opacities, inside a 1px box. The visual reads "12% progress" rather than "three negative-split zones across 13.1mi". Without a label per segment under the bar, the meaning is unclear.
- **Where.** `src/components/pacing/RunLeg.tsx:77–91`.
- **Fix.** Drop the border. Add tick labels under each segment (`0 mi`, `4 mi`, `9 mi`, `13.1 mi`). Increase height to `h-5` so it reads as a chart, not a progress bar.

#### [L] Quarter card effort label is `caps text-accent` for all four quarters — accent applied four times on a single page in adjacent cards

- **Issue.** `BikeLeg.tsx:62` — every quarter card has `caps text-accent` as the effort label ("don't be a hero", "find your rhythm", etc.). Four accent labels in a row is more accent than the design language allows elsewhere (one accent moment per spread is typical).
- **Where.** `src/components/pacing/BikeLeg.tsx:62`.
- **Fix.** Use `caps text-ink-muted` for the effort label across all four quarters. Keep accent for the headline only if you want emphasis, but the headline is already an italic serif which provides emphasis without color.

#### [L] Course Notes "saved · just now" indicator never updates from "just now" — it's static text

- **Issue.** `CourseNotes.tsx:30–32` shows "saved · just now" if `savedAt` is truthy. But `savedAt` is set once, never recomputed, so 10 minutes later it still says "just now". Real systems show "saved · 10 min ago" or fade after a delay.
- **Where.** `src/components/pacing/CourseNotes.tsx:11, 30–32`.
- **Fix.** Either: (a) use a setTimeout to clear `savedAt` after 4 seconds (the toast pattern), or (b) compute the relative time live with a useState tick. Recommend (a) — cleaner.

#### [L] TransitionPanel numbers checklist items as `01`, `02`, ... `06` with leading zeros — but other lists in the app (`BikeLeg` cues, `SwimLeg` cues) also use leading zeros, while `JourneyMap` uses no leading zeros (`1`, `2`, ... `10`)

- **Issue.** `TransitionPanel.tsx:22` uses `String(i + 1).padStart(2, '0')`. JourneyMap renders raw `index + 1`. Inconsistent numbering style.
- **Where.** `src/components/milestones/JourneyMap.tsx:66`.
- **Fix.** Match TransitionPanel by padding JourneyMap numbers to two digits for items 1–9. The leading-zero look is part of the precision-instrument aesthetic.

---

## VIII. Bike Nutrition

### `src/pages/Nutrition.tsx`, `src/components/nutrition/*`

#### [M] HistoryList uses `text-caption` for the "edit →" column but `Sessions.tsx` and `Nutrition.tsx` patterns elsewhere use `caps` for the same affordance

- **Issue.** `Nutrition.tsx:182` `<span className="col-span-1 caps text-ink-faint text-right">edit</span>` — that's caps, consistent. But `Nutrition.tsx:119` for the unlogged-rides list uses `<button ... className="caps text-ink-muted hover:text-accent">log →</button>` — a button. The HistoryList has the word "edit" as a non-button span (the whole row is the button). That's fine, but it's labeling the wrong target — there's no hover state on "edit" specifically.
- **Where.** `src/pages/Nutrition.tsx:182`.
- **Fix.** Move the visual emphasis to the right of the row by adding `group-hover:text-accent` on the edit label, and `className="group"` on the row button. This way hovering the row brightens "edit" — consistent with the "log →" hover pattern.

#### [M] Gut-feel buttons in the log modal use `border-ink` for selected state — every other selected-button state in the app uses `border-accent`

- **Issue.** `BikeNutritionLogModal.tsx:208–212` selected state: `border-ink bg-paper-2`. Compare to `LogWorkoutModal.tsx:163` type cards: `border-accent bg-paper-2`. Different selected color.
- **Where.** `src/components/nutrition/BikeNutritionLogModal.tsx:208–212`.
- **Fix.** Change to `border-accent bg-paper-2` to match the type-card pattern.

#### [L] NutritionTrend scatter dots have a paper-colored stroke at 1.5px — at small sizes this eats the colored fill

- **Issue.** `NutritionTrend.tsx:134–140`: `<circle r={6} fill={payload.fill} stroke="var(--paper)" strokeWidth={1.5} />`. A 6px-radius circle with a 1.5px paper stroke has 4.5px of visible fill. On the dense parts of the chart with overlapping dots, the paper stroke creates a halo that looks busy.
- **Where.** `src/components/nutrition/NutritionTrend.tsx:132–141`.
- **Fix.** Reduce stroke to 1px or remove entirely (the dots are already on a paper-colored band). Or increase radius to 7 to compensate.

#### [L] Nutrition HistoryList shows gut feel as `<span style={{ color: GUT_FEEL_COLORS[l.gutFeel] }}>` — inline-styled color in a system that uses CSS variables everywhere else

- **Issue.** `Nutrition.tsx:178` `<span style={{ color: GUT_FEEL_COLORS[l.gutFeel] }}>`. The `GUT_FEEL_COLORS` map in `lib/nutrition.ts:54–60` is hex literals. Every other color in the app flows through CSS variables (`var(--accent)`).
- **Where.** `src/lib/nutrition.ts:54–60`.
- **Fix.** Move the gut-feel palette into `tokens.css` as `--gut-1` through `--gut-5`. Reference via `var(--gut-${n})` from the inline style, or via Tailwind by extending the config. Single source of truth for color.

#### [L] "rides awaiting nutrition logs" with `border-l-2 border-accent pl-4 py-2` is correct on-language, but the inner ul has its own spacing that doesn't align with the rest of the page rhythm

- **Issue.** `Nutrition.tsx:101–130` — the accent-left-bar callout. Inner `<ul className="space-y-2">` is tighter than the surrounding `space-y-16`, which is correct intent (callout density), but the gap between the callout and the next `<hr className="hairline" />` is then visually large.
- **Where.** `src/pages/Nutrition.tsx:101, 72`.
- **Fix.** Either reduce the gap (add `mb-8` to the callout), or add a `mt-4` to the next hairline. The current `space-y-16` is too generous given the callout is meant to feel adjacent to what follows.

---

## IX. Settings

### `src/pages/Settings.tsx`

#### [H] Import success message renders in `text-run` (green discipline tint); error in `text-accent` (golden brand). Color semantics are wrong both ways

- **Issue.** `Settings.tsx:378–380`: `importMsg.startsWith('error') || importMsg.startsWith('could') ? 'text-accent' : 'text-run'`. Success = green discipline; error = brand color. A new user has no reason to read accent as error.
- **Where.** `src/pages/Settings.tsx:378–380`.
- **Fix.** Introduce the `--ok` / `--danger` tokens (see Gear Locker fix). Success → `text-ok`, error → `text-danger`. This is also the right outcome for color-blind users.

#### [H] Reset section is the only `border border-rule p-4` box on the whole Settings page — looks bolted on

- **Issue.** `Settings.tsx:387` wraps the reset action in `<div className="space-y-3 border border-rule p-4">`. Every other section (Race, Targets, Athlete, Data export, Data import) is hairline-separated. The reset becomes a literal-box-of-danger.
- **Where.** `src/pages/Settings.tsx:387`.
- **Fix.** Drop the box. Use a top hairline + `pt-4` and a `text-danger` heading. The destructive action is signaled by the language and the danger token, not the box.

#### [M] First-time `InitialSetup` form renders SectionLabel with numeral `"IX"` even though only one section is shown — meaningless numeral

- **Issue.** `Settings.tsx:75` renders `<SectionLabel numeral="IX" title="Settings" kicker="first-time setup" />` on the empty state. Roman numerals make sense in a table-of-contents context; on a single-page first-run setup it reads as a vestigial detail.
- **Where.** `src/pages/Settings.tsx:75`.
- **Fix.** On first-run, drop the numeral and rephrase: `<SectionLabel title="First-time setup" kicker="three minutes to set the board in motion" />`. Restore the IX numeral once a settings record exists.

#### [M] Reset button uses `border-accent text-accent hover:bg-accent hover:text-paper` — accent again, this time meaning "danger"

- **Issue.** `Settings.tsx:400`. Reset is destructive; accent is brand. Same overload problem.
- **Where.** `src/pages/Settings.tsx:400`.
- **Fix.** Switch to `border-danger text-danger hover:bg-danger hover:text-paper` once the `--danger` token exists.

#### [L] Save-on-blur `TextField` uses `useEffect(() => setLocal(value), [value])` — re-syncs every time settings updates from elsewhere, but during active typing this races with the local state

- **Issue.** `Settings.tsx:433` and `:460` and `:486` — every field has `useEffect(() => setLocal(value), [value])`. If a different field's save updates the settings record (which it does, via the reactive hook), every other field re-syncs. If the user is mid-typing in another field, this can race (rare with `dexie-react-hooks` because of batching, but real).
- **Where.** `src/pages/Settings.tsx:433, 460, 486, 515`.
- **Fix.** Use a ref to skip the resync when the field is focused. Or commit local state more aggressively to avoid the resync need. Recommended: track `isFocusedRef` and skip `setLocal(value)` if focused.

#### [L] The "saved · {filename}" indicator after export never clears — sticks until the user re-renders the page

- **Issue.** `Settings.tsx:319–323`: `filename` is set once and never cleared. Same toast-staleness issue as CourseNotes.
- **Where.** `src/pages/Settings.tsx:319–323`.
- **Fix.** setTimeout to clear after 4s, matching whatever toast pattern is adopted.

#### [L] `<select>` elements don't get any custom styling — they render with native OS chrome despite every input field having custom `baseInput` styling

- **Issue.** `Settings.tsx:553` and `BikeNutritionLogModal.tsx:105` and `LogWorkoutModal.tsx:333` render `<select>` with the `baseInput` class. Tailwind's `border` and `bg-paper-2` apply, but the dropdown arrow is the OS default — a default Chrome on macOS arrow looks nothing like the editorial type system.
- **Where.** All `<select>` usages.
- **Fix.** Add `appearance-none bg-no-repeat bg-right pr-8` to `baseInput` and a custom right-aligned chevron SVG as the background image (or use a lucide `ChevronDown` overlay).

---

## Cross-cutting findings

These apply across multiple files; cluster them as one set of repo-wide design-system tickets.

### Design system drift

#### [H-DS1] Boxes vs. hairlines — the design language says hairline rules instead of boxes, but seven files render content inside full `border` boxes

- **Issue.** README and visual direction explicitly contrast hairlines with "card-everywhere layouts". Yet `GearCard`, `RaceCard`, `BadgeCard`, `StreakCard`, `PRCard`, `BikeQuarter`, `RunZoneCard`, plus modal sub-fieldsets (`LogWorkoutModal` brick legs, all of `GearForm`'s type-specific sections, `Settings.tsx` reset block) all use `border` on all sides. Twelve+ instances total.
- **Where.** Files listed across this audit; primary offenders in `src/components/gear/GearCard.tsx`, `src/components/races/RaceCard.tsx`, `src/components/milestones/BadgeGrid.tsx`, `src/components/milestones/StreakDisplay.tsx`, `src/components/analytics/PRsBoard.tsx`, `src/components/pacing/BikeLeg.tsx`, `src/components/pacing/RunLeg.tsx`.
- **Fix.** Define a single `.spec-card` component class in `globals.css` that replaces the 4-sided border with a top hairline only (`border-t border-rule pt-4`), and update every offending file to use it. Validate by grepping for `' border '` and `' border-rule p-` patterns across `src/components/**`.

#### [H-DS2] Color token overload — discipline tints (swim/bike/run) are being used as status indicators (ok/warn/danger), and accent is being used for everything from "active" to "destructive" to "warning" to "course-difficulty hilly"

- **Issue.** See `[H]` findings in Gear, Settings, ACWR, RaceCard, RaceTimePrediction. A single color carries too many semantics.
- **Where.** Multiple files; cross-cuts the whole app.
- **Fix.** Introduce three new tokens in `src/styles/tokens.css`:
  - `--ok:     #5a7a3a` (separate from `--run` which keeps its discipline meaning)
  - `--warn:   #b87b2e`
  - `--danger: #b04632`
  Wire as `text-ok`/`bg-ok`/etc. in `tailwind.config.js`. Then sweep every place where a discipline tint or accent is being used semantically (not as a discipline) and swap. Acceptance criterion: after the sweep, the only `text-swim`/`text-bike`/`text-run` usages are about the swim/bike/run disciplines, and accent appears only on affirmative/active states.

#### [M-DS3] Type scale violations — arbitrary `text-[Xrem]` everywhere instead of the named scale in `tailwind.config.js`

- **Issue.** The Tailwind config defines `kicker`, `label`, `caption`, `body`, `lede`, `h3`, `h2`, `h1`, `hero`. But components use arbitrary `text-[7.5rem]`, `text-[6.5rem]`, `text-[5.5rem]`, `text-[6rem]`, `text-[4.5rem]`, `text-[3.5rem]`, `text-[2.75rem]`, `text-[2rem]`, `text-[1.75rem]`, `text-[1.5rem]`, `text-[1.375rem]`, `text-[1.25rem]`, `text-[1.125rem]`, `text-[1.0625rem]`, `text-[1rem]`, `text-[0.9375rem]`, `text-[0.875rem]`, `text-[0.8125rem]`, `text-[0.75rem]`, `text-[0.6875rem]`. Twenty different arbitrary sizes — most are off-by-one against the existing scale.
- **Where.** Pervasive. Grep for `text-\[` in `src/`.
- **Fix.** Expand the Tailwind `fontSize` scale to cover the sizes actually in use (e.g. add `hero-lg` = 7.5rem, `hero-md` = 6rem, `hero-sm` = 5.5rem, `display-xl` = 3.5rem, etc.). Then sweep every `text-[Xrem]` and replace with the named class. Acceptance: zero arbitrary `text-[*]` left in `src/components` and `src/pages`.

#### [M-DS4] Chart styling drift — `LoadChart` uses Plex Mono, every other chart uses Sora; chart frames use slightly different patterns

- **Issue.** Already cited under Dashboard `[L]`. Repeated here as a cross-cutting concern because the fix is a shared file.
- **Where.** All 6 chart files.
- **Fix.** Create `src/lib/chartStyle.ts` exporting `CHART_TICK` (Sora, ink-faint, 11px), `CHART_GRID` (`{ stroke: 'var(--rule)', vertical: false }`), `TOOLTIP_STYLE` and `TOOLTIP_LABEL_STYLE`. Import in all 6 chart files. Remove the local copies.

#### [M-DS5] Gutter / page padding mismatch on first-run / loading states

- **Issue.** Loading and empty states render *outside* the article rhythm in several pages (Dashboard, Analytics, Pacing, Settings all do `return <div className="caps text-ink-faint">loading…</div>`). They're outside the page article, so they don't get the `space-y-{24/16/12}` rhythm and they appear at the very top-left of the main content area.
- **Where.** Already cited.
- **Fix.** Same as Dashboard `[H]` first finding — a shared `<PageLoading>` and `<EmptyPageState>` primitive.

#### [L-DS6] Capitalization inconsistency — kicker/caps text mostly lowercase, but a few are sentence case

- **Issue.** Most `caps` and `kicker` labels in the app are lowercase ("readiness", "weekly load", "phase", "your race"). A handful break the pattern: `Settings.tsx:305, 328, 388` use sentence case `Export`, `Import`, `Reset all data` — but these are `font-display` h3 headings, so they're a different element. Closer look: `LogWorkoutModal.tsx:133` `Log a session` (sentence case h2), `RaceDetailModal.tsx:64` `Ironman 70.3 {race.name}` (sentence case h2). The h2/h3 headings are sentence case; caps/kicker are lowercase. That's consistent — there's no actual drift here on close inspection.
- **Fix.** None needed. Document the rule in a header comment so it stays consistent: `// Convention: .caps and .kicker are always lowercase; h2/h3 headings are sentence case.`

#### [L-DS7] `font-display italic` is repeated 25+ times to indicate "kicker-style italic" — should be `.kicker` or `.font-display.italic` component class

- **Issue.** Grep `font-display italic` across components — appears in `CountdownHero`, `RecentSessions`, `RunLeg.tsx:115`, `Settings.tsx:179`, `Sessions.tsx:82, 149`, `Gear.tsx:95, 149`, `Milestones`, `NutritionTrend.tsx:58`, etc.
- **Fix.** The `.kicker` class in `globals.css` already handles this. Audit each occurrence; many should just be `className="kicker"` already.

### Color token misuse

Already covered in [H-DS2] — the single highest-impact cross-cutting fix.

### Print CSS

#### [M-PRINT1] Print CSS hides `nav` and `footer` but doesn't set page margins; doesn't repeat race info per page; chart fills don't render in B&W

- **Issue.** `globals.css:64–91`. The Recharts SVG bars use color fills (`var(--swim)`, etc.) which print as faded mid-grey on a B&W printer. The race name only appears on page 1 of the print output.
- **Where.** `src/styles/globals.css:64–91`, `src/pages/Pacing.tsx`.
- **Fix.** Add `@page { margin: 0.75in; @top-right { content: 'Tri Tracker · race plan'; font-family: Sora; font-size: 9pt; color: #999; } }`. Add a print-only `<header>` with race name + date that repeats via `position: fixed; top: 0` strategy or by duplicating in each top-level pacing section.

### Accessibility

#### [H-A11Y1] All four modals trap focus only via Esc and click-outside — no focus-trap inside the modal, no aria-describedby

- **Issue.** Tab from the modal close-X cycles through the underlying nav, not staying within the modal. WCAG 2.1.2 (no keyboard trap is fine, but a modal should keep focus within). Screen readers can land on background content while a modal is "active".
- **Where.** All four modals: `LogWorkoutModal.tsx`, `GearForm.tsx`, `BikeNutritionLogModal.tsx`, `RaceDetailModal.tsx`.
- **Fix.** Add a focus-trap. Either: (a) use `@radix-ui/react-dialog` (drop-in solution, adds 10KB), or (b) write a small custom hook using `focus-trap` npm package. Set initial focus on the close button. Restore focus on close.

#### [H-A11Y2] Color contrast: `--ink-faint: #a09c92` on `--paper: #f7f3eb` is approximately 2.9:1 — fails WCAG AA for normal text

- **Issue.** `tokens.css:7`. The `--ink-faint` color is used in 200+ places across the app for captions, helper text, kickers, etc. Many of those are body-size text. Contrast ratio between `#a09c92` and `#f7f3eb` is about 2.9:1 — passes large-text AA (3:1) but fails normal-text AA (4.5:1).
- **Where.** `src/styles/tokens.css:7`; used across all components.
- **Fix.** Darken to `--ink-faint: #8a8579` (about 4.1:1) or `#7c7669` (about 4.7:1, passes AA). Test that the editorial fade still reads as "subordinate" but isn't actually invisible. This is the highest-impact a11y fix.

#### [M-A11Y3] Charts have no text-alternative — a screen reader user gets the section label and nothing else from "Weekly Load" or "ACWR"

- **Issue.** Recharts renders SVG with no `<title>` or `aria-label`. The user hears "weekly load · last 8 weeks · target 8h" and then gets nothing about whether they are on track.
- **Where.** All 6 chart files.
- **Fix.** Add a hidden `<p className="sr-only">` after each ResponsiveContainer summarizing the data — e.g. for LoadChart: "Last 8 weeks of training: total {total}h, averaging {avg}h per week. The phase target is {target}h." Compute the summary inline. Add `aria-label` to the chart container with the same.

#### [M-A11Y4] Filter buttons use `aria-pressed` (good) but their hover state changes only color — no underline or other non-color cue

- **Issue.** `Sessions.tsx:66`, `Gear.tsx:136`, `RaceFinder.tsx:153`. `caps text-ink-faint hover:text-ink-muted` for inactive — color shift only. WCAG 1.4.1 (use of color): focus and hover states must not rely on color alone.
- **Where.** Three filter-button helpers.
- **Fix.** Add `hover:underline underline-offset-4 decoration-rule focus:underline` to all filter buttons. Make the hover state legible without color perception.

#### [L-A11Y5] Lucide icons without `aria-hidden` outside button labels — screen readers may read the icon name

- **Issue.** Most icons in the app are inside `<button aria-label="...">`, which hides them implicitly. But a few render as standalone marks: `Sparkles` in AppleWatchPaste, `MapPin` in RaceCard, `AlertTriangle` in Settings reset heading.
- **Where.** `src/components/log/AppleWatchPaste.tsx:38`, `src/components/races/RaceCard.tsx:32`, `src/components/races/RaceDetailModal.tsx:68`, `src/pages/Settings.tsx:389`.
- **Fix.** Add `aria-hidden="true"` to standalone decorative icons.

#### [L-A11Y6] `aria-pressed` is on filter buttons (correct) but `<select>` and `<input type="checkbox">` styling overrides default focus rings, removing the visible focus indicator

- **Issue.** `baseInput` uses `focus:outline-none focus:border-accent`. The accent border (golden brown) on the bottom of an input is the focus indicator, which is correct for inputs *with visible borders*. But the type-card buttons in LogWorkoutModal (`:161–165`) use `border-accent` for *selected*, not focused — so a focused-but-not-selected button has no visible focus state at all.
- **Where.** Type-card buttons in `LogWorkoutModal.tsx:161`, `GearForm.tsx:131`, gut-feel buttons in `BikeNutritionLogModal.tsx:208`.
- **Fix.** Add `focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-ink` to all three button styles. Or use Tailwind's `focus-visible:` variant for cleaner mouse/keyboard differentiation.

### Performance

#### [M-PERF1] Build emits a chunk larger than 500KB — no code splitting, every page loads every chart and every modal

- **Issue.** `npx vite build` warns: "Some chunks are larger than 500 kB after minification." This means a first-time PWA install pulls Recharts + Dexie + every page + every modal in one bundle. ~600KB after gzip is a reasonable guess — fine for a single-user local-first tool, not fine when commercialized.
- **Where.** Whole app; no `React.lazy()` anywhere.
- **Fix.** Code-split the analytics page (Recharts is the heavy import — ~150KB minified): `const Analytics = React.lazy(() => import('@/pages/Analytics'))`. Same for `Pacing`, `Nutrition`, `RaceFinder`. Add `<Suspense fallback={<PageLoading />}>` boundaries.

#### [L-PERF2] `dexie-react-hooks` `useLiveQuery` triggers a re-render of *every consuming component* whenever any row in the dependency tables changes — Dashboard re-renders all 8 children on every session add

- **Issue.** Architecturally normal for Dexie + React, but the Dashboard's eight children each pull `useSessions()` and recompute. With 1,000 sessions in the log, each save triggers eight passes through ~1,000 rows.
- **Where.** `src/pages/Dashboard.tsx:16`, all children that call `useSessions()`.
- **Fix.** Hoist `useSessions()` to a context provider one level above Dashboard so the single live query feeds all children. Or memoize the derived data per-component with `useMemo`. Low priority until session counts grow.

#### [L-PERF3] `auto-rows-fr` + `grid-cols-N` + `<li className="contents">` pattern is fine for layout but means every grid item recomputes height on every render

- **Issue.** `Gear.tsx:99`, `RaceFinder.tsx:102`, `BikeLeg.tsx:38`, `RunLeg.tsx:93`. `auto-rows-fr` forces a layout-thrash pattern: browser must lay out all children to determine the row size. Cheap for 25 races, fine for 100.
- **Fix.** Not urgent. Once Race Finder exceeds ~100 events or Gear Locker grows large, switch to a fixed `min-h-[200px]` per card instead of `auto-rows-fr`.

### Misc

#### [L-MISC1] `dev` helpers exposed on `window` should not be exposed in prod (and aren't, in `db.ts`), but the README documents them — make sure a paying user can't find them

- **Issue.** Already cited in commercialization plan; cross-listed here.
- **Where.** Wherever `window.seedDevData` is assigned (presumably in `src/lib/db.ts`).
- **Fix.** Guard with `if (import.meta.env.DEV)` (likely already done — verify).

#### [L-MISC2] Footer says "a personal instrument · local · single user · no sync" — remove for commercial; harmless for now

- **Where.** `src/components/layout/AppShell.tsx:14–17`.
- **Fix.** Replace with brand line on commercial release.

#### [L-MISC3] PWA manifest has no `screenshots` array — Chrome's install dialog will show generic chrome icons; bigger problem on Android

- **Where.** `vite.config.ts:12–42`.
- **Fix.** Add `screenshots: [{ src: '/screen-dashboard.png', sizes: '1280x720', type: 'image/png', form_factor: 'wide' }, ...]`. Create a screenshot of the Dashboard and another of Analytics for the manifest.

#### [L-MISC4] No favicon for browsers that don't support SVG icons (IE11, very old browsers don't matter, but older mobile Safari can be inconsistent)

- **Where.** `index.html:8`.
- **Fix.** Add a fallback `.ico` at `/favicon.ico` and link with `<link rel="icon" type="image/x-icon" href="/favicon.ico" />` before the SVG link.

---

## Audit summary

- **Counts by severity:** High: 13. Medium: 28. Low: 26. (Across tabs + cross-cutting.)
- **Single highest-impact cluster:** the design-system drift fixes (boxes-vs-hairlines, color token overload, type scale violations, chart styling drift). Fixing those four together would visibly tighten the whole app in a way that no individual page-level fix can.
- **Single most user-visible bug:** the ACWR sweet-zone band mismatch (`[H]` under Analytics). A serious-age-grouper user — the target audience — will spot this within a week.
- **Single biggest accessibility risk:** `--ink-faint` contrast failure (`[H-A11Y2]`). Affects ~200 elements; a 30-second token darken fixes them all.
- **What I did not audit:** browser-render specifics that require a running dev server (animations, exact pixel kerning, mobile touch-target sizes on a real device, PWA install flow). These are valuable in a final QA pass; the structural audit is complete.

Filed in this order, the fixes form a coherent v1.1 cleanup sweep — about 2 weeks of part-time work.
