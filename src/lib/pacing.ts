import type { Settings } from './db';
import { IM703, parseTargetMinutes, fmtDuration } from './fmt';

const DEFAULT_T1_SEC = 4 * 60;
const DEFAULT_T2_SEC = 3 * 60;

export interface PacingPlan {
  finishSeconds: number;
  swim: SwimLegPlan;
  t1: TransitionPlan;
  bike: BikeLegPlan;
  t2: TransitionPlan;
  run: RunLegPlan;
}

export interface SwimLegPlan {
  totalSeconds: number;
  pacePer100mSeconds: number;
  pacePer100mLabel: string;
  sightingNote: string;
  cues: string[];
}

export interface TransitionPlan {
  label: 'T1' | 'T2';
  seconds: number;
  checklist: string[];
}

export interface BikeLegPlan {
  totalSeconds: number;
  avgMph: number;
  paceLabel: string;
  quarters: BikeQuarter[];
  cues: string[];
}

export interface BikeQuarter {
  id: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  milesFrom: number;
  milesTo: number;
  effortLabel: string;
  headline: string;
  strategy: string;
}

export interface RunLegPlan {
  totalSeconds: number;
  avgPacePerMileSec: number;
  avgPaceLabel: string;
  conservativeMiles: number;
  openMiles: number;
  cues: string[];
}

function makeSwim(targetSwimSec: number): SwimLegPlan {
  const pacePer100m = targetSwimSec > 0 ? (targetSwimSec / IM703.swimMeters) * 100 : 0;
  return {
    totalSeconds: targetSwimSec,
    pacePer100mSeconds: pacePer100m,
    pacePer100mLabel: pacePer100m > 0 ? `${fmtDuration(pacePer100m)}/100m` : '—',
    sightingNote: 'sight every 6–9 strokes · breathe bilaterally when chop allows',
    cues: [
      'start at the back-outside; let the fast group go',
      'first 200m: relax and find your stroke',
      'count breaths to stay calm',
      'pick a landmark above the buoy — water level is unreliable',
    ],
  };
}

function makeT1(seconds = DEFAULT_T1_SEC): TransitionPlan {
  return {
    label: 'T1',
    seconds,
    checklist: [
      'goggles + cap into the wetsuit sleeve',
      'wetsuit off — strip to the waist running, finish at the bike',
      'helmet on FIRST (before touching the bike — UCI rule)',
      'bike shoes on (or mount with them clipped in)',
      'race nutrition belt + sunglasses',
      'bike off the rack, walk to the mount line',
    ],
  };
}

function makeBike(targetBikeSec: number): BikeLegPlan {
  const hours = targetBikeSec > 0 ? targetBikeSec / 3600 : 0;
  const mph = hours > 0 ? IM703.bikeMiles / hours : 0;
  const quarterMiles = IM703.bikeMiles / 4;

  const quarters: BikeQuarter[] = [
    {
      id: 'Q1',
      milesFrom: 0,
      milesTo: Math.round(quarterMiles),
      effortLabel: 'stay disciplined',
      headline: "don't be a hero",
      strategy:
        'first 14 miles set the tone. Sit below threshold, easy on climbs, no surges to pass. The bike is the #1 race-day risk — undercook it on purpose.',
    },
    {
      id: 'Q2',
      milesFrom: Math.round(quarterMiles),
      milesTo: Math.round(quarterMiles * 2),
      effortLabel: 'settle in',
      headline: 'find your rhythm',
      strategy:
        'breathing should be steady, conversational-plus. Lock the cadence (75–90 rpm). Take a real food block here — your run starts in metabolism now.',
    },
    {
      id: 'Q3',
      milesFrom: Math.round(quarterMiles * 2),
      milesTo: Math.round(quarterMiles * 3),
      effortLabel: 'hold the line',
      headline: 'this is where races break',
      strategy:
        'effort drifts up here without you noticing. Recheck cadence and HR every 5 minutes. Keep eating — the legs you save here become the run.',
    },
    {
      id: 'Q4',
      milesFrom: Math.round(quarterMiles * 3),
      milesTo: IM703.bikeMiles,
      effortLabel: 'save the legs',
      headline: 'leave T2 with legs to spend',
      strategy:
        'spin easy on descents, soft-pedal the last 2 miles. You should arrive at T2 wanting more, not desperate. Stand and stretch the last 200m.',
    },
  ];

  return {
    totalSeconds: targetBikeSec,
    avgMph: mph,
    paceLabel: mph > 0 ? `${mph.toFixed(1)} mph` : '—',
    quarters,
    cues: [
      `goal average ${mph.toFixed(1)} mph across ${IM703.bikeMiles} mi`,
      'eat every 20 min · drink every 15 min',
      'aero on flats and false-flats; sit up on real climbs',
      'pass on the right of the white line, never the left',
    ],
  };
}

function makeT2(seconds = DEFAULT_T2_SEC): TransitionPlan {
  return {
    label: 'T2',
    seconds,
    checklist: [
      'rack the bike — same spot, same direction',
      'helmet off (after the bike is racked)',
      'cycling shoes off, run shoes on',
      'race belt + visor on',
      'run out — first mile is on legs that just got off a bike',
    ],
  };
}

function makeRun(targetRunSec: number): RunLegPlan {
  const pacePerMileSec = targetRunSec > 0 ? targetRunSec / IM703.runMiles : 0;
  return {
    totalSeconds: targetRunSec,
    avgPacePerMileSec: pacePerMileSec,
    avgPaceLabel: pacePerMileSec > 0 ? `${fmtDuration(pacePerMileSec)}/mi` : '—',
    conservativeMiles: 3,
    openMiles: 3,
    cues: [
      'first 3 miles: 15–20s/mi SLOWER than goal — let the legs come back',
      'middle 7 miles: settle to goal pace, run cup-to-cup at aid stations',
      'final 3 miles: open up if anything is left, but never blow up early',
      'cool every aid station — sponge, ice down the front of your shirt',
    ],
  };
}

export function buildPacingPlan(settings: Settings | null): PacingPlan | null {
  if (!settings) return null;
  const swimSec = parseTargetMinutes(settings.swimTarget) * 60;
  const bikeSec = parseTargetMinutes(settings.bikeTarget) * 60;
  const runSec = parseTargetMinutes(settings.runTarget) * 60;
  const t1 = makeT1();
  const t2 = makeT2();
  return {
    finishSeconds: swimSec + t1.seconds + bikeSec + t2.seconds + runSec,
    swim: makeSwim(swimSec),
    t1,
    bike: makeBike(bikeSec),
    t2,
    run: makeRun(runSec),
  };
}
