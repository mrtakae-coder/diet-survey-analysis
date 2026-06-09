import {
  DIET_DAY_META,
  DIET_DAY_ORDER,
  type DietAnalysis,
  type DietDayId,
  type DietDaySummary,
  type DietEvent,
  type DietOverallSummary,
  type DietRecord,
  type DietRiskLevel,
} from "../types/diet";

const SHORT_INTERVAL_MINUTES = 90;

export function analyzeDietRecord(record: DietRecord): DietAnalysis {
  const daySummaries = DIET_DAY_ORDER.reduce(
    (summaries, dayId) => {
      summaries[dayId] = analyzeDietDay(dayId, record[dayId] ?? []);
      return summaries;
    },
    {} as Record<DietDayId, DietDaySummary>,
  );

  const overall = summarizeOverall(daySummaries);
  const highestRiskDayId = DIET_DAY_ORDER.reduce((highest, dayId) => {
    const summary = daySummaries[dayId];
    return summary.riskScore > daySummaries[highest].riskScore ? dayId : highest;
  }, "weekday1" as DietDayId);

  const weekdayHighest = Math.max(daySummaries.weekday1.riskScore, daySummaries.weekday2.riskScore);
  const holidayRiskOnly = daySummaries.holiday.riskScore >= weekdayHighest + 8 && daySummaries.holiday.riskLevel !== "low";

  return {
    daySummaries,
    overall,
    highestRiskDayId,
    holidayRiskOnly,
    riskPoints: buildRiskPoints(overall, daySummaries, holidayRiskOnly),
  };
}

export function analyzeDietDay(dayId: DietDayId, events: DietEvent[]): DietDaySummary {
  const sortedEvents = sortDietEvents(events);
  const totalCount = sortedEvents.length;
  const mealCount = sortedEvents.filter((event) => event.kind === "meal").length;
  const snackCount = sortedEvents.filter((event) => event.kind === "snack").length;
  const drinkCount = sortedEvents.filter((event) => event.kind === "drink").length;
  const sugarCount = sortedEvents.filter((event) => event.sugar === "yes").length;
  const sugarUnknownCount = sortedEvents.filter((event) => event.sugar === "unknown").length;
  const sweetDrinkCount = sortedEvents.filter(isSweetDrink).length;
  const grazingCount = sortedEvents.filter((event) => event.intakeStyle === "grazing").length;
  const hasBedtimeIntake = sortedEvents.some((event) => event.bedtime);
  const shortIntervalCount = countShortIntervals(sortedEvents);
  const riskScore = calculateDayRiskScore({
    totalCount,
    snackCount,
    drinkCount,
    sugarCount,
    sugarUnknownCount,
    sweetDrinkCount,
    grazingCount,
    shortIntervalCount,
    hasBedtimeIntake,
  });

  return {
    dayId,
    totalCount,
    mealCount,
    snackCount,
    drinkCount,
    sugarCount,
    sugarUnknownCount,
    sweetDrinkCount,
    grazingCount,
    shortIntervalCount,
    hasBedtimeIntake,
    riskScore,
    riskLevel: riskLevelFromScore(riskScore),
  };
}

export function sortDietEvents(events: DietEvent[]): DietEvent[] {
  return [...events].sort((a, b) => {
    const aMinute = parseTimeToMinutes(a.time);
    const bMinute = parseTimeToMinutes(b.time);
    if (aMinute === null && bMinute === null) return 0;
    if (aMinute === null) return 1;
    if (bMinute === null) return -1;
    return aMinute - bMinute;
  });
}

export function parseTimeToMinutes(time: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (Number.isNaN(hours) || Number.isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null;
  }

  return hours * 60 + minutes;
}

