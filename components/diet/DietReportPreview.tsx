import { DIET_DAY_META, DIET_DAY_ORDER, EVENT_KIND_LABELS, SUGAR_STATUS_LABELS, type DietAdviceItem, type DietAnalysis, type DietRecord } from "../../types/diet";
import { riskLevelLabel, sortDietEvents } from "../../lib/dietAnalyzer";
import { Card } from "../ui/Card";
import { DietAdvicePanel } from "./DietAdvicePanel";
import { DietRiskSummary } from "./DietRiskSummary";
import { StephanCurveComparison } from "./StephanCurveComparison";

interface DietReportPreviewProps {
  record: DietRecord;
  analysis: DietAnalysis;
  advice: DietAdviceItem[];
}

export function DietReportPreview({ record, analysis, advice }: DietReportPreviewProps) {
  return (
    <article className="report-preview">
      <section className="report-hero">
        <div>
          <p className="eyebrow">患者説明用レポート</p>
          <h2>食事アンケート分析</h2>
        </div>
        <div className={`report-risk risk-${analysis.overall.riskLevel}`}>
          <span>食習慣リスク</span>
          <strong>{riskLevelLabel(analysis.overall.riskLevel)}</strong>
        </div>
      </section>

      <section className="report-section">
        <div className="section-heading">
          <p>Summary</p>
          <h3>食事記録の要約</h3>
        </div>
        <DietRiskSummary analysis={analysis} compact />
      </section>

      <section className="report-section">
        <div className="section-heading">
          <p>Timeline</p>
          <h3>入力された飲食記録</h3>
        </div>
        <div className="report-day-grid">
          {DIET_DAY_ORDER.map((dayId) => (
            <Card key={dayId} className="report-day-card">
              <h4>{DIET_DAY_META[dayId].label}</h4>
              <ul>
                {sortDietEvents(record[dayId]).length === 0 ? (
                  <li className="muted">記録なし</li>
                ) : (
                  sortDietEvents(record[dayId]).map((event) => (
                    <li key={event.id}>
                      <span>{event.time}</span>
                      <strong>{event.content || EVENT_KIND_LABELS[event.kind]}</strong>
                      <em>
                        {EVENT_KIND_LABELS[event.kind]} / 砂糖{SUGAR_STATUS_LABELS[event.sugar]}
                      </em>
                    </li>
                  ))
                )}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      <section className="report-section">
        <div className="section-heading">
          <p>Stephan curve</p>
          <h3>3日間の簡易ステファンカーブ</h3>
        </div>
        <StephanCurveComparison record={record} analysis={analysis} compact />
      </section>

      <section className="report-section">
        <DietAdvicePanel advice={advice} analysis={analysis} compact />
      </section>
    </article>
  );
}
