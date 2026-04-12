<!--
Sync Impact Report
===================
- Version change: N/A → 1.0.0
- Modified principles: N/A (initial ratification)
- Added sections: All (Preamble, 6 Principles, Governance)
- Removed sections: None
- Templates requiring updates:
  - .specify/templates/spec-template.md ✅ updated
  - .specify/templates/plan-template.md ✅ updated
  - .specify/templates/tasks-template.md ✅ updated
- Follow-up TODOs: None
-->

# The Real Arcade Estate — Constitution

**Version**: 1.0.0
**Ratified**: 2026-04-12
**Last Amended**: 2026-04-12

---

## Preamble

The Real Arcade Estate is a real estate arcade game where players
choose between three roles — Developer, Broker, or Investor — and
operate within an "arcade twin" of real cities. The game MUST be
adaptable to any city or neighborhood scenario. The first scenario
is Playa del Carmen, Mexico, starting from the 5th Avenue corridor.
The game features two modes: Arcade (fictional balanced data) and
Simulation (real market data). The win condition is a balanced
scorecard combining wealth, reputation, city impact, and resilience.

This constitution establishes the non-negotiable principles that
govern all development decisions across the project lifecycle.

---

## Principles

### Principle 1: Separation of Concerns

All game logic MUST reside in `src/game/` with zero dependencies on
Phaser, React, or any rendering/UI framework.

- `src/game/` contains pure TypeScript: economy, scoring, entities,
  state machines, events, and simulation logic.
- `src/phaser/` imports from `src/game/` but NEVER the reverse.
- `src/ui/` (React) reads from the shared Zustand store and emits
  events — it MUST NOT import Phaser modules directly.
- Communication between layers occurs exclusively through the Zustand
  store and the typed EventBus.

**Rationale**: Framework-agnostic game logic is independently testable,
portable across rendering backends, and prevents cascading refactors
when UI or engine libraries change.

### Principle 2: Data-Driven Design

All game-balancing parameters MUST be externalized in JSON configuration
files or typed config objects — never hardcoded in logic functions.

- Property base values, zone multipliers, cycle lengths, scoring
  weights, turn counts, and event probabilities MUST live in
  `src/data/` or `src/config/`.
- Logic functions MUST accept configuration as parameters or read from
  a centralized config provider.
- Changing a balance parameter MUST NOT require modifying any file in
  `src/game/economy/`, `src/game/roles/`, or `src/game/simulation/`.

**Rationale**: Rapid iteration on game balance is critical for fun.
Designers and playtesters MUST be able to tweak numbers without
touching game logic source code.

### Principle 3: Incremental Playability

Every completed development phase MUST produce a playable game that
runs in the browser via `npm run dev`.

- No multi-week stretches without a runnable, testable build.
- Each feature (F01–F13) MUST be independently demoable after
  implementation.
- Partial implementations MUST degrade gracefully — missing features
  show placeholder UI or are simply absent, never crash the game.

**Rationale**: Continuous playability enables early feedback loops,
catches design flaws before they compound, and maintains team morale
by always having something tangible to show.

### Principle 4: TypeScript Strict Mode

The project MUST use `strict: true` in `tsconfig.json`. The `any`
type is prohibited across the entire codebase.

- All entities, events, store slices, and function signatures MUST
  be fully typed with explicit interfaces or type aliases.
- Generic types are preferred over type assertions.
- `unknown` with type guards MUST be used instead of `any` when the
  type is genuinely unknown (e.g., external API responses).

**Rationale**: A real estate game has complex financial calculations
where type errors can silently produce wrong numbers. Strict typing
catches these at compile time rather than during gameplay.

### Principle 5: Test the Math

All economy engine functions (pricing, scoring, supply/demand, market
cycles) MUST have unit tests with Vitest. Visual/rendering code does
NOT require tests.

- `src/game/economy/*.ts` MUST have corresponding test files in
  `tests/game/`.
- `src/game/state/GameStateMachine.ts` MUST have state transition
  tests.
- Scoring functions MUST have boundary tests (min score, max score,
  bankruptcy edge cases).
- Tests MUST use deterministic seeded random to ensure reproducibility.
- Rendering code (`src/phaser/`), React components (`src/ui/`), and
  asset loading are exempt from unit testing requirements.

**Rationale**: The economy engine determines whether the game is fun
or broken. A pricing bug that makes all properties worthless or a
scoring bug that always gives grade S destroys the gameplay experience.
Math must be verified; pixels need not be.

### Principle 6: Arcade Twin Architecture

The game MUST be designed so that any city can be added as a new
scenario without modifying core game logic.

- City-specific data (street names, landmarks, zone layouts, base
  property values, seasonal patterns) MUST be encapsulated in
  scenario configuration files.
- The `DataProvider` abstraction MUST work identically regardless of
  which city is loaded.
- Tilemap files, tileset assets, and scenario configs are the ONLY
  artifacts that change per city.
- Core systems (economy engine, scoring, roles, state machine) MUST
  be city-agnostic — they receive city parameters, never assume them.
- Playa del Carmen is the first scenario but MUST NOT have any
  special-case logic in core systems.

**Rationale**: The product vision is a platform of arcade city twins.
Hardcoding Playa del Carmen assumptions into the engine would create
an extraction nightmare when adding the second city and violate the
product's scalability promise.

---

## Governance

### Amendment Procedure

1. Any principle change MUST be proposed with a rationale explaining
   why the current principle is insufficient.
2. Changes that remove or redefine a principle require MAJOR version
   bump and explicit user approval.
3. Additions of new principles require MINOR version bump.
4. Clarifications or wording improvements require PATCH version bump.
5. All amendments MUST update the `Last Amended` date and the Sync
   Impact Report at the top of this file.

### Versioning Policy

This constitution follows semantic versioning:

- **MAJOR** (X.0.0): Backward-incompatible principle removals or
  redefinitions that change development constraints.
- **MINOR** (0.X.0): New principles added or existing principles
  materially expanded with new rules.
- **PATCH** (0.0.X): Clarifications, typo fixes, and non-semantic
  refinements that do not change development behavior.

### Compliance Review

- Every feature spec (`spec.md`) MUST include a Constitution
  Compliance section verifying alignment with all 6 principles.
- Every implementation plan (`plan.md`) MUST include a Constitution
  Check confirming no violations.
- Code reviews SHOULD flag violations of any principle as blocking
  issues.
- The constitution SHOULD be re-read at the start of each new
  development phase to ensure continued alignment.
