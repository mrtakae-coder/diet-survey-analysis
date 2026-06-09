import { isSweetDrink, parseTimeToMinutes, sortDietEvents } from "./dietAnalyzer";
import type { DietEvent } from "../types/diet";

export interface StephanCurvePoint {
  minute: number;
  pH: number;
}

export interface StephanCurveMarker {
  eventId: string;
  minute: number;
  label: string;
  minPh: number;
  recoveryMinutes: number;
}

export interface StephanCurve {
  points: StephanCurvePoint[];
  markers: StephanCurveMarker[];
  baselinePh: number;
  criticalPh: number;
}

export interface StephanCurveSummary {
  eventCount: number;
  acidAttackCount: number;
  estimatedCriticalMinutes: number;
  lowestPh: number;
  hasLongAcidExposure: boolean;
}

const BASELINE_PH = 7.0;
const CRITICAL_PH = 5.5;
const DAY_END_MINUTE = 24 * 60;
const POINT_INTERVAL_MINUTES = 10;

export function generateStephanCurve(events: DietEvent[]): StephanCurve {
  const validEvents = sortDietEvents(events).filter((event) => parseTimeToMinutes(event.time) !== null);
  const markers = validEvents.map((event) => {
    const impact = calculateEventAcidImpact(event);
    return {
      eventId: event.id,
      minute: parseTimeToMinutes(event.time) ?? 0,
      label: event.content || "飲食",
      minPh: impact.minPh,
      recoveryMinutes: impact.recoveryMinutes,
    };
  });

  const points: StephanCurvePoint[] = [];
  for (let minute = 0; minute <= DAY_END_MINUTE; minute += POINT_INTERVAL_MINUTES) {
    points.push({
      minute,
      pH: Number(calculatePhAtMinute(minute, validEvents).toFixed(2)),
    });
  }

  return {
    points,
    markers,
    baselinePh: BASELINE_PH,
    criticalPh: CRITICAL_PH,
  };
}

export function summarizeStephanCurve(events: DietEvent[]): StephanCurveSummary {
  const curve = generateStephanCurve(events);
  const eventCount = curve.markers.length;
  const acidAttackCount = curve.markers.filter((marker) => marker.minPh < CRITICAL_PH).length;
  const belowCriticalPoints = curve.points.filter((point) => point.pH < CRITICAL_PH).length;
  const estimatedCriticalMinutes = belowCriticalPoints * POINT_INTERVAL_MINUTES;
  const lowestPh = curve.points.reduce((lowest, point) => Math.min(lowest, point.pH), BASELINE_PH);

  return {
    eventCount,
    acidAttackCount,
    estimatedCriticalMinutes,
    lowestPh: Number(lowestPh.toFixed(1)),
    hasLongAcidExposure: estimatedCriticalMinutes >= 90,
  };
}

function calculatePhAtMinute(minute: number, events: DietEvent[]): number {
  return events.reduce((currentPh, event) => {
    const eventMinute = parseTimeToMinutes(event.time);
    if (eventMinute === null || minute < eventMinute) return currentPh;

    const impact = calculateEventAcidImpact(event);
    const elapsed = minute - eventMinute;
    if (elapsed > impact.recoveryMinutes) return currentPh;

    const eventPh = eventPhAtElapsed(elapsed, impact.minPh, impact.recoveryMinutes);
    return Math.min(currentPh, eventPh);
  }, BASELINE_PH);
}

function eventPhAtElapsed(elapsedMinutes: number, minPh: number, recoveryMinutes: number): number {
  const dropMinutes = 10;
  if (elapsedMinutes <= dropMinutes) {
    const progress = elapsedMinutes / dropMinutes;
    return BASELINE_PH - (BASELINE_PH - minPh) * easeOut(progress);
  }

  const recoveryProgress = (elapsedMinutes - dropMinutes) / Math.max(1, recoveryMinutes - dropMinutes);
  return minPh + (BASELINE_PH - minPh) * easeInOut(Math.min(1, recoveryProgress));
}

function calculateEventAcidImpact(event: DietEvent): { minPh: number; recoveryMinutes: number } {
  let minPh = 5.9;
  let recoveryMinutes = 45;

  if (event.kind === "meal") {
    minPh = 5.7;
    recoveryMinutes = 50;
  }

  if (event.kind === "snack") {
    minPh = 5.4;
    recoveryMinutes = 55;
  }

  if (event.kind === "drink") {
    minPh = 5.8;
    recoveryMinutes = 45;
  }

  if (event.sugar === "yes") {
    minPh -= 0.55;
    recoveryMinutes += 20;
  }

  if (event.sugar === "unknown") {
    minPh -= 0.25;
    recoveryMinutes += 10;
  }

  if (isSweetDrink(event)) {
    minPh -= 0.25;
    recoveryMinutes += 20;
  }

  if (event.intakeStyle === "grazing") {
    minPh -= 0.2;
    recoveryMinutes += 45;
  }

  if (event.bedtime) {
    recoveryMinutes += 20;
  }

  return {
    minPh: Math.max(4.7, Number(minPh.toFixed(2))),
    recoveryMinutes: Math.min(130, Math.max(30, recoveryMinutes)),
  };
}

function easeOut(progress: number): number {
  return 1 - Math.pow(1 - progress, 2);
}

function easeInOut(progress: number): number {
  return progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
}
