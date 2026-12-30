# Helm.Tools — Five New Maritime Calculators Implementation Plan

**Status:** Owner-approved implementation plan. Implementation is authorized subject to the source-verification, testing, review and release gates below.
**Scope:** Add five grouped calculators to the existing static Helm.Tools application, with a shared expandable teaching explanation for every result.

## 1. Goals and non-goals

### Goals
- Add five homepage entries: Route Calculator; Course to Steer; Wheel-Over Point; Distance Off; Draft Survey.
- Group related methods inside each calculator, following the existing Speed / Time / Distance pattern.
- Add a reusable **Detailed Calculation** disclosure, collapsed by default, to all five calculators.
- Explain calculations in a cadet-friendly style while retaining standard nautical terminology, formulas, units and sign conventions.
- Keep calculations local, offline-capable and free of runtime network dependencies.
- Verify every implemented method against two independent authoritative sources and worked examples before accepting implementation.

### Non-goals
- No separate homepage entries for Rhumb Line, Great Circle or Draft Survey sub-calculations.
- No separate Route Plan calculator.
- No compass, celestial-navigation, nautical-almanac or moon-phase features; these belong in Helm Almanac.
- No automatic chart, tide, weather or current data services.
- No generic hydrostatic tables or invented vessel manoeuvring particulars.
- No changes to existing calculator formulas, stable IDs, saved preferences, themes or production configuration.

## 2. Homepage information architecture

| Homepage entry | Grouped modes |
|---|---|
| Route Calculator | Direct/WGS-84, Rhumb Line, Great Circle |
| Course to Steer | Course to steer from current; resulting track/speed from course and current |
| Wheel-Over Point | Radius-based estimate; vessel-data-based wheel-over using advance/transfer or approved manoeuvring data |
| Distance Off | Two bearings and run; doubling the angle on the bow; bow-and-beam; distance abeam; running fix where inputs support it |
| Draft Survey | Initial/final survey; draft corrections; displacement; density correction; deductions; cargo quantity |

Use existing homepage navigation, calculator cards, theme tokens, touch targets and interaction conventions. Do not redesign the homepage or change existing tool order/IDs without owner approval.

## 3. Shared Detailed Calculation experience

### User experience
- A disclosure row labelled **Detailed Calculation** appears below the result.
- It is collapsed by default and expands on tap/click.
- The expanded panel is readable on narrow mobile screens and works with keyboard and assistive technology.
- Explanations use simple teaching language but preserve textbook terminology.
- The panel is available offline and does not fetch explanations from a server.

### Required content
1. **Given:** all input values, units and direction conventions.
2. **Find:** the quantity being calculated.
3. **Formula:** textbook formula, with symbols defined.
4. **Substitution:** actual entered values substituted into the formula.
5. **Intermediate steps:** conversions, components, corrections and intermediate results.
6. **Result:** the same numerical result shown in the result card, with units and rounding.
7. **Assumptions / limitations:** method limitations, required source data and warnings.
8. **References:** source title, issuing organisation, edition/revision and page/section for the verified method.

### Engineering design
- Calculation engines return both the numerical result and a structured calculation trace.
- The UI renders the trace; it must not independently recalculate the answer.
- Trace records support ordered steps, formula text, symbol definitions, substituted values, units, explanatory text, warnings and source references.
- Keep numerical calculations separate from presentation strings so tests can assert underlying values.
- Do not generate a trace from a second formula implementation. It must describe the exact path used by the calculation engine.
- If a method cannot provide a trustworthy trace, do not fabricate an explanation; show an explicit unavailable state until implemented.

## 4. Calculator specifications

### 4.1 Route Calculator

**Modes:** Direct/WGS-84 inverse solution; Rhumb Line; Great Circle.

**Inputs:** Departure and destination latitude/longitude. Accept clearly labelled degrees/minutes and decimal-degree formats, with explicit N/S and E/W selection.

**Outputs:** Distance in nautical miles; initial course/bearing; final course/bearing where applicable; intermediate position at a requested distance or route fraction where supported; method label and assumptions.

**Edge cases:** Antimeridian crossing; coincident/nearly coincident points; near-antipodal and non-unique route cases; high latitudes and polar limitations for rhumb-line calculations; bearing normalization; zero distance; invalid coordinate ranges and conflicting hemisphere/sign input.

**Acceptance:** Methods are distinct selectable modes; selected method is visible with the result; normal, antimeridian, high-latitude and edge cases have independent reference tests; intermediate positions are tested against the selected route method.

### 4.2 Course to Steer

**Modes:** (a) Calculate course to steer and speed of advance from desired track, vessel speed through water and current set/drift. (b) Calculate resulting course made good and speed over ground from vessel course/speed and current.

**Inputs:** Desired track or vessel course, vessel speed through water, current set and drift, and explicit true-bearing/current-flow convention.

**Outputs:** Course to steer or resulting course made good; speed of advance/speed over ground; cross-track and along-track current components where useful; warnings for impossible or degenerate vector solutions.

