import type { CalculatorInputs } from './types';
import { dataGridModel } from '../data/dataGridModel';
import {
  DEFAULT_LOADED_COST,
  DEFAULT_LICENSE_ESCALATION,
  DEFAULT_CONTINGENCY_FACTOR,
  DEFAULT_HORIZON_YEARS,
} from '../data/benchmarks';

/** Conservative defaults per spec §5.2. Favor building — skeptic runs their own numbers. */
export const DEFAULT_INPUTS: CalculatorInputs = {
  teamSize: 6,
  loadedAnnualCost: DEFAULT_LOADED_COST,
  engineersOnBuild: 2,
  selectedModuleIds: dataGridModel.featureModules.map(m => m.id),
  mode: 'greenfield',
  horizonYears: DEFAULT_HORIZON_YEARS,
  maintenanceIntensity: 'moderate',
  licenseEscalation: DEFAULT_LICENSE_ESCALATION,
  contingencyFactor: DEFAULT_CONTINGENCY_FACTOR,
};
