import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CssBaseline,
  Snackbar,
  ThemeProvider,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { theme } from './theme/theme';
import { dataGridModel } from './data/dataGridModel';
import { calculate } from './engine/calculate';
import { DEFAULT_INPUTS } from './engine/defaults';
import { decodeInputsFromURL, encodeInputsToURL } from './utils/url';
import { formatMoney, formatMultiple } from './utils/format';
import { InputPanel } from './components/InputPanel';
import { OutputPanel } from './components/OutputPanel';
import type { CalculatorInputs } from './engine/types';

const VALID_MODULE_IDS = new Set(dataGridModel.featureModules.map(m => m.id));

function initInputs(): CalculatorInputs {
  try {
    const raw = decodeInputsFromURL();
    // Sanitise: only keep module IDs that exist in the model
    return {
      ...raw,
      selectedModuleIds: raw.selectedModuleIds.filter(id => VALID_MODULE_IDS.has(id)),
    };
  } catch {
    return DEFAULT_INPUTS;
  }
}

export default function App() {
  const [inputs, setInputs] = useState<CalculatorInputs>(initInputs);
  const [copied, setCopied] = useState(false);

  // Sync inputs → URL on every change (replaceState, no browser history entries)
  useEffect(() => {
    encodeInputsToURL(inputs);
  }, [inputs]);

  const result = useMemo(() => calculate(dataGridModel, inputs), [inputs]);

  const handleReset = useCallback(() => setInputs(DEFAULT_INPUTS), []);

  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      /* clipboard unavailable — silent */
    }
  }, []);

  const { build, buy, derived } = result;
  const N = inputs.horizonYears;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      {/* ── Sticky headline ─────────────────────────────────────────── */}
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 200,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          boxShadow: 2,
        }}
      >
        <Toolbar variant="dense" sx={{ gap: 1.5, flexWrap: 'wrap', py: 0.5 }}>
          <Typography
            variant="body1"
            component="h1"
            sx={{ flex: '1 1 auto', minWidth: 0, fontWeight: 600 }}
          >
            Over {N} year{N !== 1 ? 's' : ''}, building costs{' '}
            <Box component="span" sx={{ color: '#ffcdd2', fontWeight: 800 }}>
              ~{formatMoney(build.buildTCO.typical)}
            </Box>
            . MUI X costs{' '}
            <Box component="span" sx={{ color: '#bbdefb', fontWeight: 800 }}>
              ~{formatMoney(buy.buyTCO)}
            </Box>
            .
          </Typography>
          <Chip
            label={`${formatMultiple(derived.costMultiple.typical)} more to build`}
            size="small"
            sx={{ bgcolor: 'error.main', color: 'white', fontWeight: 700, flexShrink: 0 }}
          />
        </Toolbar>
      </Box>

      {/* ── Two-column layout ────────────────────────────────────────── */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          minHeight: 'calc(100vh - 48px)',
        }}
      >
        {/* Left: inputs + controls */}
        <Box
          component="aside"
          aria-label="Calculator inputs"
          sx={{
            width: { md: 380, lg: 420 },
            flexShrink: 0,
            borderRight: { md: '1px solid' },
            borderColor: { md: 'divider' },
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box sx={{ flex: 1, overflowY: { md: 'auto' }, p: 2 }}>
            <InputPanel inputs={inputs} onChange={setInputs} model={dataGridModel} />
          </Box>

          {/* Sticky controls at bottom of sidebar */}
          <Box
            sx={{
              p: 1.5,
              borderTop: '1px solid',
              borderColor: 'divider',
              display: 'flex',
              gap: 1,
              flexWrap: 'wrap',
            }}
          >
            <Tooltip title="Restore all conservative defaults">
              <Button
                size="small"
                variant="outlined"
                startIcon={<RestartAltIcon />}
                onClick={handleReset}
              >
                Reset defaults
              </Button>
            </Tooltip>
            <Tooltip title="Copy a link with your current inputs pre-filled">
              <Button
                size="small"
                variant="outlined"
                startIcon={<ContentCopyIcon />}
                onClick={handleCopyLink}
              >
                Copy link
              </Button>
            </Tooltip>
          </Box>
        </Box>

        {/* Right: outputs */}
        <Box
          component="main"
          sx={{
            flex: 1,
            overflowY: { md: 'auto' },
            p: { xs: 2, md: 3 },
            maxWidth: { md: 'calc(100vw - 380px)', lg: 'calc(100vw - 420px)' },
          }}
        >
          <OutputPanel result={result} inputs={inputs} />
        </Box>
      </Box>

      {/* Copy-link confirmation toast */}
      <Snackbar
        open={copied}
        autoHideDuration={2500}
        onClose={() => setCopied(false)}
        message="Link copied to clipboard"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </ThemeProvider>
  );
}
