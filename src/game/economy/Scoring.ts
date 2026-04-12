import type { PlayerState } from "@game/state/GameStore";
import type { PropertyEntity } from "@game/entities/PropertyEntity";
import type { RoleType } from "@config/roles";
import { ROLES } from "@config/roles";
import { clamp } from "@utils/math";

export interface ScoreBreakdown {
  wealth: number;
  reputation: number;
  cityImpact: number;
  resilience: number;
  total: number;
  grade: string;
}

/**
 * Calculate final score for the player. Each dimension is 0-100.
 * The total is a weighted average based on the player's role.
 */
export function calculateScore(
  player: PlayerState,
  properties: Record<string, PropertyEntity>,
): ScoreBreakdown {
  const owned = Object.values(properties).filter((p) => p.ownerId === player.id);
  const portfolioValue = owned.reduce((sum, p) => sum + p.currentMarketValue, 0);
  const totalRental = owned.reduce((sum, p) => sum + p.monthlyRentalIncome, 0);

  // Wealth: based on net worth (cash + portfolio value)
  const netWorth = player.cash + portfolioValue;
  const startingCash =
    player.role === "developer" ? 5_000_000 : player.role === "investor" ? 2_000_000 : 500_000;
  const wealthRatio = netWorth / startingCash;
  const wealth = clamp(Math.round(wealthRatio * 40), 0, 100);

  // Reputation: based on reputation stat + transaction count
  const reputation = clamp(player.reputation, 0, 100);

  // City Impact: based on number of developed properties + total floors
  const developed = owned.filter((p) => p.status === "completed" || p.status === "rented");
  const totalFloors = developed.reduce((sum, p) => sum + p.floors, 0);
  const cityImpact = clamp(
    Math.round(developed.length * 10 + totalFloors * 3),
    0,
    100,
  );

  // Resilience: based on income diversification + cash reserves
  const cashReserveScore = clamp(Math.round((player.cash / startingCash) * 30), 0, 40);
  const incomeScore = clamp(Math.round(totalRental / 5000), 0, 30);
  const diversification = new Set(owned.map((p) => p.zone)).size;
  const diversityScore = clamp(diversification * 8, 0, 30);
  const resilience = clamp(cashReserveScore + incomeScore + diversityScore, 0, 100);

  // Weighted total
  const weights = ROLES[player.role as RoleType]?.scoreWeights ?? {
    wealth: 0.25,
    reputation: 0.25,
    cityImpact: 0.25,
    resilience: 0.25,
  };

  const total = Math.round(
    wealth * weights.wealth +
      reputation * weights.reputation +
      cityImpact * weights.cityImpact +
      resilience * weights.resilience,
  );

  return {
    wealth,
    reputation,
    cityImpact,
    resilience,
    total,
    grade: getGrade(total),
  };
}

function getGrade(score: number): string {
  if (score >= 90) return "S";
  if (score >= 75) return "A";
  if (score >= 60) return "B";
  if (score >= 45) return "C";
  if (score >= 30) return "D";
  return "F";
}
