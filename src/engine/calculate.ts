/**
 * TCO calculation engine — component-agnostic pure functions.
 * Implements spec §6.2–6.4. No React, no side-effects.
 */
import type { ComponentModel, CalculatorInputs, MuiXTier } from './types';
import {
  PRODUCTIVE_WEEKS_PER_YEAR,
  WEEKS_PER_MONTH,
  MUI_X_PRICING,
  MAINTENANCE_RATE,
  DEFAULT_ADOPTION_WEEKS,
} from '../data/benchmarks';

export interface CostBand {
  low: number;
  typical: number;
  high: number;
}

export interface BuildResult {
  effortWeeks: CostBand;
  weeklyRate: number;
  initialBuildCost: CostBand;
  annualMaintenance: CostBand;
  buildTCO: CostBand;
  timeToMarket_months: CostBand;
  opportunityCost_personMonths: CostBand;
  maintenanceFTE: CostBand;
}

export interface BuyResult {
  tier: MuiXTier;
  year1License: number;
  totalLicense: number;
  adoptionCost: number;
  buyTCO: number;
  perDevNYearCost: number;
}

export interface DerivedMetrics {
  netSavings: CostBand;
  costMultiple: CostBand;
  licenseInEngWeeks: number;
  breakevenDevs: number;
  paybackPeriod?: number;
}

export interface ChartDataPoint {
  year: number;
  buildLow: number;
  buildTypical: number;
  buildHigh: number;
  buy: number;
}

export interface LineItem {
  id: string;
  category: 'build' | 'buy';
  label: string;
  group: string;
  effortWeeksLow?: number;
  effortWeeksTypical?: number;
  effortWeeksHigh?: number;
  costLow?: number;
  costTypical?: number;
  costHigh?: number;
  cost?: number;
}

export interface CalculatorResult {
  build: BuildResult;
  buy: BuyResult;
  derived: DerivedMetrics;
  autoRecommendedTier: MuiXTier;
  chartData: ChartDataPoint[];
  lineItems: LineItem[];
}

function bandMap(b: CostBand, fn: (v: number) => number): CostBand {
  return { low: fn(b.low), typical: fn(b.typical), high: fn(b.high) };
}

/** Derives the auto-recommended tier from selected modules (spec §5.2, §6.6). */
export function getAutoRecommendedTier(
  model: ComponentModel,
  selectedModuleIds: string[],
): MuiXTier {
  const selected = model.featureModules.filter(m => selectedModuleIds.includes(m.id));
  return selected.some(m => m.requiresPremium) ? 'premium' : 'pro';
}

