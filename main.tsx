import { StrictMode, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { useMemo, useState } from "react";
import Activity from "lucide-react/dist/esm/icons/activity.js";
import BarChart3 from "lucide-react/dist/esm/icons/bar-chart-3.js";
import ClipboardList from "lucide-react/dist/esm/icons/clipboard-list.js";
import FileText from "lucide-react/dist/esm/icons/file-text.js";
import Lightbulb from "lucide-react/dist/esm/icons/lightbulb.js";
import Printer from "lucide-react/dist/esm/icons/printer.js";
import { DietAdvicePanel } from "./components/diet/DietAdvicePanel";
import { DietReportPreview } from "./components/diet/DietReportPreview";
import { DietRiskSummary } from "./components/diet/DietRiskSummary";
import { DietTimelineInput } from "./components/diet/DietTimelineInput";
import { StephanCurveComparison } from "./components/diet/StephanCurveComparison";
import { Button } from "./components/ui/Button";
import { analyzeDietRecord } from "./lib/dietAnalyzer";
import { generateDietAdvice } from "./lib/adviceGenerator";
import { type DietDayId, type DietRecord } from "./types/diet";
import "./styles.css";

type AppView = "input" | "summary" | "curve" | "advice" | "report";
type IconComponent = ComponentType<{ size?: number | string; "aria-hidden"?: boolean | "true" | "false" }>;

const emptyRecord: DietRecord = {
  weekday1: [],
  weekday2: [],
  holiday: [],
};

const viewItems: Array<{ id: AppView; label: string; icon: IconComponent }> = [
  { id: "input", label: "入力", icon: ClipboardList },
  { id: "summary", label: "分析", icon: BarChart3 },
  { id: "curve", label: "カーブ", icon: Activity },
  { id: "advice", label: "アドバイス", icon: Lightbulb },
  { id: "report", label: "レポート", icon: FileText },
];

function App() {
  const [record, setRecord] = useState<DietRecord>(emptyRecord);
  const [activeView, setActiveView] = useState<AppView>("input");
  const [activeDay, setActiveDay] = useState<DietDayId>("weekday1");

  const analysis = useMemo(() => analyzeDietRecord(record), [record]);
  const advice = useMemo(() => generateDietAdvice(record, analysis), [record, analysis]);

  return (
    <div className="app-shell">
      <header className="app-header no-print">
        <div className="app-title-block">
          <p className="app-kicker">Dental diet survey</p>
          <h1>食事アンケート分析</h1>
        </div>
        <div className="header-actions">
          <Button variant="secondary" onClick={() => window.print()} title="印刷">
            <Printer size={18} aria-hidden="true" />
            印刷
          </Button>
        </div>
      </header>

      <nav className="view-tabs no-print" aria-label="画面切り替え">
        {viewItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={activeView === item.id ? "view-tab is-active" : "view-tab"}
              type="button"
              onClick={() => setActiveView(item.id)}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <main className="app-main">
        {activeView === "input" && (
          <DietTimelineInput record={record} activeDay={activeDay} onActiveDayChange={setActiveDay} onRecordChange={setRecord} />
        )}

        {activeView === "summary" && (
          <section className="screen-grid">
            <DietRiskSummary analysis={analysis} />
          </section>
        )}

        {activeView === "curve" && (
          <StephanCurveComparison record={record} analysis={analysis} />
        )}

        {activeView === "advice" && (
          <section className="screen-grid">
            <DietAdvicePanel advice={advice} analysis={analysis} />
          </section>
        )}

        {activeView === "report" && <DietReportPreview record={record} analysis={analysis} advice={advice} />}
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
