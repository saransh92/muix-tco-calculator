# Kickoff prompt — paste this into Claude Code

Open Claude Code in this folder (`tco-calculator/`), approve the `mui-mcp` server when
prompted, then paste the text below the line as your first message.

---

Build the Buy vs Build TCO/ROI calculator. The full spec is in
`docs/Buy-vs-Build-TCO-Calculator-Product-Spec.md` — read it first, and read `CLAUDE.md`.
The spec is the source of truth.

Context: this is a single-page, client-side calculator that compares the cost of building
a production data grid in-house versus licensing MUI X. The audience is engineering
leadership, so outputs are framed as dollars, cost multiple, opportunity cost, and breakeven
team size. The project is already scaffolded (Vite + React 19 + TypeScript + MUI v9).
`src/App.tsx` is a placeholder. `src/engine/types.ts`, `src/data/dataGridModel.ts`, and
`src/data/benchmarks.ts` already hold the verified type contracts and numbers — build on
them, do not redo them.

Work in this order, and run `npm run build` after each step to keep it green:

1. **Calculation engine** (`src/engine/`) — implement the TCO model from spec §6.2–6.4 as
   pure functions, no React. Input: a `ComponentModel` + `CalculatorInputs`. Output: build
   path, buy path, and derived metrics (net savings, cost multiple, breakeven team size,
   opportunity cost, time-to-market), each with a low/high band.

2. **Verify the engine** — add Vitest and a test that reproduces the worked example in spec
   §6.7: a 6-engineer US team, all 12 modules, 3-year horizon → ≈ $482k build TCO, ≈ $18.7k
   buy TCO, ≈ 26× cost multiple, ≈ 250-developer breakeven, ≈ 14.5 person-months of
   opportunity cost. The engine is not done until this test passes.

3. **Inputs UI** (`src/components/`) — the three input groups from spec §5.2 with the
   conservative defaults. Real-time recalculation — no Calculate button.

4. **Outputs UI** — the outputs in spec §5.4. Use `@mui/x-charts` for the cumulative
   cost-over-time chart and `@mui/x-data-grid` for the line-item cost breakdown table.
   Building the calculator with MUI X is intentional — it doubles as a product demo.

5. **Behaviors & polish** — shareable URL state (spec §5.5), outputs as rounded ranges not
   false-precise numbers, and the calculator itself meeting WCAG 2.1 AA.

Build Greenfield mode first; Replace mode (spec §6.3 — the payback-period path) can follow.
For any MUI component or API question, use the `mui-mcp` server. Ask me if the spec is
ambiguous rather than guessing.
