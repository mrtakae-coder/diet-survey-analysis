import Trash2 from "lucide-react/dist/esm/icons/trash-2.js";
import {
  EVENT_KIND_LABELS,
  INTAKE_STYLE_LABELS,
  SUGAR_STATUS_LABELS,
  type DietEvent,
  type DietEventKind,
  type IntakeStyle,
  type SugarStatus,
} from "../../types/diet";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { dietEventElementId } from "./dietElementIds";

interface DietEventCardProps {
  event: DietEvent;
  index: number;
  onChange: (event: DietEvent) => void;
  onDelete: (id: string) => void;
}

const kindOptions = Object.entries(EVENT_KIND_LABELS).map(([value, label]) => ({ value: value as DietEventKind, label }));
const sugarOptions = Object.entries(SUGAR_STATUS_LABELS).map(([value, label]) => ({ value: value as SugarStatus, label }));
const intakeOptions = Object.entries(INTAKE_STYLE_LABELS).map(([value, label]) => ({ value: value as IntakeStyle, label }));

export function DietEventCard({ event, index, onChange, onDelete }: DietEventCardProps) {
  const updateEvent = <Key extends keyof DietEvent>(key: Key, value: DietEvent[Key]) => {
    onChange({ ...event, [key]: value });
  };

  return (
    <Card className="event-card" id={dietEventElementId(event.id)}>
      <div className="event-card-header">
        <div>
          <p className="event-index">飲食 {index + 1}</p>
          <strong>{event.time || "時間未入力"}</strong>
          {event.content && <span className="event-header-content">{event.content}</span>}
        </div>
        <Button variant="ghost" size="sm" onClick={() => onDelete(event.id)} title="削除">
          <Trash2 size={17} aria-hidden="true" />
          削除
        </Button>
      </div>

      <div className="event-form-grid">
        <Input label="時間" type="time" value={event.time} onChange={(e) => updateEvent("time", e.target.value)} />
        <Input label="摂取内容" value={event.content} onChange={(e) => updateEvent("content", e.target.value)} placeholder="例：朝食、ジュース、菓子パン" />
        <Select label="種類" value={event.kind} options={kindOptions} onChange={(e) => updateEvent("kind", e.target.value as DietEventKind)} />
        <Select label="砂糖" value={event.sugar} options={sugarOptions} onChange={(e) => updateEvent("sugar", e.target.value as SugarStatus)} />
        <Select label="摂取方法" value={event.intakeStyle} options={intakeOptions} onChange={(e) => updateEvent("intakeStyle", e.target.value as IntakeStyle)} />
        <label className="toggle-field">
          <input type="checkbox" checked={event.bedtime} onChange={(e) => updateEvent("bedtime", e.target.checked)} />
          <span>就寝前飲食に該当</span>
        </label>
      </div>

      <label className="field">
        <span>メモ</span>
        <textarea value={event.memo ?? ""} onChange={(e) => updateEvent("memo", e.target.value)} placeholder="任意" />
      </label>
    </Card>
  );
}
