import type { PropertyEntity } from "@game/entities/PropertyEntity";
import type { MarketState } from "@game/state/GameStore";
import { BUILD_OPTIONS, startConstruction } from "./Construction";

export interface AIPlayerState {
  id: string;
  name: string;
  role: "developer" | "investor";
  cash: number;
  portfolio: string[];
}

const AI_CONFIGS = {
  developer: {
    name: "Sofia Torres",
    startingCash: 4_000_000,
    buyThreshold: 0.8, // buys if price < 80% of what they consider fair
    buildProbability: 0.7,
    preferredZones: ["hotel", "commercial", "mixed"] as string[],
  },
  investor: {
    name: "Carlos Mendez",
    startingCash: 1_800_000,
    buyThreshold: 0.9,
    buildProbability: 0.3,
    preferredZones: ["residential", "hotel", "tourist"] as string[],
  },
};

/**
 * Create the initial AI player states.
 */
export function createAIPlayers(): AIPlayerState[] {
  return [
    {
      id: "ai-developer",
      name: AI_CONFIGS.developer.name,
      role: "developer",
      cash: AI_CONFIGS.developer.startingCash,
      portfolio: [],
    },
    {
      id: "ai-investor",
      name: AI_CONFIGS.investor.name,
      role: "investor",
      cash: AI_CONFIGS.investor.startingCash,
      portfolio: [],
    },
  ];
}

/**
 * Evaluate a property's attractiveness for an AI player.
 * Returns a score 0-1 where higher is more desirable.
 */
function evaluateProperty(
  property: PropertyEntity,
  ai: AIPlayerState,
  market: MarketState,
): number {
  const config = AI_CONFIGS[ai.role];
  let score = 0;

  // Zone preference
  if (config.preferredZones.includes(property.zone)) score += 0.3;

  // Beach proximity bonus
  if (property.beachDistance < 5) score += 0.2;
  if (property.beachDistance < 3) score += 0.1;

  // Value ratio (cheaper = more attractive)
  const valueRatio = property.landCost / property.currentMarketValue;
  score += Math.min(0.3, valueRatio * 0.3);

  // Market timing: buy more aggressively during bust/recovery
  if (market.cyclePhase === "bust") score += 0.2;
  if (market.cyclePhase === "recovery") score += 0.1;

  // Penalty if too expensive relative to cash
  if (property.currentMarketValue > ai.cash * 0.6) score -= 0.3;

  return Math.max(0, Math.min(1, score));
}

/**
 * Execute one turn of AI actions. Returns updated properties and AI states.
 * Each AI gets 1-2 actions per turn (simplified).
 */
export function executeAITurn(
  properties: Record<string, PropertyEntity>,
  aiPlayers: AIPlayerState[],
  market: MarketState,
  rand: () => number,
): { properties: Record<string, PropertyEntity>; aiPlayers: AIPlayerState[] } {
  let updatedProperties = { ...properties };
  const updatedAI = aiPlayers.map((ai) => ({ ...ai }));

  for (const ai of updatedAI) {
    const config = AI_CONFIGS[ai.role];
    const actionsThisTurn = 1 + (rand() < 0.3 ? 1 : 0); // 1-2 actions

    for (let a = 0; a < actionsThisTurn; a++) {
      // Decision: buy, build, or skip

      // Try to build on owned vacant land first
      if (rand() < config.buildProbability) {
        const ownedVacant = Object.values(updatedProperties).filter(
          (p) => p.ownerId === ai.id && p.status === "sold" && p.type === "land",
        );
        if (ownedVacant.length > 0) {
          const toBuild = ownedVacant[Math.floor(rand() * ownedVacant.length)]!;
          // Pick a build option the AI can afford
          const affordable = BUILD_OPTIONS.filter(
            (o) => o.costPerUnit * o.units <= ai.cash,
          );
          if (affordable.length > 0) {
            const option = affordable[Math.floor(rand() * affordable.length)]!;
            const { property: built, totalCost } = startConstruction(toBuild, option);
            updatedProperties = {
              ...updatedProperties,
              [toBuild.id]: built,
            };
            ai.cash -= totalCost;
            continue;
          }
        }
      }

      // Try to buy a property
      const available = Object.values(updatedProperties).filter(
        (p) =>
          p.ownerId === null &&
          p.forSale &&
          p.currentMarketValue <= ai.cash &&
          p.status === "vacant",
      );

      if (available.length === 0) continue;

      // Score and sort
      const scored = available
        .map((p) => ({ property: p, score: evaluateProperty(p, ai, market) }))
        .filter((s) => s.score > config.buyThreshold * 0.5)
        .sort((a, b) => b.score - a.score);

      if (scored.length > 0 && rand() < 0.6) {
        // Pick from top 3 with some randomness
        const idx = Math.min(Math.floor(rand() * 3), scored.length - 1);
        const target = scored[idx]!.property;

        updatedProperties = {
          ...updatedProperties,
          [target.id]: {
            ...target,
            ownerId: ai.id,
            status: "sold" as const,
          },
        };
        ai.cash -= target.currentMarketValue;
        ai.portfolio.push(target.id);
      }
    }

    // Collect rental income
    let rental = 0;
    for (const prop of Object.values(updatedProperties)) {
      if (prop.ownerId === ai.id && prop.monthlyRentalIncome > 0) {
        rental += prop.monthlyRentalIncome;
      }
    }
    ai.cash += rental;
  }

  return { properties: updatedProperties, aiPlayers: updatedAI };
}
