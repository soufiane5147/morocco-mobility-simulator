import type { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: string;
  hint?: string;
  icon?: LucideIcon;
  tone?: "default" | "good" | "bad";
}

const TONES = {
  default: "text-navy-900",
  good: "text-emerald-700",
  bad: "text-red-700",
};

export default function KpiCard({ label, value, hint, icon: Icon, tone = "default" }: Props) {
  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {Icon && (
          <span className="rounded-lg bg-brand-50 p-2 text-brand-600">
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <p className={`mt-2 text-2xl font-semibold ${TONES[tone]}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
