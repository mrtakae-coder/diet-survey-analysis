import { DIET_DAY_META, DIET_DAY_ORDER, type DietDayId, type DietDaySummary } from "../../types/diet";
import { riskLevelLabel } from "../../lib/dietAnalyzer";

interface DietDayTabsProps {
  activeDay: DietDayId;
  onChange: (dayId: DietDayId) => void;
  summaries?: Record<DietDayId, DietDaySummary>;
}

export function DietDayTabs({ activeDay, onChange, summaries }: DietDayTabsProps) {
  return (
    <div className="day-tabs" role="tablist" aria-label="記録日">
      {DIET_DAY_ORDER.map((dayId) => {
        const meta = DIET_DAY_META[dayId];
        const summary = summaries?.[dayId];
        return (
          <button
            key={dayId}
            className={activeDay === dayId ? "day-tab is-active" : "day-tab"}
            type="button"
            role="tab"
            aria-selected={activeDay === dayId}
            onClick={() => onChange(dayId)}
          >
            <span>{meta.label}</span>
            {summary && summary.totalCount > 0 && (
              <span className={`risk-pill risk-${summary.riskLevel}`}>リスク {riskLevelLabel(summary.riskLevel)}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
