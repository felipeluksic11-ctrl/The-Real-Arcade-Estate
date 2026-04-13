import { useGameStore } from "@game/state/GameStore";
import { eventBus } from "@game/events/EventSystem";
import { tickMarket } from "./MarketCycle";
import { revalueAllProperties } from "./PropertyValuation";
import { rollEvent, applyEventEffect } from "./GameEvents";
import { advanceConstruction } from "./Construction";
import { processLoanPayments } from "./Debt";
import { calculateTurnReputationDelta, getConstructionCompleteRepBonus } from "./Reputation";
import { executeAITurn } from "./AIPlayer";
import { seededRandom } from "@utils/math";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Resolves everything that happens when the player ends their turn.
 * Now async with pacing — each step emits a TURN_STEP event so the UI
 * can show progress, and delays between steps create rhythm.
 */
export async function resolveTurn(): Promise<void> {
  const store = useGameStore.getState();
  if (store.isResolving) return; // Prevent double-click

  useGameStore.getState().setResolving(true);
  const turn = store.currentTurn;
  const rand = seededRandom(turn * 7919 + store.seed);

  // Track summary data
  const constructionCompleted: string[] = [];
  let rentalIncome = 0;
  let portfolioBefore = 0;
  let portfolioAfter = 0;

  // Calculate portfolio value before
  if (store.player) {
    for (const prop of Object.values(store.properties)) {
      if (prop.ownerId === store.player.id) {
        portfolioBefore += prop.currentMarketValue;
      }
    }
  }

  // --- Step 1: Construction ---
  eventBus.emit("TURN_STEP", { step: "construction", label: "Avanzando construccion..." });
  await delay(400);

  const beforeConstruction = useGameStore.getState().properties;
  const afterConstruction = advanceConstruction(beforeConstruction, store.player?.id ?? "");

  // Detect completions
  for (const [id, prop] of Object.entries(afterConstruction)) {
    const before = beforeConstruction[id];
    if (before?.status === "under_construction" && prop.status === "completed") {
      constructionCompleted.push(prop.name);
    }
  }
  useGameStore.getState().setProperties(afterConstruction);

  // --- Step 2: Market ---
  eventBus.emit("TURN_STEP", { step: "market", label: "Ajustando mercado..." });
  await delay(500);

  const currentMarket = useGameStore.getState().market;
  const newMarket = tickMarket(currentMarket, rand());
  useGameStore.getState().updateMarket(newMarket);

  if (newMarket.cyclePhase !== currentMarket.cyclePhase) {
    eventBus.emit("MARKET_EVENT", {
      eventId: `cycle-${turn}`,
      title: `Mercado: ${phaseLabel(newMarket.cyclePhase)}`,
      description: phaseDescription(newMarket.cyclePhase),
    });
  }

  // Revalue all properties
  const revalued = revalueAllProperties(afterConstruction, newMarket, turn + 1, rand);
  useGameStore.getState().setProperties(revalued);

  // --- Step 3: Events ---
  const event = rollEvent(turn, rand());
  let eventTitle: string | null = null;

  if (event) {
    eventBus.emit("TURN_STEP", { step: "events", label: "Eventos..." });
    await delay(600);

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
    eventTitle = event.title;
  }

  // --- Step 3.5: AI Players ---
  const aiPlayers = useGameStore.getState().aiPlayers;
  if (aiPlayers.length > 0) {
    const currentProps = useGameStore.getState().properties;
    const currentMkt = useGameStore.getState().market;
    const aiResult = executeAITurn(currentProps, aiPlayers, currentMkt, rand);
    useGameStore.getState().setProperties(aiResult.properties);
    useGameStore.getState().setAIPlayers(aiResult.aiPlayers);
  }

  // --- Step 4: Income & Debt ---
  eventBus.emit("TURN_STEP", { step: "income", label: "Recaudando renta..." });
  await delay(400);

  const currentPlayer = useGameStore.getState().player;
  if (currentPlayer) {
    const currentProperties = useGameStore.getState().properties;
    for (const prop of Object.values(currentProperties)) {
      if (prop.ownerId === currentPlayer.id && prop.monthlyRentalIncome > 0) {
        rentalIncome += prop.monthlyRentalIncome;
      }
    }
    if (rentalIncome > 0) {
      useGameStore.getState().updateCash(rentalIncome);
    }

    // Process loan payments
    if (currentPlayer.loans.length > 0) {
      const { updatedLoans, totalPayment } = processLoanPayments(currentPlayer.loans);
      useGameStore.getState().updateLoans(updatedLoans);
      if (totalPayment > 0) {
        useGameStore.getState().updateCash(-totalPayment);
      }
    }

    // Reputation changes: construction completions
    for (const _name of constructionCompleted) {
      useGameStore.getState().updateReputation(getConstructionCompleteRepBonus());
    }

    // Reputation changes: ongoing turn-based delta
    const repDelta = calculateTurnReputationDelta(
      useGameStore.getState().player!,
      currentProperties,
      turn,
    );
    if (repDelta !== 0) {
      useGameStore.getState().updateReputation(repDelta);
    }

    // Calculate portfolio value after
    for (const prop of Object.values(currentProperties)) {
      if (prop.ownerId === currentPlayer.id) {
        portfolioAfter += prop.currentMarketValue;
      }
    }
  }

  // --- Emit summary ---
  eventBus.emit("TURN_SUMMARY", {
    rentalIncome,
    portfolioDelta: portfolioAfter - portfolioBefore,
    constructionCompleted,
    eventTitle,
  });

  // --- Advance turn ---
  eventBus.emit("TURN_END", { turn });
  useGameStore.getState().advanceTurn();
  useGameStore.getState().setResolving(false);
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
