import { DIET_DAY_META, EVENT_KIND_LABELS, SUGAR_STATUS_LABELS, type DietDayId, type DietEvent, type DietRecord } from "../../types/diet";
import { sortDietEvents } from "../../lib/dietAnalyzer";
import { Card } from "../ui/Card";

interface DietRecordedOverviewProps {
  record: DietRecord;
  activeDay: DietDayId;
  onSelectEvent: (event: DietEvent) => void;
}

export function DietRecordedOverview({ record, activeDay, onSelectEvent }: DietRecordedOverviewProps) {
  const events = sortDietEvents(record[activeDay]);

  return (
    <Card className="record-overview">
      <div className="record-overview-header">
        <div>
          <p className="eyebrow">記録済み</p>
          <h3>{DIET_DAY_META[activeDay].label}</h3>
        </div>
        <strong>{events.length}</strong>
      </div>

      {events.length === 0 ? (
        <p className="record-overview-empty">まだ飲食記録がありません。</p>
      ) : (
        <ul className="record-overview-list" aria-label={`${DIET_DAY_META[activeDay].label}の記録済み飲食`}>
          {events.map((event) => (
            <li key={event.id}>
              <button type="button" onClick={() => onSelectEvent(event)}>
                <time>{event.time || "--:--"}</time>
                <span>
                  <strong>{event.content || EVENT_KIND_LABELS[event.kind]}</strong>
                  <em>
                    {EVENT_KIND_LABELS[event.kind]} / 砂糖{SUGAR_STATUS_LABELS[event.sugar]}
                  </em>
                </span>
                {(event.intakeStyle === "grazing" || event.bedtime) && <small>{event.bedtime ? "就寝前" : "だらだら"}</small>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
