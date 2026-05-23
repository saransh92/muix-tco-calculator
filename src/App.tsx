import {
  ThemeProvider,
  CssBaseline,
  Container,
  Box,
  Typography,
  Paper,
  Chip,
  Stack,
} from '@mui/material';
import { theme } from './theme/theme';
import { dataGridModel } from './data/dataGridModel';

/**
 * SCAFFOLD ONLY — not the finished calculator.
 *
 * This renders a placeholder that confirms MUI is wired up and the spec's data
 * model imports cleanly. Replace it with the real calculator: see KICKOFF-PROMPT.md
 * and docs/Buy-vs-Build-TCO-Calculator-Product-Spec.md.
 */
function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Box>
            <Chip label="Scaffold — ready for implementation" color="primary" size="small" />
            <Typography variant="h3" component="h1" sx={{ mt: 2, fontWeight: 700 }}>
              Buy vs Build — MUI X TCO / ROI Calculator
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
              This project is scaffolded but not yet implemented. The product spec is in{' '}
              <code>docs/Buy-vs-Build-TCO-Calculator-Product-Spec.md</code>. Build the
              calculation engine, inputs, and outputs against that spec — start from{' '}
              <code>KICKOFF-PROMPT.md</code>.
            </Typography>
          </Box>

          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Verification — spec data model loaded
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {dataGridModel.label}: {dataGridModel.featureModules.length} feature modules
              imported from spec section 6.6.
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
              {dataGridModel.featureModules.map((m) => (
                <Chip
                  key={m.id}
                  label={m.label.split(' (')[0]}
                  size="small"
                  variant="outlined"
                />
              ))}
            </Stack>
          </Paper>
        </Stack>
      </Container>
    </ThemeProvider>
  );
}

export default App;
