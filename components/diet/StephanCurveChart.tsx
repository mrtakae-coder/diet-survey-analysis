import { useMemo } from "react";
import { generateStephanCurve } from "../../lib/stephanCurve";
import { formatMinutesAsTime } from "../../lib/dietAnalyzer";
import type { DietDayId, DietEvent } from "../../types/diet";

interface StephanCurveChartProps {
  dayId: DietDayId;
  events: DietEvent[];
  compact?: boolean;
  showNote?: boolean;
}

const chart = {
  width: 960,
  height: 380,
  left: 54,
  right: 24,
  top: 24,
  bottom: 52,
  minPh: 4.5,
  maxPh: 7.5,
};

export function StephanCurveChart({ events, compact = false, showNote = true }: StephanCurveChartProps) {
  const curve = useMemo(() => generateStephanCurve(events), [events]);
  const innerWidth = chart.width - chart.left - chart.right;
  const innerHeight = chart.height - chart.top - chart.bottom;

  const x = (minute: number) => chart.left + (minute / 1440) * innerWidth;
  const y = (pH: number) => chart.top + ((chart.maxPh - pH) / (chart.maxPh - chart.minPh)) * innerHeight;
  const pathData = curve.points.map((point, index) => `${index === 0 ? "M" : "L"} ${x(point.minute)} ${y(point.pH)}`).join(" ");

  const hourTicks = compact ? [0, 360, 720, 1080, 1440] : [0, 180, 360, 540, 720, 900, 1080, 1260, 1440];
  const phTicks = [7.0, 6.5, 6.0, 5.5, 5.0];

  return (
    <div className="stephan-chart">
      <svg viewBox={`0 0 ${chart.width} ${chart.height}`} role="img" aria-label="簡易ステファンカーブ">
        <rect x={chart.left} y={chart.top} width={innerWidth} height={innerHeight} rx="0" className="chart-bg" />

        {phTicks.map((tick) => (
          <g key={tick}>
            <line x1={chart.left} x2={chart.width - chart.right} y1={y(tick)} y2={y(tick)} className="grid-line" />
            <text x={chart.left - 12} y={y(tick) + 5} textAnchor="end" className="axis-label">
              {tick.toFixed(1)}
            </text>
          </g>
        ))}

        <line x1={chart.left} x2={chart.width - chart.right} y1={y(curve.criticalPh)} y2={y(curve.criticalPh)} className="critical-line" />
        <text x={chart.width - chart.right - 8} y={y(curve.criticalPh) - 8} textAnchor="end" className="critical-label">
          臨界pH 5.5
        </text>

        {hourTicks.map((tick) => (
          <g key={tick}>
            <line x1={x(tick)} x2={x(tick)} y1={chart.top} y2={chart.height - chart.bottom} className="grid-line vertical" />
            <text x={x(tick)} y={chart.height - 18} textAnchor="middle" className="axis-label">
              {formatMinutesAsTime(Math.min(1439, tick))}
            </text>
          </g>
        ))}

        {curve.markers.map((marker, index) => (
          <g key={marker.eventId}>
            <line x1={x(marker.minute)} x2={x(marker.minute)} y1={chart.top} y2={chart.height - chart.bottom} className="event-marker" />
            {!compact && index % 2 === 0 && (
              <text x={x(marker.minute)} y={chart.top + 16} textAnchor="middle" className="marker-label">
                {formatMinutesAsTime(marker.minute)}
              </text>
            )}
          </g>
        ))}

        <path d={pathData} fill="none" className="curve-line" />
        <line x1={chart.left} x2={chart.width - chart.right} y1={y(curve.baselinePh)} y2={y(curve.baselinePh)} className="baseline-line" />

        <text x={chart.left - 38} y={chart.top + 8} className="axis-title">
          pH
        </text>
        <text x={chart.width - chart.right} y={chart.height - 2} textAnchor="end" className="axis-title">
          時間
        </text>
      </svg>

      {showNote && <p className="chart-note">これは実測値ではなく、食習慣説明用のイメージ図です。</p>}
    </div>
  );
}
