# Changelog

Notable changes to `@ianalloway/kelly-js`. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.3.0] - Unreleased

**Upgrading from 1.2.0?** Check imported lines and settled bet journals for
placeholder odds such as `0`. Supply the original American price or flag the
record for correction before calculating results. Both `-100` and `+100`
represent even money (decimal odds of `2`).

### Added

- `removeMarketVig(odds)` returns vig and fair probabilities for markets with
  two or more outcomes, in the same order as the input prices.
- `clvByBook(bets)` groups closing-line value by sportsbook and reports each
  book's average CLV, beat-close rate, verdict, and bet count.
- `drawdownPeriods(bets, startingBankroll?)` tracks the peak, trough, and
  recovery of each drawdown in settlement order. The exported
  `DrawdownPeriod` type uses `recoveredAfterBet: null` for an open drawdown.

### Fixed

- Calculations now throw `RangeError` when they process American odds that
  are non-finite or strictly between `-100` and `+100`. For example,
  `toDecimal(-50)` previously returned `3`, the decimal price for `+200`.
- `betPnL()` validates odds on wins, losses, and pushes. A loss or push with
  odds such as `0`, `NaN`, or `50` now raises `RangeError`, including when
  processed by `bankrollStats()` or `drawdownPeriods()`.
- `kellyPortfolio()` rounds fractions and allocates cents across bets to keep
  the combined stake within the exposure cap. Individual stakes can change.
  The cap must be finite and between 0 and 1 inclusive, multipliers must be
  finite and nonnegative, and dollar allocations must fit in safe integer cents.

### Performance

- `simultaneousKelly()` stops the exact solver's search earlier once further
  adjustments are below the precision of the reported allocations.

## [1.2.0] - 2026-09-29

**Upgrading from 1.0.0?** 1.1.0 was never published to npm, so also read the
[1.1.0](#110---2026-09-29) notes. Breaking: `convertOdds(american, true)`
(the old `vigRemoval` boolean) now throws a `TypeError`; pass `oppositeOdds`
or use `removeVig()`. Several functions also throw `RangeError` on invalid
input where they used to return `NaN`.

### Added

- `simultaneousKelly(bets, opts?)`: Kelly sizing for independent bets placed at
  the same time. Maximizes expected log growth over all 2^n outcome combinations
  (exact for `n ≤ 12`); larger slates use a documented independent-Kelly +
  proportional-scale approximation. Returns per-bet fractions that never sum
  above `1` (or `opts.maxTotal`), with optional fractional-Kelly `fraction`.
  Inputs use decimal odds and win probabilities.
- `mutuallyExclusiveKelly(outcomes, opts?)`: Kelly sizing for several outcomes
  of the same event (futures, race markets) via the Smoczynski/Tomkins
  optimal-set algorithm. Same decimal-odds inputs, `maxTotal` / `fraction` opts,
  and bankroll `dollars()` helper.
- Exported types: `SimultaneousBetInput`, `SimultaneousKellyOpts`,
  `SimultaneousKellyResult`, `MutuallyExclusiveOutcomeInput`,
  `MutuallyExclusiveKellyOpts`, `MutuallyExclusiveKellyResult`, and
  `SIMULTANEOUS_KELLY_EXACT_MAX`.

### Maintenance

- `publish.yml` now uses npm Trusted Publishing only (Node 24, latest npm,
  `--provenance`, no `NPM_TOKEN`). The duplicate tag-triggered publish job was
  removed from `ci.yml`.

## [1.1.0] - 2026-09-29

The `1.0.1` and `1.0.2` version bumps on `main` were never tagged or published
to npm. Everything they carried is included here. The last npm release is
`1.0.0` (published 2026-09-04).

### Added

- `minEdge(americanOdds, targetEv = 0)`: probability-point edge above
  break-even needed for a target EV per unit staked.
- `stakeForTargetProfit(americanOdds, targetProfit)`: stake needed to net a
  target profit on a win.
- `fromImpliedProb(probability)`: probability → American odds, the inverse of
  `impliedProb()`.
- `rollingClvSummary(bets, windowSize)` returning `RollingCLVWindow[]`: one
  `CLVSummary` per contiguous window, for tracking CLV over a season.
  `CLVSummary` is now an exported interface.
- `convertOdds(american, oppositeOdds)`: pass the other side of a two-way
  market to get a real `noVigProbability` for this side.

### Changed

- **`convertOdds()` no longer accepts the `vigRemoval` boolean.** It used to
  copy the vig-inclusive implied probability into `noVigProbability`, so the
  value it reported was wrong. Passing a boolean now throws a `TypeError`.
  Pass `oppositeOdds` or use `removeVig()` instead.
- Stricter input validation. Functions now throw `RangeError` where they
  previously returned `NaN` or nonsense:
  - `impliedProb`, `toDecimal`, `toAmerican`: non-finite or zero odds.
  - `kelly`, `kellyParlay`, `simulateGrowth`, `kellyGrowthRate`: non-finite
    probabilities or fractions.
  - `expectedValue`: probability outside [0, 1], or a non-positive stake.
  - `betPnL`: a non-positive stake, or an unknown `result`.
  - `parlayAnalysis`: an empty `legs` array.
  - `removeVig`: a non-positive combined probability.
  - `optimalFractionalKelly`: non-finite arguments, `variance <= 0`, and
    `maxDrawdown` / `riskOfDrawdown` outside (0, 1).

### Fixed

- A probability of exactly 0.5 now converts to fair odds of `+100` (even
  money) instead of `-100`. Affects the `fairOdds*` fields of
  `marketConsensus()` and `poissonModel()`.
- Removed an unused intermediate from `optimalFractionalKelly()` and
  documented the formula it actually applies.

### Maintenance

- Publish workflow (`publish.yml`) targets npm Trusted Publishing with
  provenance and runs on GitHub release (`published`) or manual dispatch.
  `NPM_TOKEN` is an optional fallback.
- README: version-lag note and docs for the new helpers. Dependency bumps
  (`actions/setup-node`, dev dependencies).

## [1.0.0] - 2026-09-04

First npm release of `@ianalloway/kelly-js`. The `v1.0.0` git tag (2026-02-25)
predates this publish. The npm tarball was built from a later `main` and
already included `arbitrage`, `parlayAnalysis`, `simulateGrowth`, `lineShop`,
`marketConsensus`, `poissonModel`, `kellyGrowthRate`, `dutching`,
`kellyParlay`, `hedgeBet`, `optimalFractionalKelly`, and
`KellyResult.fractionalKelly` / `fractionalDollars`, along with the
TypeScript 7 / vitest toolchain and the `files: ["dist"]` tarball.
