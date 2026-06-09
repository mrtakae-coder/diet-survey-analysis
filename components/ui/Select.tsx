import type { SelectHTMLAttributes } from "react";
import { useId } from "react";

export interface SelectOption<Value extends string> {
  value: Value;
  label: string;
}

interface SelectProps<Value extends string> extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption<Value>[];
  value: Value;
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
}

export function Select<Value extends string>({ label, id, options, className = "", ...props }: SelectProps<Value>) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <label className={`field ${className}`.trim()} htmlFor={selectId}>
      <span>{label}</span>
      <select id={selectId} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
