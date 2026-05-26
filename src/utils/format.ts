/** Rounds to 2 significant figures (e.g. 482,453 → 480,000). */
function round2SigFigs(n: number): number {
  if (n === 0) return 0;
  const magnitude = Math.floor(Math.log10(Math.abs(n)));
  const factor = Math.pow(10, magnitude - 1);
  return Math.round(n / factor) * factor;
}

/** Formats a USD amount with 2 sig-fig rounding: $480k, $1.2M, $19k. */
export function formatMoney(n: number): string {
  const r = round2SigFigs(Math.abs(n));
  const sign = n < 0 ? '-' : '';
  if (r >= 1_000_000) {
    const m = r / 1_000_000;
    return `${sign}$${Number.isInteger(m) ? m : m.toFixed(1)}M`;
  }
  if (r >= 1_000) {
    return `${sign}$${Math.round(r / 1_000)}k`;
  }
  return `${sign}$${Math.round(r).toLocaleString()}`;
}

/** Formats a cost band as "$380k – $570k". */
export function formatCostRange(low: number, high: number): string {
  return `${formatMoney(low)} – ${formatMoney(high)}`;
}

/** Formats a cost multiple: 26×. */
export function formatMultiple(x: number): string {
  return `${Math.round(x)}×`;
}

/** Formats weeks to 1 decimal place. */
export function formatWeeks(w: number): string {
  return w.toFixed(1);
}

/** Formats a person-months value: "14.5 person-months". */
export function formatPersonMonths(pm: number): string {
  return `${pm.toFixed(1)} person-months`;
}
