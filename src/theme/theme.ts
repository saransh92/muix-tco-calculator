import { createTheme } from '@mui/material/styles';

/**
 * Base theme for the Buy vs Build TCO/ROI Calculator.
 * Uses an MUI-brand-style blue as the primary colour. Extend as the UI takes shape
 * (typography scale, dark mode, density) per the product spec.
 */
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#007FFF' },
  },
  shape: { borderRadius: 8 },
});
