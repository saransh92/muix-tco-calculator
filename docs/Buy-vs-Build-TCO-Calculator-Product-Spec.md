# Buy vs Build TCO/ROI Calculator — Product Spec

**Component scope:** MUI X Data Grid (v1) · extensible to the rest of MUI X
**Audience the tool persuades:** Engineering leadership — Engineering Managers, VPs of Engineering, CTOs
**Document scope:** Product & functional requirements + the TCO/ROI cost model only
**Status:** Build blueprint · Draft 1 · 2026-05-23

---

## 1. Context & objective

The MUI X sales motion has one objection that beats every feature comparison: *"we'll just build it ourselves."* It is named explicitly in the role's mandate, and unlike AG Grid or Bryntum it has no battle card — because it isn't a competitor, it's a belief. Engineering leaders systematically underestimate what an in-house component costs, because the expensive part (maintenance, accessibility, browser drift, the engineer who leaves) is invisible at decision time.

The objective of this tool is to make that invisible cost **visible, quantified, and adjustable**. It converts a gut argument into an arithmetic one, on the buyer's own numbers.

It does three jobs at once: it is a **positioning** asset (reframes the choice), a **sales enablement** asset (an AE can run it live in a deal), and a **demand-gen** asset (a developer on mui.com can run it and forward the result to their manager). This spec covers only the product and the cost model; distribution and instrumentation are deliberately out of scope here.

---

## 2. Scope

**In scope (v1)**
- A single-page, embeddable, client-side calculator for **MUI X Data Grid** vs. an in-house data grid.
- Two calculation modes: **Greenfield** (build vs. buy from scratch) and **Replace** (already have an in-house grid, considering switching).
- Output framed for engineering leadership: total dollars, cost multiple, opportunity cost, breakeven team size, and — in Replace mode — payback period.

**Architected for, but not built in v1**
- Other MUI X components (Charts, Date/Time Pickers, Tree View, Scheduler) plug in as additional "component models" against the same calculation engine (see §5.6).

**Out of scope for this document**
- GTM and distribution (mui.com placement, AE enablement, lead capture).
- Success metrics, analytics instrumentation, and rollout phasing.
- Pricing of competitors (AG Grid, Bryntum) — this tool is buy *vs. build*, not buy vs. buy.

---

## 3. Design principles — directions to develop vs. avoid

These are the sharpened requirements. They exist because a TCO calculator fails in predictable ways, and the audience (technical, skeptical) will spot every one.

**Develop:**

1. **Decompose the build; never use a magic number.** The build cost is the sum of feature modules the team explicitly selects (§6.6). An engineer can audit every line. A black-box "3–6 months" estimate gets rejected on sight.
2. **Surface the iceberg.** Initial build is the visible tip. Maintenance, accessibility compliance, browser/React-version drift, and key-person risk are the submerged 80%. The model's center of gravity is the multi-year tail, not the build sprint.
3. **Make opportunity cost a first-class output.** The strongest argument for an engineering leader is not dollars — it is that engineers building grid infrastructure are not building the product's differentiating features. Report person-months diverted and time-to-market delay.
4. **Multi-year horizon.** Buy vs. build only resolves over time: build front-loads a spike, buy is a flat recurring line. Default to a 3-year horizon, configurable 1–5.
5. **Credibility through adjustability.** Every assumption is visible and editable, defaults are *conservative* (favorable to building), and outputs are ranges, not false-precise points. The persuasive moment is when a skeptic plugs in their own optimistic numbers and the result still favors buying.
6. **Dogfood the product.** Build the calculator itself with MUI's own components — MUI X Charts for the cost curve, MUI X Data Grid for the line-item breakdown. The artifact becomes a live demo of the thing it is selling.

**Avoid:**

1. **No false precision.** Never output "$487,231." Output rounded ranges with an explicit ± band. Precision the model cannot support reads as dishonest.
2. **No overclaiming.** Do not inflate build cost. The audience is technical; one absurd number discredits the whole tool. Conservative defaults are a feature.
3. **No invented revenue.** Opportunity cost is expressed in engineering capacity and calendar time, not a fabricated revenue-impact figure.
4. **No competitor creep.** Keep AG Grid / Bryntum out — they belong in a battle card. Mixing them dilutes the one argument this tool exists to make.
5. **No email wall before results.** Gating the output destroys the developer trust that makes the tool spread. (Distribution is out of scope here, but the UX must not assume a gate.)
6. **No "buy always wins" theatre.** Include an honest "when building is the right call" section (§6.7). A tool that can only ever say one thing is propaganda; one that concedes the edge cases is trusted on the main case.

