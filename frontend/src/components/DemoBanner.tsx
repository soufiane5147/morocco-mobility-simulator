import { Info } from "lucide-react";

export default function DemoBanner() {
  return (
    <div className="flex items-start gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        <strong>Exploratory simulator, not a validated national model.</strong> Fleet sizes, prices and
        emission factors are demo or user-defined assumptions unless labelled otherwise.
      </p>
    </div>
  );
}
