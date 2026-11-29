import { BarChart3, Bus, Database, Map, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

const FEATURES = [
  {
    icon: Map,
    title: "Explore Moroccan cities",
    text: "Select a pilot city on an interactive map and see its population and transport data, each labelled by origin.",
  },
  {
    icon: Bus,
    title: "Three scenarios, one click",
    text: "S0 baseline, S1 moderate and S2 ambitious electrification, plus your own custom scenario with every parameter editable.",
  },
  {
    icon: BarChart3,
    title: "Energy, cost and CO₂",
    text: "Energy, operating cost, investment and emissions are computed separately, with units and transparent formulas.",
  },
  {
    icon: Database,
    title: "Save and compare",
    text: "Keep a private history of simulations and compare scenarios across runs with charts and tables.",
  },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-navy-900 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2 font-semibold">
            <Bus className="h-6 w-6 text-emerald-400" /> Morocco Mobility Simulator
          </div>
          <nav className="flex items-center gap-3 text-sm">
            {user ? (
              <Link to="/dashboard" className="btn bg-white text-navy-900 hover:bg-slate-100">
                Open dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="px-3 py-2 hover:underline">
                  Log in
                </Link>
                <Link to="/register" className="btn bg-white text-navy-900 hover:bg-slate-100">
                  Get started
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="mx-auto max-w-6xl px-6 pb-20 pt-14">
          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Explore the electrification of public transport in Morocco
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-300">
            Build scenarios, compare energy use, costs and emissions, and keep a history of your
            simulations, city by city.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={user ? "/simulations/new" : "/register"} className="btn-primary">
              {user ? "New simulation" : "Create a free account"}
            </Link>
            <Link
              to={user ? "/map" : "/login"}
              className="btn border border-slate-500 text-white hover:bg-navy-800"
            >
              {user ? "Explore the map" : "Log in"}
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-semibold text-navy-900">What you can do</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card">
              <span className="inline-flex rounded-lg bg-brand-50 p-2 text-brand-600">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 font-semibold text-navy-900">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto flex max-w-6xl items-start gap-4 px-6 py-12">
          <ShieldCheck className="mt-1 h-6 w-6 shrink-0 text-brand-600" />
          <div>
            <h2 className="text-xl font-semibold text-navy-900">Transparent about its data</h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-600">
              This is an exploratory simulator, not a validated national digital twin. Every value is
              labelled <em>official</em>, <em>estimate</em>, <em>demo</em> or <em>user</em>. The pilot
              cities currently ship with demo fleet data that you should replace with operator figures
              before drawing conclusions.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        Morocco Mobility Simulator. Map data © OpenStreetMap contributors.
      </footer>
    </div>
  );
}
