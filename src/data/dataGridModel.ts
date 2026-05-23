/**
 * ComponentModel for MUI X Data Grid — the v1 component.
 * Feature decomposition transcribed verbatim from spec section 6.6.
 * Effort weeks are ESTIMATES (calibration defaults), not measured data — spec section 7.
 *
 * Sum of `typical` across all 12 modules = 48.5 person-weeks (matches the spec).
 */
import type { ComponentModel } from '../engine/types';

export const dataGridModel: ComponentModel = {
  id: 'data-grid',
  label: 'MUI X Data Grid',
  featureModules: [
    {
      id: 'core',
      label: 'Core architecture, layout & row/column virtualization',
      group: 'Core',
      effortWeeks: { low: 4.0, typical: 6.0, high: 9.0 },
    },
    {
      id: 'sorting',
      label: 'Column sorting (single + multi-column)',
      group: 'Sort & filter',
      effortWeeks: { low: 1.0, typical: 1.5, high: 2.0 },
    },
    {
      id: 'filtering',
      label: 'Filtering (column, quick/search, multi-column, header)',
      group: 'Sort & filter',
      effortWeeks: { low: 2.0, typical: 3.5, high: 5.0 },
    },
    {
      id: 'pagination',
      label: 'Pagination',
      group: 'Core',
      effortWeeks: { low: 0.5, typical: 1.0, high: 1.5 },
    },
    {
      id: 'columns',
      label: 'Column features (resize, reorder, pin, autosize, groups)',
      group: 'Columns',
      effortWeeks: { low: 3.0, typical: 4.5, high: 6.0 },
    },
    {
      id: 'rows',
      label: 'Row features (selection, range/cell selection, pinning, reordering)',
      group: 'Rows',
      effortWeeks: { low: 3.0, typical: 4.5, high: 6.0 },
    },
    {
      id: 'editing',
      label: 'Cell & row editing with validation',
      group: 'Editing',
      effortWeeks: { low: 3.0, typical: 4.5, high: 6.0 },
    },
    {
      id: 'export',
      label: 'Export (CSV, print, clipboard copy/paste, Excel)',
      group: 'Export',
      effortWeeks: { low: 2.0, typical: 3.5, high: 5.0 },
      // NOTE: Excel export specifically implies the Premium tier (spec 6.6). v1 keeps
      // tier logic at module granularity; refine if this module is later split.
    },
    {
      id: 'grouping',
      label: 'Grouping & aggregation (tree data, row grouping, aggregation, master-detail, pivoting)',
      group: 'Grouping & aggregation',
      effortWeeks: { low: 5.0, typical: 8.0, high: 12.0 },
      requiresPremium: true,
    },
    {
      id: 'accessibility',
      label: 'Accessibility (WCAG 2.1 AA, ARIA grid pattern, keyboard nav, screen-reader testing)',
      group: 'Accessibility',
      effortWeeks: { low: 3.0, typical: 5.0, high: 8.0 },
    },
    {
      id: 'hardening',
      label: 'Cross-browser, responsive & performance hardening',
      group: 'Hardening',
      effortWeeks: { low: 2.0, typical: 3.5, high: 5.0 },
    },
    {
      id: 'theming',
      label: 'Internal theming/styling API & documentation for consumers',
      group: 'Theming',
      effortWeeks: { low: 2.0, typical: 3.0, high: 5.0 },
    },
  ],
};
