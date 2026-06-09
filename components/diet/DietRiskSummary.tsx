import type { ReactNode } from "react";
import Activity from "lucide-react/dist/esm/icons/activity.js";
import Moon from "lucide-react/dist/esm/icons/moon.js";
import Timer from "lucide-react/dist/esm/icons/timer.js";
import Utensils from "lucide-react/dist/esm/icons/utensils.js";
import { DIET_DAY_META, DIET_DAY_ORDER, type DietAnalysis, type DietDaySummary } from "../../types/diet";
import { riskLevelLabel } from "../../lib/dietAnalyzer";
import { Card } from "../ui/Card";

interface DietRiskSummaryProps {
  analysis: DietAnalysis;
  compact?: boolean;
}

export function DietRiskSummary({ analysis, compact = false }: DietRiskSummaryProps) {
  return (
    <div className={compact ? "summary-panel compact" : "summary-panel"}>
      <Card className="overall-risk-card">
        <div className="risk-score-layout">
          <div>
            <p className="eyebrow">食習慣リスク</p>
            <h2>{riskLevelLabel(analysis.overall.riskLevel)}</h2>
          </div>
          <span className={`risk-badge risk-${analysis.overall.riskLevel}`}>{riskLevelLabel(analysis.overall.riskLevel)}</span>
        </div>
        <div className="risk-meter" aria-hidden="true">
          <span className={`meter-fill risk-${analysis.overall.riskLevel}`} />
        </div>
      </Card>

      <div className="metric-grid">
        <MetricCard label="飲食回数" value={analysis.overall.totalCount} icon={<Utensils size={18} aria-hidden="true" />} />
        <MetricCard label="間食回数" value={analysis.overall.snackCount} />
        <MetricCard label="飲み物回数" value={analysis.overall.drinkCount} />
        <MetricCard label="砂糖あり回数" value={analysis.overall.sugarCount} />
        <MetricCard label="砂糖不明回数" value={analysis.overall.sugarUnknownCount} />
        <MetricCard label="だらだら摂取回数" value={analysis.overall.grazingCount} icon={<Timer size={18} aria-hidden="true" />} />
        <MetricCard label="就寝前飲食" value={analysis.overall.hasBedtimeIntake ? "あり" : "なし"} icon={<Moon size={18} aria-hidden="true" />} />
        <MetricCard label="短い食事間隔" value={analysis.overall.shortIntervalCount} icon={<Activity size={18} aria-hidden="true" />} />
      </div>

      {!compact && (
        <div className="day-summary-grid">
          {DIET_DAY_ORDER.map((dayId) => (
            <DaySummaryCard key={dayId} summary={analysis.daySummaries[dayId]} />
          ))}
        </div>
      )}
    </div>
  );
}

function MetricCard({ label, value, icon }: { label: string; value: string | number; icon?: ReactNode }) {
  return (
    <Card className="metric-card">
      <div className="metric-label">
        {icon}
        <span>{label}</span>
      </div>
      <strong>{value}</strong>
    </Card>
  );
}

function DaySummaryCard({ summary }: { summary: DietDaySummary }) {
  return (
    <Card className="day-summary-card">
      <div className="day-summary-header">
        <h3>{DIET_DAY_META[summary.dayId].label}</h3>
        <span className={`risk-pill risk-${summary.riskLevel}`}>リスク {riskLevelLabel(summary.riskLevel)}</span>
      </div>
      <dl>
        <div>
          <dt>飲食</dt>
          <dd>{summary.totalCount}</dd>
        </div>
        <div>
          <dt>間食</dt>
          <dd>{summary.snackCount}</dd>
        </div>
        <div>
          <dt>砂糖あり</dt>
          <dd>{summary.sugarCount}</dd>
        </div>
        <div>
          <dt>就寝前</dt>
          <dd>{summary.hasBedtimeIntake ? "あり" : "なし"}</dd>
        </div>
      </dl>
    </Card>
  );
}
