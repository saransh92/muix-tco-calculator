import {
  Alert,
  Box,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import type { CalculatorResult } from '../engine/calculate';
import type { CalculatorInputs } from '../engine/types';
import { formatCostRange, formatMoney, formatMultiple, formatPersonMonths } from '../utils/format';
import { CostChart } from './CostChart';
import { BreakdownTable } from './BreakdownTable';
import { MUI_X_PRICING } from '../data/benchmarks';

interface OutputPanelProps {
  result: CalculatorResult;
  inputs: CalculatorInputs;
}

function StatTile({
  label,
  value,
  sub,
  highlight,
}: {
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <Paper
      variant="outlined"
      sx={{
        flex: '1 1 160px',
        p: 2,
        textAlign: 'center',
        borderColor: highlight ? 'error.main' : 'divider',
        bgcolor: highlight ? 'error.50' : 'background.paper',
      }}
    >
      <Typography
        variant="h4"
        sx={{ fontWeight: 700, color: highlight ? 'error.main' : 'text.primary' }}
      >
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
        {label}
      </Typography>
      {sub && (
        <Typography variant="caption" color="text.disabled" sx={{ display: 'block' }}>
          {sub}
        </Typography>
      )}
    </Paper>
  );
}

export function OutputPanel({ result, inputs }: OutputPanelProps) {
  const { build, buy, derived, chartData, lineItems } = result;
  const N = inputs.horizonYears;
  const tierPrice = MUI_X_PRICING[buy.tier];

  const buildRange = formatCostRange(build.buildTCO.low, build.buildTCO.high);
  const buildTypical = formatMoney(build.buildTCO.typical);
  const buyTotal = formatMoney(buy.buyTCO);
  const multiple = formatMultiple(derived.costMultiple.typical);
  const multipleRange = `${formatMultiple(derived.costMultiple.low)} – ${formatMultiple(derived.costMultiple.high)}`;

  return (
    <Stack spacing={3}>
      {/* ── TCO comparison ─────────────────────────────────────── */}
      <Box>
        <Typography variant="overline" color="text.secondary">
          {N}-year total cost of ownership
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, mt: 1, flexWrap: 'wrap' }}>
          <Paper
            variant="outlined"
            sx={{ flex: '1 1 220px', p: 2.5, borderColor: 'error.light', bgcolor: 'error.50' }}
          >
            <Typography variant="overline" color="error.main">
              Build in-house
            </Typography>
            <Typography
              variant="h3"
              sx={{ fontWeight: 800, color: 'error.main', my: 0.5 }}
            >
              ~{buildTypical}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Range: {buildRange}
            </Typography>
            <Divider sx={{ my: 1 }} />
            <Typography variant="body2" color="text.secondary">
              {formatMoney(build.initialBuildCost.typical)} initial build +{' '}
              {formatMoney(build.annualMaintenance.typical)}/yr maintenance
            </Typography>
          </Paper>

          <Paper
            variant="outlined"
            sx={{ flex: '1 1 220px', p: 2.5, borderColor: 'primary.light', bgcolor: 'primary.50' }}
          >
            <Typography variant="overline" color="primary.main">
              Buy — MUI X {buy.tier === 'premium' ? 'Premium' : 'Pro'}
            </Typography>
            <Typography
              variant="h3"
              sx={{ fontWeight: 800, color: 'primary.main', my: 0.5 }}
            >
              ~{buyTotal}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              ${tierPrice}/dev/yr · {inputs.teamSize} developer{inputs.teamSize !== 1 ? 's' : ''}
            </Typography>
            <Divider sx={{ my: 1 }} />
            <Typography variant="body2" color="text.secondary">
              {formatMoney(buy.totalLicense)} license + {formatMoney(buy.adoptionCost)} adoption
            </Typography>
          </Paper>
        </Box>
      </Box>

      {/* ── Key metrics ─────────────────────────────────────────── */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <StatTile
          label="cost multiple"
          value={multiple}
          sub={`range: ${multipleRange}`}
          highlight
        />
        <StatTile
          label="breakeven team size"
          value={`~${Math.round(derived.breakevenDevs)}`}
          sub="devs before build wins"
        />
        <StatTile
          label={`entire ${N}-yr license ≈`}
          value={`${derived.licenseInEngWeeks.toFixed(1)} wks`}
          sub="of one engineer's time"
        />
      </Box>

      {/* ── Cumulative cost chart ───────────────────────────────── */}
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Cumulative cost over time
        </Typography>
        <Paper variant="outlined" sx={{ p: 1.5 }}>
          <CostChart chartData={chartData} />
        </Paper>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
          Build: upfront spike + ongoing maintenance tail. Buy: small adoption cost + near-flat
          recurring license. Chart shows typical build estimate; range is {buildRange}.
        </Typography>
      </Box>

      {/* ── Opportunity cost ────────────────────────────────────── */}
      <Paper variant="outlined" sx={{ p: 2.5 }}>
        <Typography variant="subtitle2" gutterBottom>
          Opportunity cost
        </Typography>
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, color: 'warning.dark' }}>
              {formatPersonMonths(build.opportunityCost_personMonths.typical)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              of senior FE capacity diverted
            </Typography>
            <Typography variant="caption" color="text.disabled">
              Range: {formatPersonMonths(build.opportunityCost_personMonths.low)} –{' '}
              {formatPersonMonths(build.opportunityCost_personMonths.high)}
            </Typography>
          </Box>
          <Divider orientation="vertical" flexItem />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, color: 'warning.dark' }}>
              ~{build.timeToMarket_months.typical.toFixed(1)} calendar months
            </Typography>
            <Typography variant="body2" color="text.secondary">
              time-to-market delay ({inputs.engineersOnBuild} engineer
              {inputs.engineersOnBuild !== 1 ? 's' : ''} on build)
            </Typography>
            <Typography variant="caption" color="text.disabled">
              Assumes near-linear parallelization — real delay tends to be longer
            </Typography>
          </Box>
          <Divider orientation="vertical" flexItem />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, color: 'warning.dark' }}>
              {(build.maintenanceFTE.typical * 100).toFixed(0)}% FTE
            </Typography>
            <Typography variant="body2" color="text.secondary">
              ongoing maintenance, every year
            </Typography>
            <Typography variant="caption" color="text.disabled">
              {formatMoney(build.annualMaintenance.typical)}/yr
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* ── Breakeven callout ───────────────────────────────────── */}
      <Alert severity="info" variant="outlined">
        <Typography variant="body2">
          <strong>
            Breakeven: ~{Math.round(derived.breakevenDevs)} licensed front-end developers.
          </strong>{' '}
          Build cost is roughly fixed; license cost scales linearly with team size. For most teams
          this breakeven is far above their actual headcount — which is why the objection persists on
          instinct rather than arithmetic.
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          Your entire {N}-year MUI X license ≈{' '}
          <strong>{derived.licenseInEngWeeks.toFixed(1)} weeks</strong> of one engineer's time.
        </Typography>
      </Alert>

      {/* ── Replace mode payback ────────────────────────────────── */}
      {inputs.mode === 'replace' && derived.paybackPeriod != null && (
        <Alert severity="success" variant="outlined">
          <Typography variant="body2">
            <strong>Payback period:</strong>{' '}
            {isFinite(derived.paybackPeriod)
              ? `~${derived.paybackPeriod.toFixed(1)} years to recover migration cost from maintenance savings.`
              : 'Migration cost exceeds annual savings — reconsider timeline.'}
          </Typography>
        </Alert>
      )}

      {/* ── Line-item breakdown ─────────────────────────────────── */}
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Line-item cost breakdown
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
          Every build module and buy line fully auditable. Build costs shown as low–high range;
          hover effort column for the band detail.
        </Typography>
        <BreakdownTable lineItems={lineItems} />
      </Box>

      {/* ── When building is the right call ─────────────────────── */}
      <Paper variant="outlined" sx={{ p: 2.5 }}>
        <Typography variant="subtitle2" gutterBottom>
          When building is the right call
        </Typography>
        <Typography variant="body2" color="text.secondary" component="div">
          <ul style={{ margin: '4px 0', paddingLeft: 20 }}>
            <li>
              The requirement is <em>genuinely outside</em> MUI X's feature set, and the grid is a
              core, differentiating part of the product.
            </li>
            <li>
              The team is very large (see breakeven above) <em>and</em> needs only a narrow slice of
              functionality.
            </li>
            <li>
              A hard constraint — regulatory, security, or licensing — rules out a third-party
              dependency.
            </li>
          </ul>
          <Box
            component="span"
            sx={{ fontStyle: 'italic', fontSize: '0.85em', color: 'text.disabled' }}
          >
            For most teams none of these hold, which is precisely why the objection persists on
            instinct rather than arithmetic.
          </Box>
        </Typography>
      </Paper>
    </Stack>
  );
}
