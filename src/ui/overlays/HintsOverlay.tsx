import { useState, useEffect, useRef } from "react";
import { useGameStore } from "@game/state/GameStore";

interface Hint {
  id: string;
  condition: (state: ReturnType<typeof useGameStore.getState>) => boolean;
  message: string;
}

const HINTS: Hint[] = [
  {
    id: "buy_bust",
    condition: (s) =>
      s.market.cyclePhase === "bust" &&
      (s.player?.portfolio.length ?? 0) < 3,
    message: "El mercado esta en crisis — las propiedades estan baratas. Buen momento para comprar.",
  },
  {
    id: "beach_value",
    condition: (s) => {
      const selected = s.selectedPropertyId ? s.properties[s.selectedPropertyId] : null;
      return selected != null && selected.beachDistance > 5 && selected.ownerId === null;
    },
    message: "Las propiedades cerca de la playa aprecian hasta 5% mas por cuadra de cercanía.",
  },
  {
    id: "diversify",
    condition: (s) => {
      if (!s.player || s.player.portfolio.length < 3) return false;
      const zones = new Set(
        s.player.portfolio.map((id) => s.properties[id]?.zone).filter(Boolean),
      );
      return zones.size <= 1;
    },
    message: "Todas tus propiedades estan en la misma zona. Diversifica para mejorar tu score de Resiliencia.",
  },
  {
    id: "build_hint",
    condition: (s) => {
      if (!s.player) return false;
      const owned = Object.values(s.properties).filter(
        (p) => p.ownerId === s.player!.id && p.status === "sold" && p.type === "land",
      );
      return owned.length >= 2;
    },
    message: "Tienes terrenos sin construir. Construir aumenta el valor y genera renta mensual.",
  },
  {
    id: "mortgage_hint",
    condition: (s) =>
      (s.player?.cash ?? 0) < 500_000 &&
      (s.player?.loans.length ?? 0) === 0 &&
      s.currentTurn > 5,
    message: "Poco efectivo? Usa una hipoteca (25% enganche) para seguir comprando.",
  },
  {
    id: "peak_sell",
    condition: (s) =>
      s.market.cyclePhase === "peak" &&
      (s.player?.portfolio.length ?? 0) >= 4,
    message: "El mercado esta en su pico. Considera vender propiedades con alta apreciacion.",
  },
  {
    id: "reputation_low",
    condition: (s) => (s.player?.reputation ?? 50) < 35,
    message: "Tu reputacion es baja — los vendedores te cobran 10% extra. Completa construcciones para mejorarla.",
  },
  {
    id: "debt_warning",
    condition: (s) => {
      if (!s.player || s.player.loans.length === 0) return false;
      const monthlyDebt = s.player.loans.reduce((sum, l) => sum + l.monthlyPayment, 0);
      const monthlyIncome = Object.values(s.properties)
        .filter((p) => p.ownerId === s.player!.id)
        .reduce((sum, p) => sum + p.monthlyRentalIncome, 0);
      return monthlyDebt > monthlyIncome * 1.5;
    },
    message: "Tu deuda mensual es mayor que tus ingresos por renta. Cuidado con la liquidez.",
  },
];

const SHOWN_HINTS_KEY = "trae_shown_hints";

export function HintsOverlay() {
  const phase = useGameStore((s) => s.phase);
  const currentTurn = useGameStore((s) => s.currentTurn);
  const [currentHint, setCurrentHint] = useState<string | null>(null);
  const lastHintTurn = useRef(0);
  const shownRef = useRef<Set<string>>(new Set());

  // Load shown hints from storage
  useEffect(() => {
    try {
      const data = localStorage.getItem(SHOWN_HINTS_KEY);
      if (data) shownRef.current = new Set(JSON.parse(data));
    } catch {/* ignore */}
  }, []);

  // Check hints every turn change
  useEffect(() => {
    if (phase !== "gameplay") return;
    if (currentTurn - lastHintTurn.current < 3) return; // Max 1 hint per 3 turns

    const state = useGameStore.getState();
    for (const hint of HINTS) {
      if (shownRef.current.has(hint.id)) continue;
      try {
        if (hint.condition(state)) {
          setCurrentHint(hint.message);
          shownRef.current.add(hint.id);
          lastHintTurn.current = currentTurn;
          localStorage.setItem(SHOWN_HINTS_KEY, JSON.stringify([...shownRef.current]));

          // Auto-dismiss after 6 seconds
          setTimeout(() => setCurrentHint(null), 6000);
          break;
        }
      } catch {/* ignore */}
    }
  }, [phase, currentTurn]);

  if (!currentHint) return null;

  return (
    <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-40 pointer-events-auto animate-slide-up">
      <div className="bg-game-panel/95 border border-game-gold/30 rounded-lg px-4 py-3 max-w-md
                      backdrop-blur-sm shadow-lg flex items-start gap-3">
        <span className="text-game-gold text-lg">💡</span>
        <div>
          <p className="text-sm text-gray-300 leading-relaxed">{currentHint}</p>
        </div>
        <button
          type="button"
          onClick={() => setCurrentHint(null)}
          className="text-gray-500 hover:text-white text-sm ml-2 shrink-0"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
