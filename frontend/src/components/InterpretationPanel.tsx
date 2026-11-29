import { Lightbulb } from "lucide-react";

import type { ComparisonResult } from "../types";
import { interpret } from "../utils/interpret";

export default function InterpretationPanel({
  comparisons,
  periodYears,
}: {
  comparisons: ComparisonResult[];
  periodYears: number;
}) {
  if (comparisons.length === 0) return null;
  return (
    <section className="card">
      <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-navy-900">
        <Lightbulb className="h-4 w-4 text-amber-500" /> Interpretation
      </h2>
      <div className="grid gap-4 lg:grid-cols-2">
        {comparisons.map((c) => {
          const it = interpret(c, periodYears);
          return (
            <div key={`${c.a}|${c.b}`} className="rounded-lg bg-slate-50 p-4">
              <h3 className="mb-2 text-sm font-semibold text-navy-900">{it.title}</h3>
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                {it.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-slate-500">
        This text is generated from the numbers above. It is only as reliable as the inputs, and most defaults
        are demo values. CO₂ results are especially sensitive to the grid emission factor.
      </p>
    </section>
  );
}