---

## 4. Personas & primary use cases

| Persona | Where they meet the tool | What they need from it |
|---|---|---|
| **Engineering Manager** (recommends) | mui.com, or sent a link by an engineer | A defensible number to take to their VP; a shareable result |
| **VP Eng / CTO** (approves budget) | AE shares it in a deal; or forwarded internally | 3-year TCO, opportunity cost, "is this even a real decision" |
| **Frontend engineer** (champion) | mui.com docs/pricing | Ammunition to make the internal case upward — the shareable URL is for them |
| **MUI Account Executive** | Runs it live on a call | Inputs the prospect's real numbers; produces an artifact to leave behind |

**Primary use case:** A prospect says "we can build this ourselves." The AE (or the prospect) opens the calculator, enters the team's real size, region, and required features, and the tool produces a 3-year cost comparison and an opportunity-cost figure that reframes the conversation.

---

## 5. Functional requirements

### 5.1 Page structure

Single page, three zones, no navigation away from the page:

1. **Inputs** — three collapsible groups (Team & cost, Requirements, Assumptions).
2. **Headline result** — sticky/always-visible: the one-sentence comparison + the cost multiple.
3. **Detail** — cumulative cost chart, line-item breakdown table, opportunity-cost panel, breakeven callout, and the editable assumptions footer.

Recalculation is **real-time**: any input change updates all outputs immediately, with no "Calculate" button.

### 5.2 Inputs

**Group A — Team & cost**

| Field | Type | Default | Bounds / notes |
|---|---|---|---|
| Front-end team size | integer | 6 | ≥ 1. Count = concurrent front-end devs contributing front-end code (matches MUI X license-counting rule). |
| Loaded engineer cost | preset or custom | US average ($220k/yr) | Presets in §6.5. "Loaded" = salary + on-costs. Drives both build cost and opportunity cost. |
| Engineers assigned to build | integer | 2 | ≥ 1. Used only for the time-to-market (calendar) estimate. |

**Group B — Requirements (which Data Grid capabilities the team actually needs)**

A grouped checklist of the 12 capability modules in §6.6 (core, columns, rows, sorting/filtering, editing, export, grouping & aggregation, accessibility, hardening, theming). Each selected module adds its effort estimate to the build, and the selection drives the recommended MUI X tier (grouping/aggregation/pivoting/Excel export ⇒ Premium; otherwise Pro). Default selection: a "typical enterprise grid" basket — all modules except pivoting.

**Group C — Assumptions (advanced; pre-filled with conservative defaults)**

| Field | Type | Default | Notes |
|---|---|---|---|
| Mode | Greenfield / Replace | Greenfield | Replace mode unlocks two extra fields (§6.3). |
| Time horizon | 1–5 years | 3 | The TCO window. |
| Maintenance intensity | Low 15% / Moderate 20% / High 25% | Moderate (20%) | Annual maintenance as % of initial build cost. |
| Annual license escalation | 0–7% | 7% | MUI states up to 7%/yr at renewal. Defaulting high keeps the *buy* side conservative. |
| Build contingency factor | 1.1–1.5 | 1.3 | Multiplier on raw feature effort for integration, coordination, and unknowns. |
| MUI X tier | Pro / Premium | Auto-recommended | Derived from Group B; user can override. |

### 5.3 Calculation logic

All formulas are defined in §6. The UI layer only collects inputs, calls the calculation engine, and renders outputs — it contains no business logic of its own (this keeps the engine reusable across future component models).

### 5.4 Outputs

1. **Headline statement** — e.g. *"Over 3 years, building this grid in-house costs roughly **$480k**. Licensing MUI X for your team costs roughly **$19k**."*
2. **Cost multiple** — *"Building costs about **26× more**."*
3. **N-year TCO** — Build vs. Buy, each shown as a rounded range with a ± band.
4. **Cumulative cost-over-time chart** — area/line chart (MUI X Charts), build vs. buy, year by year. Build shows the front-loaded spike + maintenance slope; buy shows the near-flat recurring line.
5. **Line-item breakdown table** — (MUI X Data Grid) every build module → person-weeks → cost; every buy line → cost. Fully auditable.
6. **Opportunity-cost panel** — person-months of senior frontend capacity consumed by the build; time-to-market delay in calendar months; ongoing maintenance expressed as a fraction of an FTE.
7. **Breakeven team size** — *"Building only becomes cheaper than licensing above roughly **N licensed front-end developers**."*
8. **License reframe** — *"Your team's entire N-year MUI X license ≈ **W weeks** of one engineer's time."*
9. **Payback period** *(Replace mode only)* — migration cost ÷ annual maintenance saved.
10. **Assumptions footer** — every assumption restated and editable inline.
11. **"When building is the right call"** — a short, honest static note (§6.7).

