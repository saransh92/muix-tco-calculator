import type { CalculatorInputs, Mode, MaintenanceIntensity, MuiXTier } from '../engine/types';
import { DEFAULT_INPUTS } from '../engine/defaults';

const VALID_MODES: readonly Mode[] = ['greenfield', 'replace'];
const VALID_INTENSITIES: readonly MaintenanceIntensity[] = ['low', 'moderate', 'high'];
const VALID_TIERS: readonly MuiXTier[] = ['pro', 'premium'];

function parsePositiveNum(s: string | null, fallback: number): number {
  if (s == null) return fallback;
  const n = Number(s);
  return isFinite(n) && n > 0 ? n : fallback;
}

export function decodeInputsFromURL(): CalculatorInputs {
  const p = new URLSearchParams(window.location.search);
  const d = DEFAULT_INPUTS;

  const rawMode = p.get('m') ?? '';
  const mode: Mode = (VALID_MODES as string[]).includes(rawMode) ? (rawMode as Mode) : d.mode;

  const rawIntensity = p.get('mi') ?? '';
  const maintenanceIntensity: MaintenanceIntensity = (VALID_INTENSITIES as string[]).includes(
    rawIntensity,
  )
    ? (rawIntensity as MaintenanceIntensity)
    : d.maintenanceIntensity;

  const rawTier = p.get('to') ?? '';
  const tierOverride: MuiXTier | undefined = (VALID_TIERS as string[]).includes(rawTier)
    ? (rawTier as MuiXTier)
    : undefined;

  const midsRaw = p.get('mids');
  const selectedModuleIds = midsRaw != null && midsRaw !== ''
    ? midsRaw.split(',').filter(Boolean)
    : d.selectedModuleIds;

  return {
    teamSize: Math.max(1, Math.round(parsePositiveNum(p.get('ts'), d.teamSize))),
    loadedAnnualCost: parsePositiveNum(p.get('lac'), d.loadedAnnualCost),
    engineersOnBuild: Math.max(1, Math.round(parsePositiveNum(p.get('eob'), d.engineersOnBuild))),
    selectedModuleIds,
    mode,
    horizonYears: Math.min(5, Math.max(1, Math.round(parsePositiveNum(p.get('hy'), d.horizonYears)))),
    maintenanceIntensity,
    licenseEscalation: Math.min(0.07, Math.max(0, parsePositiveNum(p.get('le'), d.licenseEscalation))),
    contingencyFactor: Math.min(1.5, Math.max(1.1, parsePositiveNum(p.get('cf'), d.contingencyFactor))),
    tierOverride,
    existingGridAnnualMaintenance: p.has('egam')
      ? parsePositiveNum(p.get('egam'), 0)
      : undefined,
    migrationEffortWeeks: p.has('mew')
      ? parsePositiveNum(p.get('mew'), 0)
      : undefined,
  };
}

export function encodeInputsToURL(inputs: CalculatorInputs): void {
  const p = new URLSearchParams();
  p.set('ts', String(inputs.teamSize));
  p.set('lac', String(inputs.loadedAnnualCost));
  p.set('eob', String(inputs.engineersOnBuild));
  p.set('mids', inputs.selectedModuleIds.join(','));
  p.set('m', inputs.mode);
  p.set('hy', String(inputs.horizonYears));
  p.set('mi', inputs.maintenanceIntensity);
  p.set('le', String(inputs.licenseEscalation));
  p.set('cf', String(inputs.contingencyFactor));
  if (inputs.tierOverride) p.set('to', inputs.tierOverride);
  if (inputs.existingGridAnnualMaintenance != null)
    p.set('egam', String(inputs.existingGridAnnualMaintenance));
  if (inputs.migrationEffortWeeks != null)
    p.set('mew', String(inputs.migrationEffortWeeks));

  window.history.replaceState(null, '', '?' + p.toString());
}
