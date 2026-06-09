import { summarizeStephanCurve } from "../../lib/stephanCurve";
import { riskLevelLabel } from "../../lib/dietAnalyzer";
import { DIET_DAY_META, DIET_DAY_ORDER, type DietAnalysis, type DietDayId, type DietRecord } from "../../types/diet";
import { Card } from "../ui/Card";
import { StephanCurveChart } from "./StephanCurveChart";

interface StephanCurveComparisonProps {
  record: DietRecord;
  analysis: DietAnalysis;
  compact?: boolean;
}

export function StephanCurveComparison({ record, analysis, compact = false }: StephanCurveComparisonProps) {
  return (
    <section className={compact ? "curve-comparison compact" : "curve-comparison"}>
      {!compact && (
        <Card className="curve-guidance-card">
          <div>
            <p className="eyebrow">3-day Stephan curve</p>
            <h2>3日間のpHイメージ</h2>
          </div>
          <p>
            どの時間帯に口の中が酸性へ傾きやすいかを、平日2日と休日で比べて説明します。線が臨界pH 5.5を下回る時間が長いほど、歯が溶け始めやすい時間が続くイメージです。
          </p>
          <div className="curve-legend" aria-label="グラフ凡例">
            <span className="legend-line curve" />
            <span>pHのイメージ</span>
            <span className="legend-line critical" />
            <span>臨界pH 5.5</span>
            <span className="legend-line marker" />
            <span>飲食時間</span>
          </div>
        </Card>
      )}

      <div className="curve-day-grid">
        {DIET_DAY_ORDER.map((dayId) => (
          <CurveDayPanel
            key={dayId}
            dayId={dayId}
            record={record}
            analysis={analysis}
            emphasized={analysis.highestRiskDayId === dayId}
            compact={compact}
          />
        ))}
      </div>

      <p className="chart-note curve-common-note">これは実測値ではなく、食習慣説明用のイメージ図です。</p>
    </section>
  );
}

function CurveDayPanel({
  dayId,
  record,
  analysis,
  emphasized,
  compact,
}: {
  dayId: DietDayId;
  record: DietRecord;
  analysis: DietAnalysis;
  emphasized: boolean;
  compact: boolean;
}) {
  const summary = summarizeStephanCurve(record[dayId]);
  const daySummary = analysis.daySummaries[dayId];

  return (
    <Card className={emphasized ? "curve-day-card is-emphasized" : "curve-day-card"}>
      <div className="curve-day-header">
        <div>
          <p className="eyebrow">{emphasized ? "リスクが最も高い日" : "記録日"}</p>
          <h3>{DIET_DAY_META[dayId].label}</h3>
        </div>
        <span className={`risk-pill risk-${daySummary.riskLevel}`}>リスク {riskLevelLabel(daySummary.riskLevel)}</span>
      </div>

      <div className="curve-key-metrics">
        <CurveMetric label="飲食" value={`${summary.eventCount}回`} />
        <CurveMetric label="臨界pH未満" value={`約${summary.estimatedCriticalMinutes}分`} />
        <CurveMetric label="最低pH" value={summary.eventCount > 0 ? summary.lowestPh.toFixed(1) : "-"} />
      </div>

      <StephanCurveChart dayId={dayId} events={record[dayId]} compact={compact} showNote={false} />

      {summary.eventCount === 0 ? (
        <p className="curve-day-message">記録を入力すると、この日のpHイメージが表示されます。</p>
      ) : summary.hasLongAcidExposure ? (
        <p className="curve-day-message attention">低pHの時間が長めです。飲食の回数やだらだら摂取を一緒に確認します。</p>
      ) : (
        <p className="curve-day-message">飲食後にpHが下がり、時間をおいて戻る流れを確認できます。</p>
      )}
    </Card>
  );
}

function CurveMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