### 5.5 Behaviors

- **Shareable URL** — full input state encoded in query parameters. This is the champion-to-approver handoff: an engineer runs it, forwards the link, the VP sees the same result. Highest-priority behavior after recalculation.
- **Tier auto-recommendation** — recomputed whenever Group B changes; override is sticky until Group B changes again.
- **Reset to conservative defaults** — one control restores all assumptions.
- **Export result** — print stylesheet / "save as PDF" so the result can be attached to a written business case (the async, written culture of the buyer matters here).
- **No gating** — results render immediately; no email or form wall.
- **Ranges, not points** — all currency outputs rounded to 2 significant figures with a ± band derived from the low/high effort estimates.

### 5.6 Extensibility — data model

The calculation engine is **component-agnostic**. Component-specific data lives in a `ComponentModel` object:

```
ComponentModel
  id                "data-grid"
  label             "MUI X Data Grid"
  tierRules         logic mapping selected modules → Pro | Premium
  featureModules[]  { id, label, group, effortWeeks: {low, typical, high}, requiresTier }
```

v1 ships exactly one `ComponentModel` (`data-grid`). Charts, Pickers, Tree View, and Scheduler are added later as additional `ComponentModel` objects with no change to the engine, the UI, or the cost formulas. A component selector sits at the top of the page, disabled in v1 while only one model exists.

### 5.7 Non-functional & build requirements

- **Built with MUI's own products** — Material UI for layout and form controls, MUI X Charts for the cost curve, MUI X Data Grid for the breakdown table. The calculator is itself a working demo; this is non-negotiable.
- **Client-side only** — all logic is arithmetic; no backend, no database. Deployable as a static page and as an embeddable widget.
- **Accessible** — the calculator must meet WCAG 2.1 AA with full keyboard navigation. A tool whose argument is "accessibility is expensive to build" cannot itself be inaccessible.
- **Responsive** — usable on mobile; an EM may open the shared link on a phone.
- **Fast** — interactive in under ~2 seconds.
- **Implementation** — component usage can be scaffolded and validated against current MUI APIs via MUI's MCP server.

---

## 6. TCO / ROI cost model

### 6.1 Overview

Total Cost of Ownership is compared over an **N-year horizon** (default 3). The **Build** path is a large upfront cost plus a recurring maintenance tail. The **Buy** path is a small one-time adoption cost plus a recurring license. All currency in USD.

Helper: **loaded weekly cost** `W = loadedAnnualCost / 46` — 46 productive weeks/year after holidays, PTO, and ramp. *(Flagged estimate — see §7.)*

### 6.2 Build path

```
buildEffort_weeks   = Σ(typicalWeeks of each selected module) × contingencyFactor
initialBuildCost    = buildEffort_weeks × W
annualMaintenance   = maintenanceRate × initialBuildCost
buildTCO(N)         = initialBuildCost + (annualMaintenance × N)

timeToMarket_months = (buildEffort_weeks / engineersAssignedToBuild) / 4.33
opportunityCost     = buildEffort_weeks / 4.33   →  person-months of senior FE capacity
maintenanceFTE      = annualMaintenance / loadedAnnualCost
```

A **low/high band** is produced by re-running `buildEffort_weeks` with the `low` and `high` module estimates; this band drives the ± range on every build output. Time-to-market assumes near-linear parallelization — real timelines run longer once coordination overhead is included; the UI notes this.

### 6.3 Buy path

```
licensedDevs        = front-end team size
year1License        = licensedDevs × tierPricePerDev          (Pro 299 | Premium 599)
licenseCost(y)      = year1License × (1 + escalation)^(y-1)
totalLicense(N)     = Σ licenseCost(y) for y = 1..N
adoptionCost        = adoptionWeeks × W                        (default 1.5 weeks: install, license key, integration, learning)
buyTCO(N)           = totalLicense(N) + adoptionCost
```

**Replace mode** adds two inputs and one output:

```
Inputs:  existingGridAnnualMaintenance,  migrationEffortWeeks
migrationCost  = migrationEffortWeeks × W
annualSaving   = existingGridAnnualMaintenance − licenseCost(year 1)
paybackPeriod  = migrationCost / annualSaving      → years
```

