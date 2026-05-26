/**
 * Verifies the engine against the worked example in spec §6.7.
 * The engine is not done until every assertion here passes.
 */
import { describe, it, expect } from 'vitest';
import { calculate, getAutoRecommendedTier } from '../calculate';
import { dataGridModel } from '../../data/dataGridModel';
import type { CalculatorInputs } from '../types';

// Inputs from spec §6.7 verbatim
const specInputs: CalculatorInputs = {
  teamSize: 6,
  loadedAnnualCost: 220_000,
  engineersOnBuild: 2,
  selectedModuleIds: dataGridModel.featureModules.map(m => m.id), // all 12
  mode: 'greenfield',
  horizonYears: 3,
  maintenanceIntensity: 'moderate',
  licenseEscalation: 0.07,
  contingencyFactor: 1.3,
};

describe('spec §6.7 worked example', () => {
  const r = calculate(dataGridModel, specInputs);

  it('build TCO ≈ $482k', () => {
    expect(r.build.buildTCO.typical).toBeGreaterThan(479_000);
    expect(r.build.buildTCO.typical).toBeLessThan(485_000);
  });

  it('buy TCO ≈ $18,700', () => {
    expect(r.buy.buyTCO).toBeGreaterThan(18_400);
    expect(r.buy.buyTCO).toBeLessThan(19_100);
  });

  it('cost multiple ≈ 26×', () => {
    expect(r.derived.costMultiple.typical).toBeGreaterThan(25.0);
    expect(r.derived.costMultiple.typical).toBeLessThan(27.0);
  });

  it('breakeven ≈ 250 developers', () => {
    expect(r.derived.breakevenDevs).toBeGreaterThan(245);
    expect(r.derived.breakevenDevs).toBeLessThan(256);
  });

  it('opportunity cost ≈ 14.5 person-months', () => {
    expect(r.build.opportunityCost_personMonths.typical).toBeGreaterThan(14.0);
    expect(r.build.opportunityCost_personMonths.typical).toBeLessThan(15.2);
  });

  it('time-to-market ≈ 7.3 calendar months', () => {
    expect(r.build.timeToMarket_months.typical).toBeGreaterThan(7.0);
    expect(r.build.timeToMarket_months.typical).toBeLessThan(7.8);
  });

  it('tier is Premium (grouping module selected)', () => {
    expect(r.buy.tier).toBe('premium');
    expect(r.autoRecommendedTier).toBe('premium');
  });
});

describe('tier auto-recommendation', () => {
  it('Pro when no premium module selected', () => {
    const tier = getAutoRecommendedTier(dataGridModel, ['core', 'sorting', 'filtering']);
    expect(tier).toBe('pro');
  });

  it('Premium when grouping module selected', () => {
    const tier = getAutoRecommendedTier(dataGridModel, ['core', 'grouping']);
    expect(tier).toBe('premium');
  });

  it('Pro for empty selection', () => {
    const tier = getAutoRecommendedTier(dataGridModel, []);
    expect(tier).toBe('pro');
  });
});

describe('cost band ordering', () => {
  const r = calculate(dataGridModel, specInputs);

  it('buildTCO: low < typical < high', () => {
    expect(r.build.buildTCO.low).toBeLessThan(r.build.buildTCO.typical);
    expect(r.build.buildTCO.typical).toBeLessThan(r.build.buildTCO.high);
  });

  it('effortWeeks: low < typical < high', () => {
    expect(r.build.effortWeeks.low).toBeLessThan(r.build.effortWeeks.typical);
    expect(r.build.effortWeeks.typical).toBeLessThan(r.build.effortWeeks.high);
  });
});

describe('chart data consistency', () => {
  const r = calculate(dataGridModel, specInputs);

  it('has N+1 points (year 0 through N)', () => {
    expect(r.chartData).toHaveLength(specInputs.horizonYears + 1);
    expect(r.chartData[0].year).toBe(0);
    expect(r.chartData[specInputs.horizonYears].year).toBe(specInputs.horizonYears);
  });

  it('year 0 is zero for both paths', () => {
    expect(r.chartData[0].buildTypical).toBe(0);
    expect(r.chartData[0].buy).toBe(0);
  });

  it('final build point matches buildTCO.typical', () => {
    const last = r.chartData[specInputs.horizonYears];
    expect(last.buildTypical).toBeCloseTo(r.build.buildTCO.typical, -2);
  });

  it('final buy point matches buyTCO', () => {
    const last = r.chartData[specInputs.horizonYears];
    expect(last.buy).toBeCloseTo(r.buy.buyTCO, 0);
  });
});

describe('replace mode', () => {
  const replaceInputs: CalculatorInputs = {
    ...specInputs,
    mode: 'replace',
    existingGridAnnualMaintenance: 100_000,
    migrationEffortWeeks: 8,
  };
  const r = calculate(dataGridModel, replaceInputs);

  it('computes payback period', () => {
    expect(r.derived.paybackPeriod).toBeDefined();
    expect(r.derived.paybackPeriod!).toBeGreaterThan(0);
  });
});
