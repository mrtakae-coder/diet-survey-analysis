export type DietDayId = "weekday1" | "weekday2" | "holiday";
export type DietEventKind = "meal" | "snack" | "drink" | "other";
export type SugarStatus = "yes" | "no" | "unknown";
export type IntakeStyle = "single" | "grazing";
export type DietRiskLevel = "low" | "medium" | "high";
export type DietAdviceCategory = "frequency" | "sugar" | "timing" | "habit" | "balance";

export interface DietEvent {
  id: string;
  time: string;
  content: string;
  kind: DietEventKind;
  sugar: SugarStatus;
  intakeStyle: IntakeStyle;
  bedtime: boolean;
  memo?: string;
}

export type DietRecord = Record<DietDayId, DietEvent[]>;

export interface DietDaySummary {
  dayId: DietDayId;
  totalCount: number;
  mealCount: number;
  snackCount: number;
  drinkCount: number;
  sugarCount: number;
  sugarUnknownCount: number;
  sweetDrinkCount: number;
  grazingCount: number;
  shortIntervalCount: number;
  hasBedtimeIntake: boolean;
  riskScore: number;
  riskLevel: DietRiskLevel;
}

export interface DietOverallSummary extends Omit<DietDaySummary, "dayId"> {
  dayCount: number;
}

export interface DietAnalysis {
  daySummaries: Record<DietDayId, DietDaySummary>;
  overall: DietOverallSummary;
  highestRiskDayId: DietDayId;
  holidayRiskOnly: boolean;
  riskPoints: string[];
}

export interface DietAdviceItem {
  id: string;
  title: string;
  body: string;
  priority: number;
  category: DietAdviceCategory;
  relatedDayIds?: DietDayId[];
}

export const DIET_DAY_ORDER: DietDayId[] = ["weekday1", "weekday2", "holiday"];

export const DIET_DAY_META: Record<DietDayId, { label: string; shortLabel: string; description: string }> = {
  weekday1: {
    label: "平日1日目",
    shortLabel: "平日1",
    description: "学校・仕事など通常の生活リズムの日",
  },
  weekday2: {
    label: "平日2日目",
    shortLabel: "平日2",
    description: "もう1日の平日記録",
  },
  holiday: {
    label: "休日",
    shortLabel: "休日",
    description: "外出や間食が増えやすい日",
  },
};

export const EVENT_KIND_LABELS: Record<DietEventKind, string> = {
  meal: "食事",
  snack: "間食",
  drink: "飲み物",
  other: "その他",
};

export const SUGAR_STATUS_LABELS: Record<SugarStatus, string> = {
  yes: "あり",
  no: "なし",
  unknown: "不明",
};

export const INTAKE_STYLE_LABELS: Record<IntakeStyle, string> = {
  single: "一度に摂取",
  grazing: "だらだら摂取",
};