### 6.4 Derived outputs

```
netSavings        = buildTCO(N) − buyTCO(N)
costMultiple      = buildTCO(N) / buyTCO(N)
licenseInEngWeeks = buyTCO(N) / W
breakevenDevs     = buildTCO(N) / (perDev N-year escalated license cost)
```

`breakevenDevs` answers the honest question directly: build cost is roughly fixed regardless of team size, while license cost scales linearly with developers — so there is a team size above which building is genuinely cheaper. Reporting it builds trust and, for almost all real teams, lands in the hundreds.

### 6.5 Default benchmarks & sources

**Loaded engineer cost presets** *(annual USD, fully loaded — flagged estimates, §7)*

| Preset | Approx. base | Loaded (~1.3× base) |
|---|---|---|
| US — major tech hubs | ~$215,000 | ~$280,000 |
| US — national average *(default)* | ~$165,000 | ~$220,000 |
| Western Europe | ~€100,000 | ~$140,000 |
| Eastern Europe | ~$60,000 | ~$80,000 |
| Custom | — | user-entered |

US base figures bracket published 2026 medians (Glassdoor ~$183k; ZipRecruiter ~$147k). The **1.3× loaded multiplier** (payroll taxes, benefits, equipment, software, facilities, recruiting amortization) is a standard industry heuristic, commonly cited as 1.25–1.4× — *not a single sourced figure.*

**Maintenance rate** — 15% / 20% / 25%. The 15–25%-of-build-cost-per-year band is a decades-stable industry benchmark for software maintenance.

**MUI X license prices** *(verified on mui.com/pricing, May 2026, post the April 8 2026 restructure)* — Pro **$299**/dev/yr · Premium **$599**/dev/yr · Enterprise **$1,399**/dev/yr (Enterprise min. 15 seats). Annual model; up to 7%/yr renewal increase; volume discounts at 25+ developers (not modeled in v1).

### 6.6 Feature-effort decomposition — MUI X Data Grid

Person-weeks for one senior frontend engineer to build each capability to a production, feature-comparable standard. **These week ranges are estimates, not measured data** (§7) — they are calibration defaults the user overrides with their own numbers.

| # | Module | Group | Low | Typical | High |
|---|---|---|---|---|---|
| 1 | Core architecture, layout & row/column virtualization | Core | 4.0 | 6.0 | 9.0 |
| 2 | Column sorting (single + multi-column) | Sort/Filter | 1.0 | 1.5 | 2.0 |
| 3 | Filtering (column, quick/search, multi-column, header) | Sort/Filter | 2.0 | 3.5 | 5.0 |
| 4 | Pagination | Core | 0.5 | 1.0 | 1.5 |
| 5 | Column features (resize, reorder, pin, autosize, groups) | Columns | 3.0 | 4.5 | 6.0 |
| 6 | Row features (selection, range/cell selection, pinning, reordering) | Rows | 3.0 | 4.5 | 6.0 |
| 7 | Cell & row editing with validation | Editing | 3.0 | 4.5 | 6.0 |
| 8 | Export (CSV, print, clipboard copy/paste, Excel) | Export | 2.0 | 3.5 | 5.0 |
| 9 | Grouping & aggregation (tree data, row grouping, aggregation, master-detail, pivoting) | Grouping | 5.0 | 8.0 | 12.0 |
| 10 | Accessibility (WCAG 2.1 AA, ARIA grid pattern, keyboard nav, screen-reader testing) | A11y | 3.0 | 5.0 | 8.0 |
| 11 | Cross-browser, responsive & performance hardening | Hardening | 2.0 | 3.5 | 5.0 |
| 12 | Internal theming/styling API & documentation for consumers | Theming | 2.0 | 3.0 | 5.0 |
| | **Total — all modules** | | **30.5** | **48.5** | **70.5** |

Module 9's tier-mapping rule: selecting row grouping, aggregation, pivoting, or Excel export sets the recommended tier to **Premium**; otherwise **Pro**.

### 6.7 Worked example

*Inputs:* 6 front-end engineers · US national average ($220,000/yr loaded) · 2 engineers on the build · all 12 modules selected at *typical* effort · Greenfield · 3-year horizon · 20% maintenance · 7% escalation · 1.3 contingency.

