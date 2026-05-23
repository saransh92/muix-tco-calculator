/**
 * Type contracts for the TCO/ROI calculator.
 * Derived from the product spec: docs/Buy-vs-Build-TCO-Calculator-Product-Spec.md
 *
 * The calculation engine is COMPONENT-AGNOSTIC: it consumes a ComponentModel plus
 * CalculatorInputs and returns a result. v1 ships exactly one ComponentModel
 * (data-grid); Charts, Pickers, Tree View, and Scheduler plug in later with no
 * change to the engine, the UI, or the cost formulas. (Spec section 5.6)
 */

/** Three-point effort estimate, in person-weeks for one senior frontend engineer. */
export interface EffortRange {
  low: number;
  typical: number;
  high: number;
}

/** One buildable capability of a component (e.g. "Filtering"). Spec section 6.6. */
export interface FeatureModule {
  id: string;
  label: string;
  /** UI grouping for the requirements checklist (Core, Columns, Rows, ...). */
  group: string;
  /** Person-weeks to build to a production standard. ESTIMATE — see spec section 7. */
  effortWeeks: EffortRange;
  /** If true, selecting this module forces the recommended MUI X tier to Premium. */
  requiresPremium?: boolean;
}

/** A component the calculator can model (Data Grid in v1; Charts, Pickers, ... later). */
export interface ComponentModel {
  id: string;
  label: string;
  featureModules: FeatureModule[];
}

export type Mode = 'greenfield' | 'replace';
export type MaintenanceIntensity = 'low' | 'moderate' | 'high';
export type MuiXTier = 'pro' | 'premium';

/** Everything the user supplies. Spec section 5.2. */
export interface CalculatorInputs {
  // Group A — Team & cost
  /** Licensed front-end developers contributing front-end code. Min 1. */
  teamSize: number;
  /** Fully-loaded USD cost per engineer per year. */
  loadedAnnualCost: number;
  /** Engineers assigned to the build. Min 1. Used for the time-to-market estimate only. */
  engineersOnBuild: number;

  // Group B — Requirements
  /** ids of the selected FeatureModules from the active ComponentModel. */
  selectedModuleIds: string[];

  // Group C — Assumptions
  mode: Mode;
  /** TCO window, 1..5 years. */
  horizonYears: number;
  maintenanceIntensity: MaintenanceIntensity;
  /** Annual license escalation, 0..0.07. */
  licenseEscalation: number;
  /** Multiplier on raw feature effort, 1.1..1.5. */
  contingencyFactor: number;
  /** Overrides the tier auto-recommended from selectedModuleIds. */
  tierOverride?: MuiXTier;

  // Replace mode only (Spec section 6.3)
  existingGridAnnualMaintenance?: number;
  migrationEffortWeeks?: number;
}

/**
 * The shape of the engine output (build path, buy path, derived metrics, low/high
 * band) is intentionally left for the implementation — design it against spec
 * sections 6.2 to 6.4 so every output in section 5.4 can be rendered.
 */
