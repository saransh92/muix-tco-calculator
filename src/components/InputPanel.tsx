import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Slider,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import type { ComponentModel, CalculatorInputs, Mode, MuiXTier } from '../engine/types';
import { LOADED_COST_PRESETS, MUI_X_PRICING } from '../data/benchmarks';
import { getAutoRecommendedTier } from '../engine/calculate';

interface InputPanelProps {
  inputs: CalculatorInputs;
  onChange: (inputs: CalculatorInputs) => void;
  model: ComponentModel;
}

export function InputPanel({ inputs, onChange, model }: InputPanelProps) {
  const autoTier = getAutoRecommendedTier(model, inputs.selectedModuleIds);
  const presetId =
    LOADED_COST_PRESETS.find(p => p.loadedAnnualCost === inputs.loadedAnnualCost)?.id ?? 'custom';

  const groups = [...new Set(model.featureModules.map(m => m.group))];
  const modulesByGroup = groups.map(group => ({
    group,
    modules: model.featureModules.filter(m => m.group === group),
  }));

  const handleModuleToggle = (id: string, checked: boolean) => {
    const newIds = checked
      ? [...inputs.selectedModuleIds, id]
      : inputs.selectedModuleIds.filter(mid => mid !== id);
    // Reset tier override when modules change — spec §5.5
    onChange({ ...inputs, selectedModuleIds: newIds, tierOverride: undefined });
  };

  return (
    <Stack spacing={0} aria-label="Calculator inputs">
      {/* ─── Group A: Team & cost ─────────────────────────────────── */}
      <Accordion
        defaultExpanded
        disableGutters
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider' }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel-a-content"
          id="panel-a-header"
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Team &amp; cost
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Stack spacing={3}>
            {/* Team size */}
            <Box>
              <Typography variant="body2" id="team-size-label" gutterBottom>
                Front-end team size: <strong>{inputs.teamSize}</strong>
              </Typography>
              <Slider
                value={inputs.teamSize}
                min={1}
                max={50}
                step={1}
                marks={[
                  { value: 1, label: '1' },
                  { value: 25, label: '25' },
                  { value: 50, label: '50' },
                ]}
                valueLabelDisplay="auto"
                aria-labelledby="team-size-label"
                onChange={(_e, v) => onChange({ ...inputs, teamSize: v as number })}
              />
              <Typography variant="caption" color="text.secondary">
                Licensed front-end devs — matches MUI X license counting
              </Typography>
            </Box>

            {/* Loaded cost preset */}
            <Box>
              <FormControl fullWidth size="small">
                <InputLabel id="cost-preset-label">Loaded engineer cost</InputLabel>
                <Select
                  labelId="cost-preset-label"
                  value={presetId}
                  label="Loaded engineer cost"
                  onChange={e => {
                    const id = e.target.value;
                    const preset = LOADED_COST_PRESETS.find(p => p.id === id);
                    if (preset) onChange({ ...inputs, loadedAnnualCost: preset.loadedAnnualCost });
                  }}
                >
                  {LOADED_COST_PRESETS.map(p => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.label} — ${(p.loadedAnnualCost / 1000).toFixed(0)}k/yr
                    </MenuItem>
                  ))}
                  <MenuItem value="custom">Custom</MenuItem>
                </Select>
              </FormControl>
              {presetId === 'custom' && (
                <TextField
                  size="small"
                  fullWidth
                  label="Annual loaded cost (USD)"
                  type="number"
                  value={inputs.loadedAnnualCost}
                  onChange={e => {
                    const v = parseFloat(e.target.value);
                    if (v > 0 && isFinite(v)) onChange({ ...inputs, loadedAnnualCost: v });
                  }}
                  slotProps={{ htmlInput: { min: 10000, step: 5000 } }}
                  sx={{ mt: 1 }}
                />
              )}
            </Box>

            {/* Engineers on build */}
            <Box>
              <Typography variant="body2" id="eng-build-label" gutterBottom>
                Engineers assigned to the build: <strong>{inputs.engineersOnBuild}</strong>
              </Typography>
              <Slider
                value={inputs.engineersOnBuild}
                min={1}
                max={Math.max(inputs.teamSize, 2)}
                step={1}
                marks
                valueLabelDisplay="auto"
                aria-labelledby="eng-build-label"
                onChange={(_e, v) => onChange({ ...inputs, engineersOnBuild: v as number })}
              />
              <Typography variant="caption" color="text.secondary">
                Used only for the time-to-market calendar estimate
              </Typography>
            </Box>
          </Stack>
        </AccordionDetails>
      </Accordion>

      {/* ─── Group B: Requirements ───────────────────────────────── */}
      <Accordion
        defaultExpanded
        disableGutters
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', borderTop: 0 }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel-b-content"
          id="panel-b-header"
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Requirements
            </Typography>
            <Chip
              label={`${inputs.selectedModuleIds.length} / ${model.featureModules.length}`}
              size="small"
              variant="outlined"
            />
          </Box>
        </AccordionSummary>
        <AccordionDetails sx={{ pt: 0 }}>
          {modulesByGroup.map(({ group, modules }) => (
            <Box key={group} sx={{ mb: 1 }}>
              <Typography
                variant="overline"
                color="text.secondary"
                sx={{ display: 'block', lineHeight: 2.2 }}
              >
                {group}
              </Typography>
              <FormGroup>
                {modules.map(mod => (
                  <FormControlLabel
                    key={mod.id}
                    sx={{ alignItems: 'flex-start', mb: 0.5 }}
                    control={
                      <Checkbox
                        size="small"
                        sx={{ pt: 0.25 }}
                        checked={inputs.selectedModuleIds.includes(mod.id)}
                        onChange={e => handleModuleToggle(mod.id, e.target.checked)}
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                          {mod.label.split(' (')[0]}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {mod.effortWeeks.low}–{mod.effortWeeks.high} wks est.
                          {mod.requiresPremium && (
                            <Chip
                              label="Premium"
                              size="small"
                              color="warning"
                              sx={{ ml: 0.5, height: 16, fontSize: '0.6rem' }}
                            />
                          )}
                        </Typography>
                      </Box>
                    }
                  />
                ))}
              </FormGroup>
            </Box>
          ))}
          <Box sx={{ pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" color="text.secondary">
              Auto-recommended tier:{' '}
              <Chip
                label={
                  autoTier === 'premium'
                    ? `Premium ($${MUI_X_PRICING.premium}/dev/yr)`
                    : `Pro ($${MUI_X_PRICING.pro}/dev/yr)`
                }
                size="small"
                color={autoTier === 'premium' ? 'warning' : 'primary'}
              />
            </Typography>
          </Box>
        </AccordionDetails>
      </Accordion>

      {/* ─── Group C: Assumptions ────────────────────────────────── */}
      <Accordion
        disableGutters
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', borderTop: 0 }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel-c-content"
          id="panel-c-header"
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Assumptions
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Stack spacing={3}>
            {/* Mode */}
            <Box>
              <Typography variant="body2" gutterBottom>
                Mode
              </Typography>
              <ToggleButtonGroup
                value={inputs.mode}
                exclusive
                size="small"
                aria-label="Calculation mode"
                onChange={(_e, v) => {
                  if (v) onChange({ ...inputs, mode: v as Mode });
                }}
              >
                <ToggleButton value="greenfield">Greenfield</ToggleButton>
                <ToggleButton value="replace">Replace</ToggleButton>
              </ToggleButtonGroup>
            </Box>

            {/* Time horizon */}
            <Box>
              <Typography variant="body2" id="horizon-label" gutterBottom>
                Time horizon:{' '}
                <strong>
                  {inputs.horizonYears} year{inputs.horizonYears !== 1 ? 's' : ''}
                </strong>
              </Typography>
              <Slider
                value={inputs.horizonYears}
                min={1}
                max={5}
                step={1}
                marks={[1, 2, 3, 4, 5].map(v => ({ value: v, label: `${v}yr` }))}
                valueLabelDisplay="off"
                aria-labelledby="horizon-label"
                onChange={(_e, v) => onChange({ ...inputs, horizonYears: v as number })}
              />
            </Box>

            {/* Maintenance intensity */}
            <Box>
              <Typography variant="body2" id="maintenance-label" gutterBottom>
                Maintenance intensity
              </Typography>
              <RadioGroup
                row
                value={inputs.maintenanceIntensity}
                aria-labelledby="maintenance-label"
                onChange={e =>
                  onChange({
                    ...inputs,
                    maintenanceIntensity: e.target.value as 'low' | 'moderate' | 'high',
                  })
                }
              >
                {(['low', 'moderate', 'high'] as const).map(level => (
                  <FormControlLabel
                    key={level}
                    value={level}
                    control={<Radio size="small" />}
                    label={`${level.charAt(0).toUpperCase() + level.slice(1)} (${level === 'low' ? '15' : level === 'moderate' ? '20' : '25'}%)`}
                  />
                ))}
              </RadioGroup>
            </Box>

            {/* License escalation */}
            <Box>
              <Typography variant="body2" id="escalation-label" gutterBottom>
                Annual license escalation:{' '}
                <strong>{Math.round(inputs.licenseEscalation * 100)}%</strong>
              </Typography>
              <Slider
                value={inputs.licenseEscalation}
                min={0}
                max={0.07}
                step={0.01}
                marks={[
                  { value: 0, label: '0%' },
                  { value: 0.07, label: '7%' },
                ]}
                valueLabelDisplay="auto"
                valueLabelFormat={v => `${Math.round(v * 100)}%`}
                aria-labelledby="escalation-label"
                onChange={(_e, v) => onChange({ ...inputs, licenseEscalation: v as number })}
              />
            </Box>

            {/* Contingency factor */}
            <Box>
              <Typography variant="body2" id="contingency-label" gutterBottom>
                Build contingency: <strong>{inputs.contingencyFactor.toFixed(1)}×</strong>
              </Typography>
              <Slider
                value={inputs.contingencyFactor}
                min={1.1}
                max={1.5}
                step={0.1}
                marks={[
                  { value: 1.1, label: '1.1×' },
                  { value: 1.3, label: '1.3×' },
                  { value: 1.5, label: '1.5×' },
                ]}
                valueLabelDisplay="off"
                aria-labelledby="contingency-label"
                onChange={(_e, v) => onChange({ ...inputs, contingencyFactor: v as number })}
              />
            </Box>

            {/* Tier override */}
            <FormControl fullWidth size="small">
              <InputLabel id="tier-label">MUI X tier</InputLabel>
              <Select
                labelId="tier-label"
                value={inputs.tierOverride ?? 'auto'}
                label="MUI X tier"
                onChange={e => {
                  const v = e.target.value;
                  onChange({
                    ...inputs,
                    tierOverride: v === 'auto' ? undefined : (v as MuiXTier),
                  });
                }}
              >
                <MenuItem value="auto">
                  Auto — {autoTier === 'premium' ? 'Premium' : 'Pro'} (from modules)
                </MenuItem>
                <MenuItem value="pro">Pro — ${MUI_X_PRICING.pro}/dev/yr</MenuItem>
                <MenuItem value="premium">Premium — ${MUI_X_PRICING.premium}/dev/yr</MenuItem>
              </Select>
            </FormControl>

            {/* Replace mode extras */}
            {inputs.mode === 'replace' && (
              <Stack spacing={2}>
                <TextField
                  size="small"
                  fullWidth
                  label="Existing grid annual maintenance cost (USD)"
                  type="number"
                  value={inputs.existingGridAnnualMaintenance ?? ''}
                  onChange={e => {
                    const v = parseFloat(e.target.value);
                    onChange({
                      ...inputs,
                      existingGridAnnualMaintenance:
                        isFinite(v) && v >= 0 ? v : undefined,
                    });
                  }}
                  slotProps={{ htmlInput: { min: 0, step: 1000 } }}
                />
                <TextField
                  size="small"
                  fullWidth
                  label="Migration effort (person-weeks)"
                  type="number"
                  value={inputs.migrationEffortWeeks ?? ''}
                  onChange={e => {
                    const v = parseFloat(e.target.value);
                    onChange({
                      ...inputs,
                      migrationEffortWeeks: isFinite(v) && v > 0 ? v : undefined,
                    });
                  }}
                  slotProps={{ htmlInput: { min: 0.5, step: 0.5 } }}
                />
              </Stack>
            )}
          </Stack>
        </AccordionDetails>
      </Accordion>
    </Stack>
  );
}