```
W                 = 220,000 / 46            = $4,783 / week
buildEffort_weeks = 48.5 × 1.3               = 63.0 weeks
initialBuildCost  = 63.0 × 4,783             = ~$301,000
annualMaintenance = 0.20 × 301,000           = ~$60,300
buildTCO(3)       = 301,000 + 60,300 × 3     = ~$482,000

tier              = Premium (grouping/aggregation/Excel selected)
year1License      = 6 × 599                  = $3,594
totalLicense(3)   = 3,594 + 3,846 + 4,115    = $11,555
adoptionCost      = 1.5 × 4,783              = ~$7,200
buyTCO(3)         = 11,555 + 7,200           = ~$18,700

netSavings        = 482,000 − 18,700         = ~$463,000
costMultiple      = 482,000 / 18,700         = ~26×
opportunityCost   = 63.0 / 4.33              = ~14.5 person-months of senior FE capacity
timeToMarket      = (63.0 / 2) / 4.33        = ~7.3 calendar months
maintenanceFTE    = 60,300 / 220,000         = ~0.27 FTE, ongoing
licenseInEngWeeks = 18,700 / 4,783           = ~3.9 weeks
breakevenDevs     = 482,000 / ~1,926         = ~250 licensed front-end developers
```

**Reading:** for a typical 6-person frontend team, three years of MUI X Premium costs less than **4 weeks** of a single engineer's time. Building the equivalent diverts roughly **14.5 person-months** from the product roadmap and delays a comparable grid by **~7 months** — and it would take a frontend team of **~250 developers** before building in-house became the cheaper option.

**When building *is* the right call** *(the honest counter-case the tool states plainly):*
- The requirement is genuinely outside MUI X's feature set, and the grid is itself a core, differentiating part of the product.
- The team is very large (see breakeven) *and* needs only a narrow slice of functionality.
- There is a hard constraint — regulatory, security, or licensing — that rules out a third-party dependency.
For most teams, none of these hold, which is precisely why the objection persists on instinct rather than arithmetic.

---

## 7. Assumptions, limitations & flagged estimates

**Explicitly flagged as estimates (not measured or sourced facts):**
- All feature-effort week ranges in §6.6 — informed estimates of build effort, intended as user-adjustable calibration defaults, not benchmarked data.
- The 1.3× loaded-cost multiplier — an industry rule of thumb (1.25–1.4×), not a sourced figure.
- The regional loaded-cost presets in §6.5 — rough brackets; real cost varies widely by company and city.
- 46 productive weeks/year — a reasonable planning assumption, not a measured value.
- Time-to-market assumes near-linear parallelization; real coordination overhead makes it conservative (i.e., real delay tends to be longer).

**Verified facts:** MUI X license prices and the April 8 2026 restructure (mui.com, May 2026); the 15–25% software-maintenance band; published 2026 US senior-frontend salary medians.

**Deliberate model limitations (all of which favor *buy* — omitted to stay conservative):**
- No value assigned to MUI X's included support, security/compliance documentation, roadmap, or AI features.
- No cost assigned to in-house key-person risk, hiring/ramp risk, or the security-review burden of a homegrown component.
- The model assumes an in-house build reaches feature parity; most real builds ship feature-*partial* — so real-world build cost is lower, but so is capability. The tool should state this rather than hide it.
- No fabricated revenue figure for opportunity cost — capacity and calendar time only.

**Open questions for the team:**
1. Confirm the single- vs. multi-application license modifier so the buy side can reflect it (the pricing page shows the per-dev base; multi-app is a modifier on top).
2. Calibrate §6.6 against reality — ideally short interviews with 3–5 MUI X customers who previously ran an in-house grid. This is the single highest-leverage way to make the tool unimpeachable.
3. Confirm whether v1 stays ungated (recommended) — a decision that belongs to the out-of-scope GTM workstream but constrains the UX.

---

## Sources

- [MUI — Pricing](https://mui.com/pricing/)
- [MUI — Upcoming Changes to MUI X Pricing and Licensing in 2026](https://mui.com/blog/2026-mui-x-price-changes/)
- [Glassdoor — Senior Front End Engineer salary](https://www.glassdoor.com/Salaries/senior-front-end-engineer-salary-SRCH_KO0,25.htm)
- [ZipRecruiter — Senior Front End Engineer salary](https://www.ziprecruiter.com/Salaries/Senior-Front-End-Engineer-Salary)
- [Software Maintenance Cost Percentage: 2026 Industry Benchmarks](https://pegotec.net/software-maintenance-cost-percentage-2026-industry-benchmarks/)
- [adevs — Software Maintenance Costs 2026](https://adevs.com/blog/software-maintenance-costs/)
