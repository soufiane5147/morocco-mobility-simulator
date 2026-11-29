import type { DataStatus } from "../types";

const STYLES: Record<DataStatus, { label: string; cls: string; title: string }> = {
  official: {
    label: "Official",
    cls: "bg-emerald-100 text-emerald-800",
    title: "Published by an official body",
  },
  estimate: {
    label: "Estimate",
    cls: "bg-amber-100 text-amber-800",
    title: "Approximate value, needs verification",
  },
  demo: {
    label: "Demo",
    cls: "bg-rose-100 text-rose-800",
    title: "Placeholder for demonstration, not real data",
  },
  user: {
    label: "User",
    cls: "bg-sky-100 text-sky-800",
    title: "Entered by the user",
  },
};

export default function DataBadge({ status }: { status: DataStatus }) {
  const s = STYLES[status];
  return (
    <span
      title={s.title}
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${s.cls}`}
    >
      {s.label}
    </span>
  );
}
