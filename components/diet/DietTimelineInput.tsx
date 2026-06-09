import Plus from "lucide-react/dist/esm/icons/plus.js";
import { useMemo } from "react";
import { DIET_DAY_META, type DietDayId, type DietEvent, type DietRecord } from "../../types/diet";
import { sortDietEvents } from "../../lib/dietAnalyzer";
import { Button } from "../ui/Button";
import { DietDayTabs } from "./DietDayTabs";
import { DietEventCard } from "./DietEventCard";
import { DietRecordedOverview } from "./DietRecordedOverview";
import { dietEventElementId } from "./dietElementIds";

interface DietTimelineInputProps {
  record: DietRecord;
  activeDay: DietDayId;
  onActiveDayChange: (dayId: DietDayId) => void;
  onRecordChange: (record: DietRecord) => void;
}

export function DietTimelineInput({ record, activeDay, onActiveDayChange, onRecordChange }: DietTimelineInputProps) {
  const activeEvents = useMemo(() => sortDietEvents(record[activeDay]), [record, activeDay]);

  const updateDayEvents = (events: DietEvent[]) => {
    onRecordChange({
      ...record,
      [activeDay]: events,
    });
  };

  const addEvent = () => {
    const event = createDietEvent();
    updateDayEvents([...record[activeDay], event]);
    scrollToEvent(event.id);
  };

  const updateEvent = (updatedEvent: DietEvent) => {
    updateDayEvents(record[activeDay].map((event) => (event.id === updatedEvent.id ? updatedEvent : event)));
  };

  const deleteEvent = (eventId: string) => {
    updateDayEvents(record[activeDay].filter((event) => event.id !== eventId));
  };

  const selectEvent = (event: DietEvent) => {
    scrollToEvent(event.id);
  };

  return (
    <section className="screen-stack">
      <div className="input-toolbar">
        <div className="section-heading">
          <p>{DIET_DAY_META[activeDay].description}</p>
          <h2>食事記録入力</h2>
        </div>
        <DietDayTabs activeDay={activeDay} onChange={onActiveDayChange} />
        <Button onClick={addEvent}>
          <Plus size={18} aria-hidden="true" />
          飲食を追加
        </Button>
      </div>

      <div className="input-workspace">
        <div className="timeline-list">
          {activeEvents.length === 0 ? (
            <div className="empty-state">
              <p>「飲食を追加」から、紙のアンケートを見ながら時間順に入力できます。</p>
            </div>
          ) : (
            activeEvents.map((event, index) => (
              <DietEventCard key={event.id} event={event} index={index} onChange={updateEvent} onDelete={deleteEvent} />
            ))
          )}
        </div>

        <aside className="input-overview-panel no-print">
          <DietRecordedOverview record={record} activeDay={activeDay} onSelectEvent={selectEvent} />
        </aside>
      </div>
    </section>
  );
}

function createDietEvent(): DietEvent {
  return {
    id: createId(),
    time: "",
    content: "",
    kind: "meal",
    sugar: "unknown",
    intakeStyle: "single",
    bedtime: false,
    memo: "",
  };
}

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `diet-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function scrollToEvent(eventId: string) {
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      document.getElementById(dietEventElementId(eventId))?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  });
}