/** Full TCO calculation. Pure function — call on every input change. */
export function calculate(
  model: ComponentModel,
  inputs: CalculatorInputs,
): CalculatorResult {
  const {
    teamSize,
    loadedAnnualCost,
    engineersOnBuild,
    selectedModuleIds,
    horizonYears,
    maintenanceIntensity,
    licenseEscalation,
    contingencyFactor,
    tierOverride,
    existingGridAnnualMaintenance,
    migrationEffortWeeks: migrationWeeks,
  } = inputs;

  // W = loadedAnnualCost / 46 productive weeks (spec §6.1)
  const W = loadedAnnualCost / PRODUCTIVE_WEEKS_PER_YEAR;
  const maintenanceRate = MAINTENANCE_RATE[maintenanceIntensity];
  const selectedModules = model.featureModules.filter(m => selectedModuleIds.includes(m.id));

  // --- Build path (spec §6.2) ---
  const rawEffort: CostBand = {
    low: selectedModules.reduce((s, m) => s + m.effortWeeks.low, 0),
    typical: selectedModules.reduce((s, m) => s + m.effortWeeks.typical, 0),
    high: selectedModules.reduce((s, m) => s + m.effortWeeks.high, 0),
  };
  const effortWeeks = bandMap(rawEffort, e => e * contingencyFactor);
  const initialBuildCost = bandMap(effortWeeks, e => e * W);
  const annualMaintenance = bandMap(initialBuildCost, c => c * maintenanceRate);
  const buildTCO: CostBand = {
    low: initialBuildCost.low + annualMaintenance.low * horizonYears,
    typical: initialBuildCost.typical + annualMaintenance.typical * horizonYears,
    high: initialBuildCost.high + annualMaintenance.high * horizonYears,
  };
  const timeToMarket_months = bandMap(
    effortWeeks,
    e => (e / engineersOnBuild) / WEEKS_PER_MONTH,
  );
  const opportunityCost_personMonths = bandMap(effortWeeks, e => e / WEEKS_PER_MONTH);
  const maintenanceFTE = bandMap(annualMaintenance, m => m / loadedAnnualCost);

  const build: BuildResult = {
    effortWeeks,
    weeklyRate: W,
    initialBuildCost,
    annualMaintenance,
    buildTCO,
    timeToMarket_months,
    opportunityCost_personMonths,
    maintenanceFTE,
  };

  // --- Buy path (spec §6.3) ---
  const autoRecommendedTier = getAutoRecommendedTier(model, selectedModuleIds);
  const tier: MuiXTier = tierOverride ?? autoRecommendedTier;
  const tierPrice = MUI_X_PRICING[tier];

  const year1License = teamSize * tierPrice;
  const yearlyLicenses: number[] = [];
  let totalLicense = 0;
  for (let y = 1; y <= horizonYears; y++) {
    const yL = year1License * Math.pow(1 + licenseEscalation, y - 1);
    yearlyLicenses.push(yL);
    totalLicense += yL;
  }
  const adoptionCost = DEFAULT_ADOPTION_WEEKS * W;
  const buyTCO = totalLicense + adoptionCost;

  // Per-dev N-year cost drives the breakeven calculation
  let perDevNYearCost = 0;
  for (let y = 1; y <= horizonYears; y++) {
    perDevNYearCost += tierPrice * Math.pow(1 + licenseEscalation, y - 1);
  }

  const buy: BuyResult = {
    tier,
    year1License,
    totalLicense,
    adoptionCost,
    buyTCO,
    perDevNYearCost,
  };

  // --- Derived metrics (spec §6.4) ---
  const netSavings: CostBand = {
    low: buildTCO.low - buyTCO,
    typical: buildTCO.typical - buyTCO,
    high: buildTCO.high - buyTCO,
  };
  const costMultiple: CostBand = {
    low: buildTCO.low / buyTCO,
    typical: buildTCO.typical / buyTCO,
    high: buildTCO.high / buyTCO,
  };
  const licenseInEngWeeks = buyTCO / W;
  const breakevenDevs = buildTCO.typical / perDevNYearCost;

  const derived: DerivedMetrics = { netSavings, costMultiple, licenseInEngWeeks, breakevenDevs };

  if (inputs.mode === 'replace' && migrationWeeks != null && existingGridAnnualMaintenance != null) {
    const migrationCost = migrationWeeks * W;
    const annualSaving = existingGridAnnualMaintenance - year1License;
    derived.paybackPeriod = annualSaving > 0 ? migrationCost / annualSaving : Infinity;
  }

  // --- Chart data: cumulative costs year 0..N ---
  const chartData: ChartDataPoint[] = [
    { year: 0, buildLow: 0, buildTypical: 0, buildHigh: 0, buy: 0 },
  ];
  let buyCumulative = adoptionCost;
  for (let y = 1; y <= horizonYears; y++) {
    buyCumulative += yearlyLicenses[y - 1];
    chartData.push({
      year: y,
      buildLow: initialBuildCost.low + annualMaintenance.low * y,
      buildTypical: initialBuildCost.typical + annualMaintenance.typical * y,
      buildHigh: initialBuildCost.high + annualMaintenance.high * y,
      buy: buyCumulative,
    });
  }

  // --- Line items for the breakdown DataGrid ---
  const lineItems: LineItem[] = [];

  for (const mod of selectedModules) {
    lineItems.push({
      id: `build-${mod.id}`,
      category: 'build',
      label: mod.label,
      group: mod.group,
      effortWeeksLow: mod.effortWeeks.low * contingencyFactor,
      effortWeeksTypical: mod.effortWeeks.typical * contingencyFactor,
      effortWeeksHigh: mod.effortWeeks.high * contingencyFactor,
      costLow: mod.effortWeeks.low * contingencyFactor * W,
      costTypical: mod.effortWeeks.typical * contingencyFactor * W,
      costHigh: mod.effortWeeks.high * contingencyFactor * W,
    });
  }

  lineItems.push({
    id: 'build-maintenance',
    category: 'build',
    label: `Annual maintenance (${Math.round(maintenanceRate * 100)}% of build cost × ${horizonYears} yr)`,
    group: 'Ongoing',
    costLow: annualMaintenance.low * horizonYears,
    costTypical: annualMaintenance.typical * horizonYears,
    costHigh: annualMaintenance.high * horizonYears,
  });

  lineItems.push({
    id: 'buy-adoption',
    category: 'buy',
    label: `Adoption (${DEFAULT_ADOPTION_WEEKS} weeks: install, license key, integration, learning)`,
    group: 'One-time',
    cost: adoptionCost,
  });

  for (let y = 1; y <= horizonYears; y++) {
    const escalPct =
      y > 1 ? ` +${Math.round((Math.pow(1 + licenseEscalation, y - 1) - 1) * 100)}%` : '';
    lineItems.push({
      id: `buy-license-y${y}`,
      category: 'buy',
      label: `Year ${y} license — ${teamSize} devs × $${tierPrice}${escalPct}`,
      group: 'License',
      cost: yearlyLicenses[y - 1],
    });
  }

  return { build, buy, derived, autoRecommendedTier, chartData, lineItems };
}
