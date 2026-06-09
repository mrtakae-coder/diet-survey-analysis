import CheckCircle2 from "lucide-react/dist/esm/icons/check-circle-2.js";
import Lightbulb from "lucide-react/dist/esm/icons/lightbulb.js";
import { DIET_DAY_META, type DietAdviceItem, type DietAnalysis } from "../../types/diet";
import { riskLevelLabel } from "../../lib/dietAnalyzer";
import { Card } from "../ui/Card";

interface DietAdvicePanelProps {
  advice: DietAdviceItem[];
  analysis: DietAnalysis;
  compact?: boolean;
}

export function DietAdvicePanel({ advice, analysis, compact = false }: DietAdvicePanelProps) {
  return (
    <section className={compact ? "advice-panel compact" : "advice-panel"}>
      {!compact && (
        <Card className="advice-header-card">
          <p className="eyebrow">Advice</p>
          <h2>今日からできる改善アドバイス</h2>
          <p>
            食習慣リスクは{riskLevelLabel(analysis.overall.riskLevel)}です。無理に全部変えず、取り組みやすいポイントから一つずつ整えていきます。
          </p>
        </Card>
      )}

      {analysis.riskPoints.length > 0 && (
        <Card className="advice-header-card">
          <p className="eyebrow">Risk points</p>
          <h2>今回のリスクポイント</h2>
          <p>{analysis.riskPoints.join("。")}。</p>
        </Card>
      )}

      <div className="advice-list">
        {advice.length === 0 ? (
          <Card className="empty-advice-card">
            <span className="advice-icon">
              <CheckCircle2 size={19} aria-hidden="true" />
            </span>
            <div>
              <h3>大きなリスクポイントは少なめです</h3>
              <p>今のリズムを続けながら、甘い飲み物や就寝前の飲食が増えないように見守りましょう。</p>
            </div>
          </Card>
        ) : (
          advice.map((item) => (
            <Card key={item.id} className="advice-card">
              <span className="advice-icon">
                <Lightbulb size={19} aria-hidden="true" />
              </span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                {item.relatedDayIds && item.relatedDayIds.length > 0 && (
                  <p>
                    関連日: {item.relatedDayIds.map((dayId) => DIET_DAY_META[dayId].label).join("、")}
                  </p>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </section>
  );
}
