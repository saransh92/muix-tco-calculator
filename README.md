# Buy vs Build — MUI X TCO/ROI Calculator

A single-page calculator that quantifies the total cost of building a production-grade
data grid in-house versus licensing MUI X. Aimed at engineering leadership.

**Status:** scaffolded, implementation pending. See `KICKOFF-PROMPT.md` to begin.

## Getting started

```bash
npm install
npm run dev
```

`npm run build` — type-check (`tsc -b`) and production build (`vite build`).

## Project layout

| Path | Purpose |
|---|---|
| `docs/` | The product spec — source of truth |
| `src/engine/` | Calculation engine + type contracts |
| `src/data/` | Component models and benchmark defaults (transcribed from the spec) |
| `src/components/` | UI — inputs and outputs (to be built) |
| `src/theme/` | MUI theme |
| `CLAUDE.md` | Project context for Claude Code |
| `KICKOFF-PROMPT.md` | First instruction to paste into Claude Code |
| `.mcp.json` | Pre-configured MUI MCP server |

## Stack

Vite · React 19 · TypeScript · MUI v9 (`@mui/material`, `@mui/x-charts`, `@mui/x-data-grid`)
