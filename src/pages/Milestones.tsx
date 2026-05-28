import { useEffect, useMemo } from 'react';
import { useGear, useSessions, useSettings } from '@/lib/hooks';
import { db } from '@/lib/db';
import { computePhases, currentPhase } from '@/lib/phase';
import { computeReadiness } from '@/lib/readiness';
import { projectRaceTime } from '@/lib/prediction';
import { computeStreaks } from '@/lib/streaks';
import { BADGES, type BadgeContext } from '@/lib/badges';
import { MILESTONES, type MilestoneContext } from '@/lib/milestones';
import { SectionLabel } from '@/components/layout/SectionLabel';
import { JourneyMap } from '@/components/milestones/JourneyMap';
import { BadgeGrid } from '@/components/milestones/BadgeGrid';
import { StreakDisplay } from '@/components/milestones/StreakDisplay';

export default function Milestones() {
  const sessions = useSessions();
  const gear = useGear();
  const settings = useSettings();

  const phaseInfo = useMemo(() => {
    if (!settings) return null;
    const phases = computePhases(settings.planStartDate, settings.raceDate);
    return currentPhase(phases);
  }, [settings]);

  const readiness = useMemo(() => {
    if (!phaseInfo) return null;
    return computeReadiness(sessions, phaseInfo.phase.name);
  }, [sessions, phaseInfo]);

  const projection = useMemo(() => {
    if (!settings) return null;
    return projectRaceTime(sessions, settings);
  }, [sessions, settings]);

  const settingsOrNull = settings ?? null;

  // Memoize the context objects: they're consumed by a useEffect that
  // would otherwise re-fire (and hit Dexie) on every render, since
  // React sees fresh object identities each pass.
  const milestoneContext = useMemo<MilestoneContext>(
    () => ({
      sessions,
      gear,
      settings: settingsOrNull,
      phaseName: phaseInfo?.phase.name,
    }),
    [sessions, gear, settingsOrNull, phaseInfo?.phase.name],
  );

  const badgeContext = useMemo<BadgeContext>(
    () => ({
      sessions,
      gear,
      settings: settingsOrNull,
      readinessScore: readiness?.score ?? 0,
      projectedSeconds: projection?.total ?? 0,
    }),
    [sessions, gear, settingsOrNull, readiness?.score, projection?.total],
  );

  const streaks = useMemo(() => computeStreaks(sessions), [sessions]);

  // Auto-write earned badges + completed milestones to Dexie so they persist
  // (and can later carry an earned-date even if data shifts).
  useEffect(() => {
    if (settings === undefined) return; // hooks still resolving
    (async () => {
      const today = new Date().toISOString().slice(0, 10);

      const existingBadges = new Set((await db.badges.toArray()).map((b) => b.id));
      const newBadges = BADGES
        .map((def) => ({ def, ...def.criteria(badgeContext) }))
        .filter((r) => r.earned && !existingBadges.has(r.def.id))
        .map((r) => ({ id: r.def.id, earnedDate: today, sessionId: r.sessionId }));
      if (newBadges.length > 0) {
        await db.badges.bulkPut(newBadges);
      }

      const existingMilestones = new Map(
        (await db.milestones.toArray()).map((m) => [m.id, m]),
      );
      const milestoneWrites = MILESTONES
        .map((def) => ({ def, ...def.check(milestoneContext) }))
        .filter((r) => {
          const existing = existingMilestones.get(r.def.id);
          // Skip if already recorded as complete OR manually overridden
          if (existing?.completed) return false;
          if (existing?.manual) return false;
          return r.complete;
        })
        .map((r) => ({ id: r.def.id, completed: true, completedDate: r.date ?? today }));
      if (milestoneWrites.length > 0) {
        await db.milestones.bulkPut(milestoneWrites);
      }
    })().catch(() => {
      // Swallow — autosave failures aren't actionable for the user
    });
  }, [settings, badgeContext, milestoneContext]);

  return (
    <article className="space-y-24">
      <SectionLabel
        numeral="V"
        title="Milestones"
        kicker="every step from foundation to race day"
      />

      <JourneyMap context={milestoneContext} />

      <hr className="hairline" />

      <BadgeGrid context={badgeContext} />

      <hr className="hairline" />

      <StreakDisplay streaks={streaks} />
    </article>
  );
}
