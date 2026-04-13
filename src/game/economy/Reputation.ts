import type { PlayerState, MarketState } from "@game/state/GameStore";
import type { PropertyEntity } from "@game/entities/PropertyEntity";

/**
 * Reputation effects on gameplay:
 * - Below 30: NPC sellers charge 10% premium
 * - 30-70: Normal pricing
 * - Above 70: NPCs offer 5% discount
 * - Above 90: Unlock "prestige" building skins
 */

export function getReputationPriceModifier(reputation: number): number {
  if (reputation < 30) return 1.10; // 10% premium (bad rep)
  if (reputation > 70) return 0.95; // 5% discount (good rep)
  return 1.0;
}

export function isPrestigeUnlocked(reputation: number): boolean {
  return reputation >= 90;
}

/**
 * Calculate reputation changes that happen during turn resolution.
 * Returns the total delta to apply to the player's reputation.
 */
export function calculateTurnReputationDelta(
  player: PlayerState,
  properties: Record<string, PropertyEntity>,
  currentTurn: number,
): number {
  let delta = 0;
  const owned = Object.values(properties).filter((p) => p.ownerId === player.id);

  // +2 for each property held for 10+ turns (long-term holder bonus)
  for (const prop of owned) {
    const purchaseTurn = prop.transactions.find(
      (t) => t.buyerId === player.id && t.type === "land_purchase",
    )?.turn;
    if (purchaseTurn != null && currentTurn - purchaseTurn >= 10) {
      delta += 0.5; // Accumulates: ~+2 per 10 turns held per property
    }
  }

  // -2 for stalled construction (under_construction for too long)
  for (const prop of owned) {
    if (
      prop.status === "under_construction" &&
      prop.constructionTimeRemaining > 0 &&
      prop.constructionProgress < 20
    ) {
      delta -= 0.5;
    }
  }

  // -2 if heavily leveraged (total debt > 60% of portfolio value)
  const portfolioValue = owned.reduce((sum, p) => sum + p.currentMarketValue, 0);
  const totalDebtPayments = player.loans.reduce(
    (sum, l) => sum + l.monthlyPayment * l.turnsRemaining,
    0,
  );
  if (portfolioValue > 0 && totalDebtPayments / portfolioValue > 0.6) {
    delta -= 0.5;
  }

  return Math.round(delta * 10) / 10;
}

/**
 * Reputation change when completing a construction.
 */
export function getConstructionCompleteRepBonus(): number {
  return 5;
}

/**
 * Reputation change when selling a property.
 * Selling at a fair price (within 20% of market value) gives +3.
 * Selling during bust at high markup gives -5.
 */
export function getSellRepDelta(
  salePrice: number,
  marketValue: number,
  marketPhase: MarketState["cyclePhase"],
): number {
  const ratio = salePrice / marketValue;
  if (ratio <= 1.2) return 3; // Fair price sale
  if (marketPhase === "bust" && ratio > 1.3) return -5; // Gouging during crisis
  return 0;
}

/**
 * Reputation change when buying a property.
 * Buying during bust shows confidence: +2
 */
export function getBuyRepDelta(
  marketPhase: MarketState["cyclePhase"],
): number {
  if (marketPhase === "bust") return 2; // Confidence during crisis
  return 0;
}
