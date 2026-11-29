import { Bus } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy-900 to-navy-700 px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2 text-white">
          <Bus className="h-7 w-7" />
          <span className="text-xl font-semibold">Morocco Mobility Simulator</span>
        </Link>
        <div className="card p-7">
          <h1 className="text-xl font-semibold text-navy-900">{title}</h1>
          <p className="mb-5 mt-1 text-sm text-slate-500">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