export function formatMinutesAsTime(minute: number): string {
  const normalizedMinute = Math.max(0, Math.min(1439, Math.round(minute)));
  const hours = Math.floor(normalizedMinute / 60);
  const minutes = normalizedMinute % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function isSweetDrink(event: DietEvent): boolean {
  if (event.kind !== "drink") return false;
  if (event.sugar === "yes") return true;

  const content = event.content.toLowerCase();
  return [
    "ジュース",
    "炭酸",
    "スポーツドリンク",
    "乳酸菌飲料",
    "飲むヨーグルト",
    "加糖",
    "砂糖",
    "甘い",
    "缶コーヒー",
    "カフェオレ",
    "ミルクティー",
  ].some((keyword) => content.includes(keyword));
}

export function riskLevelLabel(level: DietRiskLevel): string {
  return {
    low: "低",
    medium: "中",
    high: "高",
  }[level];
}

function summarizeOverall(daySummaries: Record<DietDayId, DietDaySummary>): DietOverallSummary {
  const summaries = DIET_DAY_ORDER.map((dayId) => daySummaries[dayId]);
  const totalScore = summaries.reduce((sum, summary) => sum + summary.riskScore, 0);
  const riskLevel = summaries.some((summary) => summary.riskLevel === "high")
    ? "high"
    : totalScore >= 36
      ? "medium"
      : "low";

  return {
    dayCount: summaries.length,
    totalCount: sumField(summaries, "totalCount"),
    mealCount: sumField(summaries, "mealCount"),
    snackCount: sumField(summaries, "snackCount"),
    drinkCount: sumField(summaries, "drinkCount"),
    sugarCount: sumField(summaries, "sugarCount"),
    sugarUnknownCount: sumField(summaries, "sugarUnknownCount"),
    sweetDrinkCount: sumField(summaries, "sweetDrinkCount"),
    grazingCount: sumField(summaries, "grazingCount"),
    shortIntervalCount: sumField(summaries, "shortIntervalCount"),
    hasBedtimeIntake: summaries.some((summary) => summary.hasBedtimeIntake),
    riskScore: totalScore,
    riskLevel,
  };
}

function sumField(summaries: DietDaySummary[], key: keyof Pick<DietDaySummary, "totalCount" | "mealCount" | "snackCount" | "drinkCount" | "sugarCount" | "sugarUnknownCount" | "sweetDrinkCount" | "grazingCount" | "shortIntervalCount">): number {
  return summaries.reduce((sum, summary) => sum + summary[key], 0);
}

function countShortIntervals(events: DietEvent[]): number {
  const eventMinutes = sortDietEvents(events)
    .map((event) => parseTimeToMinutes(event.time))
    .filter((minute): minute is number => minute !== null);

  return eventMinutes.reduce((count, minute, index) => {
    if (index === 0) return count;
    return minute - eventMinutes[index - 1] < SHORT_INTERVAL_MINUTES ? count + 1 : count;
  }, 0);
}

function calculateDayRiskScore(summary: {
  totalCount: number;
  snackCount: number;
  drinkCount: number;
  sugarCount: number;
  sugarUnknownCount: number;
  sweetDrinkCount: number;
  grazingCount: number;
  shortIntervalCount: number;
  hasBedtimeIntake: boolean;
}): number {
  let score = 0;
  score += Math.max(0, summary.totalCount - 4) * 3;
  score += Math.max(0, summary.snackCount - 1) * 6;
  score += Math.max(0, summary.drinkCount - 3) * 2;
  score += summary.sugarCount * 7;
  score += summary.sugarUnknownCount * 3;
  score += summary.sweetDrinkCount * 6;
  score += summary.grazingCount * 9;
  score += summary.shortIntervalCount * 5;
  if (summary.hasBedtimeIntake) score += 10;
  return score;
}

function riskLevelFromScore(score: number): DietRiskLevel {
  if (score >= 28) return "high";
  if (score >= 12) return "medium";
  return "low";
}

function buildRiskPoints(
  overall: DietOverallSummary,
  daySummaries: Record<DietDayId, DietDaySummary>,
  holidayRiskOnly: boolean,
): string[] {
  const points: string[] = [];
  if (overall.snackCount >= 4) points.push("間食の回数が多めです");
  if (overall.sweetDrinkCount > 0) points.push("甘い飲み物が含まれています");
  if (overall.sugarUnknownCount >= 2) points.push("砂糖の有無が不明なものがあります");
  if (overall.grazingCount > 0) points.push("だらだら摂取が見られます");
  if (overall.hasBedtimeIntake) points.push("就寝前の飲食があります");
  if (overall.shortIntervalCount > 0) points.push("飲食の間隔が短いところがあります");
  if (holidayRiskOnly) points.push(`${DIET_DAY_META.holiday.label}だけリスクが高めです`);

  if (points.length === 0 && Object.values(daySummaries).some((summary) => summary.totalCount > 0)) {
    points.push("大きく気になる習慣は少なく、今のリズムを維持しやすい記録です");
  }

  return points;
}
