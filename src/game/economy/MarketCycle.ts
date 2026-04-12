import type { MarketState } from "@game/state/GameStore";
import { clamp } from "@utils/math";

export interface MarketCycleConfig {
  /** Avg turns per phase before transition probability kicks in */
  avgPhaseDuration: number;
  /** Min turns before a phase can transition */
  minPhaseDuration: number;
  /** Multiplier ranges per phase [min, max] */
  multiplierRange: Record<MarketState["cyclePhase"], [number, number]>;
  /** Drift speed toward target multiplier per turn */
  driftSpeed: number;
}

export const DEFAULT_MARKET_CONFIG: MarketCycleConfig = {
  avgPhaseDuration: 8,
  minPhaseDuration: 4,
  multiplierRange: {
    boom: [1.15, 1.40],
    peak: [1.05, 1.20],
    bust: [0.65, 0.85],
    recovery: [0.90, 1.10],
  },
  driftSpeed: 0.04,
};

const PHASE_ORDER: MarketState["cyclePhase"][] = [
  "recovery",
  "boom",
  "peak",
  "bust",
];

function nextPhase(current: MarketState["cyclePhase"]): MarketState["cyclePhase"] {
  const idx = PHASE_ORDER.indexOf(current);
  return PHASE_ORDER[(idx + 1) % PHASE_ORDER.length]!;
}

/**
 * Advance the market by one turn. Pure function — no side effects.
 *
 * @param market  Current market state
 * @param rand    A 0-1 random float for this turn
 * @param config  Tuning knobs (optional, uses defaults)
 * @returns       New market state
 */
export function tickMarket(
  market: MarketState,
  rand: number,
  config: MarketCycleConfig = DEFAULT_MARKET_CONFIG,
): MarketState {
  const turnsInPhase = market.turnsInCurrentPhase + 1;

  // Decide whether to transition phase
  let phase = market.cyclePhase;
  if (turnsInPhase >= config.minPhaseDuration) {
    const transitionProb =
      (turnsInPhase - config.minPhaseDuration) /
      (config.avgPhaseDuration - config.minPhaseDuration + 1);
    if (rand < transitionProb) {
      phase = nextPhase(market.cyclePhase);
      return {
        cyclePhase: phase,
        cycleMultiplier: market.cycleMultiplier,
        supplyDemandRatio: market.supplyDemandRatio,
        turnsInCurrentPhase: 0,
      };
    }
  }

  // Drift multiplier toward the center of the current phase range
  const [min, max] = config.multiplierRange[phase];
  const target = (min + max) / 2;
  const drift = (target - market.cycleMultiplier) * config.driftSpeed;
  // Add a small random wobble
  const wobble = (rand - 0.5) * 0.03;
  const newMultiplier = clamp(market.cycleMultiplier + drift + wobble, 0.5, 1.6);

  // Supply/demand drifts based on phase
  const sdTarget = phase === "boom" ? 1.3 : phase === "bust" ? 0.7 : 1.0;
  const newSD = clamp(
    market.supplyDemandRatio + (sdTarget - market.supplyDemandRatio) * 0.1,
    0.5,
    1.5,
  );

  return {
    cyclePhase: phase,
    cycleMultiplier: parseFloat(newMultiplier.toFixed(3)),
    supplyDemandRatio: parseFloat(newSD.toFixed(3)),
    turnsInCurrentPhase: turnsInPhase,
  };
}
