import { useEffect, useState } from "react";

import type { DataStatus } from "../types";
import DataBadge from "./DataBadge";

interface Props {
  id: string;
  label: string;
  unit: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  hint?: string;
  badge?: DataStatus;
}

export default function NumberField({ id, label, unit, value, onChange, min, max, hint, badge }: Props) {
  const [text, setText] = useState(String(value));

  // Sync when the value changes from outside (e.g. a city prefill).
  useEffect(() => {
    setText((t) => (t.trim() !== "" && Number(t) === value ? t : String(value)));
  }, [value]);

  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label} <span className="font-normal text-slate-400">({unit})</span>
        </label>
        {badge && <DataBadge status={badge} />}
      </div>
      <input
        id={id}
        type="number"
        step="any"
        inputMode="decimal"
        min={min}
        max={max}
        className="input"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          const n = Number(e.target.value);
          if (e.target.value.trim() !== "" && Number.isFinite(n)) onChange(n);
        }}
        onBlur={() => setText(String(value))}
      />
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
