# TCO/ROI Calculator — project context

A Buy vs Build TCO/ROI calculator for MUI X. It quantifies what it costs an engineering
team to build a production-grade data grid in-house versus licensing MUI X. The audience
it must persuade is engineering leadership — Engineering Managers, VPs of Engineering, CTOs.

## Source of truth

`docs/Buy-vs-Build-TCO-Calculator-Product-Spec.md` is the spec. Build to it. Code comments
reference its section numbers (e.g. "spec §6.2") — follow them. If something is ambiguous,
ask rather than guess.

## Status

Scaffolded, not implemented. The calculation engine and the UI do not exist yet —
`src/App.tsx` is a placeholder. Start from `KICKOFF-PROMPT.md`.

## Stack

- Vite + React 19 + TypeScript
- MUI v9 — `@mui/material` (UI), `@mui/x-charts` + `@mui/x-data-grid` (outputs)
- Client-side only: no backend, no database. All logic is arithmetic.

## First run

`node_modules` is not committed. Run `npm install`, then `npm run dev`.
`npm run build` runs `tsc -b && vite build` and must stay green — it has been verified to pass on the scaffold.

## What is already in place — build on it, don't redo it

- `src/engine/types.ts` — type contracts: `ComponentModel`, `FeatureModule`, `CalculatorInputs`.
- `src/data/dataGridModel.ts` — the Data Grid feature decomposition (spec §6.6).
- `src/data/benchmarks.ts` — default benchmarks and MUI X license prices (spec §6.5).
- `src/theme/theme.ts` — base MUI theme.

The numbers in the data files are transcribed from the verified spec. Do not change them
without a stated reason.

## What to build

- `src/engine/` — a component-agnostic calculation engine (spec §6.2–6.4). Keep it pure
  (no React) so it is unit-testable.
- `src/components/` — the inputs and outputs UI (spec §5).
- The engine must reproduce the worked example in spec §6.7 — treat those numbers as a test.

## Architecture principle

The engine is COMPONENT-AGNOSTIC: it consumes a `ComponentModel` + `CalculatorInputs`.
v1 ships one model (`data-grid`); Charts, Pickers, and Tree View plug in later with no
engine change. Do not hard-code Data Grid assumptions into the engine.

## Build the outputs with MUI's own products

This calculator doubles as a live demo of MUI X. Use `@mui/x-charts` for the cumulative
cost-over-time curve and `@mui/x-data-grid` for the line-item cost breakdown. Intentional.

## Use the MUI MCP server for MUI questions

The MUI MCP server is pre-configured in `.mcp.json` — approve it when Claude Code prompts.
For any MUI API question:

1. call the `useMuiDocs` tool to fetch the docs of the package relevant to the question
2. call the `fetchDocs` tool for additional docs, using ONLY URLs from the returned content
3. repeat steps 1–2 until all relevant docs are fetched
4. answer from the fetched content

## Conventions

- Currency outputs are rounded ranges with a ± band — never false-precise point figures (spec §3).
- No email or form gate before showing results.
- The calculator itself must meet WCAG 2.1 AA with full keyboard navigation — it argues that
  accessibility is expensive to build, so it must not fail it.