**Edge cases:** Zero current and vessel speed; current directly with/against/across track; current stronger than vessel speed and no feasible solution; angle wraparound at 000°/360°.

Current set is the direction TOWARDS which water flows. Do not confuse it with wind direction, conventionally named by where it comes FROM. Do not silently apply true/magnetic conversion; if offered, variation/deviation inputs and labels must be explicit and separately tested.

**Acceptance:** Both modes use documented vector conventions. Reverse-mode outputs agree with forward-mode reconstruction within a defined tolerance. Source-backed worked examples pass.

### 4.3 Wheel-Over Point

**Modes:** (a) Simplified radius-based estimate, clearly labelled as an estimate. (b) Vessel-data mode using supplied manoeuvring particulars, such as advance, transfer, turning radius/curves or approved wheelhouse-poster data.

**Inputs:** Present position and planned track; present course and new course/alteration angle; vessel speed where required; turning radius or vessel-specific manoeuvring data required by the selected method.

**Outputs:** Wheel-over distance and geographic position; course alteration and turn direction; turning geometry/diagram; data source and method used.

**Edge cases:** Port/starboard turns; small, large and near-180° alterations; missing/contradictory manoeuvring data; unit and speed dependence. Advance, transfer, tactical diameter and turning radius must not be treated as interchangeable.

**Acceptance:** No generic vessel characteristics are presented as actual ship data. The UI distinguishes estimates from vessel-specific calculations. Test against independently sourced worked examples and geometric cases. Warn that the result must be checked against approved vessel manoeuvring information and the passage plan.

### 4.4 Distance Off

**Grouped methods:** Two bearings with distance run between observations; doubling the angle on the bow; bow-and-beam/distance abeam; distance abeam from known relative bearing and range/speed geometry where supported; running fix using observations separated by known run and time.

**Inputs:** Bearings and observation times; vessel course and speed/distance run between observations; landmark bearing or relative bearing as required; explicit bearing reference (true, magnetic or relative) and units.

**Outputs:** Distance off; relevant fix/position or time/distance result where supported; method assumptions and observation sequence.

**Edge cases:** Bearing wraparound; invalid/zero run; parallel or near-parallel geometry; ambiguous/insufficient observations; explicit bearing-change direction and sign conventions.

**Acceptance:** Each method is a separate mode with validated inputs. Insufficient observations cannot produce a result. Worked examples match independent references. Do not imply chart-quality position accuracy from approximate bearing observations.

### 4.5 Draft Survey

**Stages:** Stage 1 core initial/final survey and cargo quantity. Stage 2 advanced corrections only after source sequence and required vessel hydrostatic data are verified.

**Inputs:** Initial/final observed drafts at required marks/sides; vessel hydrostatic particulars/table values supplied by the user or entered from approved vessel documents; water density for each survey condition; required displacement and relevant LCF/MTC/TPC or other correction parameters; ballast, fuel, fresh water, stores, constants and other deductions/additions required by the selected procedure.

**Outputs:** Corrected mean drafts and trim/list data where supported; displacement for each condition; density-corrected displacement; net cargo quantity with itemised deductions/additions; detailed trace and missing-data warnings.

**Safety/data boundaries:** Never embed invented or generic vessel hydrostatic tables. Require approved vessel-specific hydrostatic particulars. Do not apply trim, hogging/sagging or other corrections unless required data and method are supported and sourced. Distinguish observed, corrected and interpolated values. Show the exact density and hydrostatic data used. The result must be checked against approved stability information and survey procedure.

**Acceptance:** Initial/final cases pass independently verified examples; each correction is itemised and testable; missing hydrostatic data blocks a definitive result rather than silently assuming values; independent review verifies the full cargo-quantity sequence.

## 5. Two-source verification gate — mandatory before coding each method

No formula or teaching sequence is approved solely because it appears in an informal website or a single textbook. For every calculation mode:

1. Identify two independent authoritative sources.
2. Prefer official government/navigation publications, maritime administration guidance or recognised professional technical publications.
3. Record exact publication title, issuing body, edition/revision/date, chapter/section and page/table/figure.
4. Extract the formula, definitions, units, sign/direction conventions, correction sequence and stated limitations.
5. Compare the sources and record differences rather than silently reconciling them.
6. Resolve disagreements using source applicability and the selected method's operational context.
7. Reproduce at least one worked example from each source where available.
8. Create independent expected-value tests before implementing the method.
9. If two suitable sources cannot be located, mark the method blocked and ask the owner before substituting another source or reducing the requirement.

### Candidate source register

These are research candidates, not claims that every selected formula has already been verified:

| Calculator | Candidate authoritative sources | Verification notes |
|---|---|---|
| Route Calculator | NGA, The American Practical Navigator (Bowditch); USCG navigation publications or recognised official navigation training material | Verify WGS-84, rhumb-line and great-circle methods, coordinate and bearing conventions. Record edition and exact sections. |
| Course to Steer | NGA, The American Practical Navigator (Bowditch); USCG navigation publications or official current-navigation training material | Verify vector triangle, set/drift convention, course-to-steer and speed-of-advance equations. |
| Wheel-Over Point | Flag-state/administration guidance on manoeuvring information, including MCA guidance where applicable; official navigation or ship-manoeuvring reference | Confirm calculations use ship-specific data. Verify advance/transfer and any geometric approximation separately. |
| Distance Off | NGA, The American Practical Navigator (Bowditch); USCG navigation publications or official coastal-navigation training material | Verify each bearing method independently, including assumptions and bearing/run conventions. |
| Draft Survey | Recognised maritime administration or official survey guidance; recognised professional draft-survey technical publication | Establish two genuinely independent authoritative references for the complete correction sequence. Vessel stability/hydrostatic documents are input data, not generic reference substitutes. |

**Source status:** Candidate identification only. Phase 0 must replace this register with exact checked citations and a per-method verification matrix before implementation starts. Do not mark a method source-verified until both sources and worked examples have been inspected.

## 6. Phased implementation

| Phase | Scope | Exit gate |
|---|---|---|
| 0. Baseline and source verification | Read app/design/tests; create method-by-method source matrix; inspect two sources and worked examples; define formulas, units, edge cases and expected values. | Owner can review five calculation specifications and source evidence before coding. |
| 1. Shared explanation architecture | Define trace schema; implement collapsed/expanded disclosure; accessible interaction; formula/unit rendering; warnings and references; trace/result consistency tests. | Reusable component works in a fixture and is mobile/theme/offline safe. |
| 2. Route Calculator | Implement/test Direct/WGS-84, Rhumb Line and Great Circle. | Each method passes source and independent test gates. |
| 3. Course to Steer | Implement both vector modes, conventions and infeasible-solution handling. | Forward/reverse vector tests and source-backed examples pass. |
| 4. Wheel-Over Point | Implement estimate and vessel-data modes with clear data provenance. | Estimate versus ship-specific labelling and manoeuvring tests pass. |
| 5. Distance Off | Implement each selected bearing method as an isolated mode. | Each method has adequate-input validation and independent worked-example tests. |
| 6. Draft Survey | Implement core initial/final survey; add advanced corrections only where verified and supported by vessel data. | Worked examples, correction audit and missing-data tests pass. |
| 7. Integration and release review | Integrate five homepage entries; test existing tools, themes, keyboard, mobile, offline and PWA; review security/source attribution; update docs. | Full regression and preview suites pass; review findings resolved; owner separately approves merge. |

## 7. Testing strategy

- Use test-first RED → GREEN development for each numerical method and important edge case.
- Keep each calculation method in a focused, independently testable pure function/module.
- Use reference-derived worked examples plus independent geometric/vector checks.
- Test zero, negative/invalid, boundary, wraparound, high-latitude, antimeridian, degenerate and missing-data cases as relevant.
- Assert numerical outputs and calculation-trace consistency.
- Check units and rounding separately from internal precision.
- Add browser tests for mode switching, validation, disclosure expansion/collapse, keyboard accessibility, mobile layout and theme inheritance.
- Run the complete existing Node and browser regression suites after each integrated phase.
- Verify offline use and ensure no runtime network requests/dependencies are added.
- Preserve all seven existing calculators and their baseline results.

## 8. UX, accessibility and offline requirements

- Follow DESIGN.md and existing Light / Bridge Dark / system theme behaviour.
- Use mobile-first forms and result-first presentation.
- Keep Detailed Calculation collapsed initially.
- Use semantic disclosure behaviour, accessible names, keyboard support and visible focus.
- Avoid excessive vertical space in the collapsed state.
- Keep formula text legible on narrow screens; allow safe horizontal scrolling only for long equations if necessary.
- No remote formula rendering, fonts, data APIs or runtime dependencies.
- Update service-worker app-shell asset allowlisting/cache version only if new files are introduced and required by the existing cache strategy.

## 9. Documentation and delivery

- Update PLAN.md only after this proposal is approved and becomes the active implementation plan.
- Update PROGRESS.md with phase evidence, source verification status, test counts, PR and preview links.
- Update README.md with the five calculator entries and grouped modes after implementation.
- Add source attributions and edition/page references in the relevant Detailed Calculation panel and/or compact in-app references section.
- Preserve THIRD_PARTY_NOTICES.md if new external material/assets are included.
- Implement through one feature PR with phased commits and isolated Cloudflare preview.
- Do not merge or deploy to production without the owner's explicit instruction.

## 10. Explicit owner gates

- Approval of this plan before implementation.
- Approval if a calculation mode lacks two suitable authoritative sources.
- Approval before changing selected methods, adding external data services, or using non-vessel-specific assumptions for operational outputs.
- Approval before merge and separately before production deployment.

**Approval state:** Owner-approved for phased implementation. No source code, calculator UI, formulas, homepage entries, production configuration or deployed application has been changed by this documentation update.
