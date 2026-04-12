import { useGameStore } from "@game/state/GameStore";
import { eventBus } from "@game/events/EventSystem";
import { tickMarket } from "./MarketCycle";
import { revalueAllProperties } from "./PropertyValuation";
import { rollEvent, applyEventEffect } from "./GameEvents";
import { advanceConstruction } from "./Construction";
import { seededRandom } from "@utils/math";

/**
 * Resolves everything that happens when the player ends their turn.
 * Orchestrates: construction → market tick → revaluation → events → rental income → next turn.
 */
export function resolveTurn(): void {
  const state = useGameStore.getState();
  const turn = state.currentTurn;
  const rand = seededRandom(turn * 7919 + 31);

  // 1. Advance construction on owned properties
  const afterConstruction = advanceConstruction(state.properties, state.player?.id ?? "");
  useGameStore.getState().setProperties(afterConstruction);

  // 2. Tick the market cycle
  const newMarket = tickMarket(state.market, rand());
  useGameStore.getState().updateMarket(newMarket);

  if (newMarket.cyclePhase !== state.market.cyclePhase) {
    eventBus.emit("MARKET_EVENT", {
      eventId: `cycle-${turn}`,
      title: `Mercado: ${phaseLabel(newMarket.cyclePhase)}`,
      description: phaseDescription(newMarket.cyclePhase),
    });
  }

  // 3. Revalue all properties
  const revalued = revalueAllProperties(afterConstruction, newMarket, turn + 1, rand);
  useGameStore.getState().setProperties(revalued);

  // 4. Roll for random event
  const event = rollEvent(turn, rand());
  if (event) {
    const afterEvent = applyEventEffect(event, revalued, newMarket);
    useGameStore.getState().setProperties(afterEvent.properties);
    if (afterEvent.marketDelta) {
      useGameStore.getState().updateMarket(afterEvent.marketDelta);
    }
    eventBus.emit("MARKET_EVENT", {
      eventId: event.id,
      title: event.title,
      description: event.description,
    });
  }

  // 5. Collect rental income
  if (state.player) {
    const currentProperties = useGameStore.getState().properties;
    let rentalIncome = 0;
    for (const prop of Object.values(currentProperties)) {
      if (prop.ownerId === state.player.id && prop.monthlyRentalIncome > 0) {
        rentalIncome += prop.monthlyRentalIncome;
      }
    }
    if (rentalIncome > 0) {
      useGameStore.getState().updateCash(rentalIncome);
    }
  }

  // 6. Advance the turn counter
  eventBus.emit("TURN_END", { turn });
  useGameStore.getState().advanceTurn();
  eventBus.emit("TURN_START", { turn: turn + 1 });
}

function phaseLabel(phase: string): string {
  const labels: Record<string, string> = {
    boom: "Auge",
    peak: "Pico",
    bust: "Crisis",
    recovery: "Recuperacion",
  };
  return labels[phase] ?? phase;
}

function phaseDescription(phase: string): string {
  const descriptions: Record<string, string> = {
    boom: "El mercado entra en auge. Los precios suben y la demanda crece.",
    peak: "El mercado alcanza su pico. Los precios se estabilizan en maximos.",
    bust: "Crisis en el mercado. Los precios caen y los compradores desaparecen.",
    recovery: "El mercado comienza a recuperarse. Oportunidades para comprar barato.",
  };
  return descriptions[phase] ?? "";
}
