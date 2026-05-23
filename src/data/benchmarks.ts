/**
 * Default benchmarks and constants for the TCO model.
 * Spec sections 6.1, 6.3, 6.5. VERIFIED figures vs. ESTIMATES are flagged inline.
 * All currency in USD.
 */
import type { MaintenanceIntensity } from '../engine/types';

/** Productive weeks per year after holidays, PTO, and ramp. PLANNING ESTIMATE. */
export const PRODUCTIVE_WEEKS_PER_YEAR = 46;

/** Weeks per calendar month (52 / 12). */
export const WEEKS_PER_MONTH = 4.33;

/**
 * MUI X per-developer annual list price, USD.
 * VERIFIED — mui.com/pricing, May 2026 (post the 8 April 2026 pricing restructure).
 */
export const MUI_X_PRICING = {
  pro: 299,
  premium: 599,
  enterprise: 1399, // min. 15 seats — not modelled in v1
} as const;

/**
 * Loaded annual cost presets, USD. ESTIMATES — see spec section 7.
 * "Loaded" = base salary x ~1.3 (payroll tax, benefits, equipment, overhead).
 */
export const LOADED_COST_PRESETS = [
  { id: 'us-hubs', label: 'US — major tech hubs', loadedAnnualCost: 280000 },
  { id: 'us-average', label: 'US — national average', loadedAnnualCost: 220000 },
  { id: 'western-europe', label: 'Western Europe', loadedAnnualCost: 140000 },
  { id: 'eastern-europe', label: 'Eastern Europe', loadedAnnualCost: 80000 },
] as const;

/** Default loaded cost — US national average. */
export const DEFAULT_LOADED_COST = 220000;

/**
 * Annual maintenance as a fraction of initial build cost.
 * The 15-25% band is a long-standing software-maintenance industry benchmark.
 */
export const MAINTENANCE_RATE: Record<MaintenanceIntensity, number> = {
  low: 0.15,
  moderate: 0.2,
  high: 0.25,
};

/** MUI states renewals may rise up to 7%/yr. Defaulting high keeps the BUY side conservative. */
export const DEFAULT_LICENSE_ESCALATION = 0.07;

/** Multiplier on raw feature effort for integration, coordination, and unknowns. */
export const DEFAULT_CONTINGENCY_FACTOR = 1.3;

/** One-time effort (person-weeks) to adopt MUI X: install, license key, integration, learning. */
export const DEFAULT_ADOPTION_WEEKS = 1.5;

/** Default horizon for the TCO comparison. */
export const DEFAULT_HORIZON_YEARS = 3;
