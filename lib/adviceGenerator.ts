import { adviceRules, type AdviceRuleId } from "../data/adviceRules";
import { DIET_DAY_ORDER, type DietAdviceItem, type DietAnalysis, type DietDayId, type DietRecord } from "../types/diet";
import { isSweetDrink } from "./dietAnalyzer";

export function generateDietAdvice(record: DietRecord, analysis: DietAnalysis): DietAdviceItem[] {
  const selectedRules = new Map<AdviceRuleId, DietDayId[]>();

  addIf(selectedRules, "snack_frequency", analysis.overall.snackCount >= 4, daysWhere(analysis, (day) => day.snackCount >= 2));
  addIf(selectedRules, "sweet_drinks", analysis.overall.sweetDrinkCount > 0, daysWith(record, (event) => isSweetDrink(event)));
  addIf(selectedRules, "unknown_sugar", analysis.overall.sugarUnknownCount >= 2, daysWhere(analysis, (day) => day.sugarUnknownCount > 0));
  addIf(selectedRules, "bedtime_intake", analysis.overall.hasBedtimeIntake, daysWhere(analysis, (day) => day.hasBedtimeIntake));
  addIf(selectedRules, "grazing", analysis.overall.grazingCount > 0, daysWhere(analysis, (day) => day.grazingCount > 0));
  addIf(selectedRules, "short_interval", analysis.overall.shortIntervalCount > 0, daysWhere(analysis, (day) => day.shortIntervalCount > 0));
  addIf(selectedRules, "holiday_only", analysis.holidayRiskOnly, ["holiday"]);

  if (analysis.overall.riskLevel === "high") {
    addIf(selectedRules, "high_risk", true, [analysis.highestRiskDayId]);
  } else if (analysis.overall.riskLevel === "medium") {
    addIf(selectedRules, "medium_risk", true, [analysis.highestRiskDayId]);
  } else {
    addIf(selectedRules, "keep_balance", true, []);
  }

  return [...selectedRules.entries()]
    .map(([ruleId, relatedDayIds]) => ({
      ...adviceRules[ruleId],
      relatedDayIds,
    }))
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 6);
}

function addIf(rules: Map<AdviceRuleId, DietDayId[]>, ruleId: AdviceRuleId, condition: boolean, relatedDayIds: DietDayId[]) {
  if (!condition) return;
  rules.set(ruleId, relatedDayIds);
}

function daysWhere(
  analysis: DietAnalysis,
  predicate: (day: DietAnalysis["daySummaries"][DietDayId]) => boolean,
): DietDayId[] {
  return DIET_DAY_ORDER.filter((dayId) => predicate(analysis.daySummaries[dayId]));
}

function daysWith(record: DietRecord, predicate: (event: DietRecord[DietDayId][number]) => boolean): DietDayId[] {
  return DIET_DAY_ORDER.filter((dayId) => record[dayId].some(predicate));
}
