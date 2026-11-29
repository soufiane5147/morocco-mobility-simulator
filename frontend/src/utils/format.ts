const nf = (digits: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: 0 });

export const formatNumber = (v: number, digits = 0): string => nf(digits).format(v);

export const formatPercent = (v: number, digits = 1): string => `${nf(digits).format(v)} %`;

/** Signed percent, e.g. "+3.2 %" / "-13.4 %". */
export const formatSignedPercent = (v: number, digits = 1): string =>
  `${v > 0 ? "+" : ""}${nf(digits).format(v)} %`;

/** MAD amounts, scaled: 1 234 567 → "1.23 M MAD". */
export function formatMad(v: number): string {
  const abs = Math.abs(v);
  if (abs >= 1e9) return `${nf(2).format(v / 1e9)} B MAD`;
  if (abs >= 1e6) return `${nf(2).format(v / 1e6)} M MAD`;
  if (abs >= 1e3) return `${nf(1).format(v / 1e3)} k MAD`;
  return `${nf(0).format(v)} MAD`;
}

/** Energy in kWh, scaled to MWh / GWh. */
export function formatEnergy(kwh: number): string {
  const abs = Math.abs(kwh);
  if (abs >= 1e6) return `${nf(2).format(kwh / 1e6)} GWh`;
  if (abs >= 1e3) return `${nf(1).format(kwh / 1e3)} MWh`;
  return `${nf(0).format(kwh)} kWh`;
}

export function formatTonnes(t: number): string {
  return Math.abs(t) >= 1000 ? `${nf(2).format(t / 1000)} kt CO₂` : `${nf(0).format(t)} t CO₂`;
}

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
