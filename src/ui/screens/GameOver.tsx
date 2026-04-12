import { useGameStore } from "@game/state/GameStore";
import { calculateScore, type ScoreBreakdown } from "@game/economy/Scoring";
import { useMemo } from "react";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(amount);
}

const GRADE_COLORS: Record<string, string> = {
  S: "text-yellow-300",
  A: "text-game-success",
  B: "text-game-accent",
  C: "text-gray-300",
  D: "text-orange-400",
  F: "text-game-danger",
};

export function GameOver() {
  const phase = useGameStore((s) => s.phase);
  const player = useGameStore((s) => s.player);
  const properties = useGameStore((s) => s.properties);
  const resetGame = useGameStore((s) => s.resetGame);

  const score: ScoreBreakdown | null = useMemo(() => {
    if (!player) return null;
    return calculateScore(player, properties);
  }, [player, properties]);

  if (phase !== "game_over" || !player || !score) return null;

  const owned = Object.values(properties).filter((p) => p.ownerId === player.id);
  const portfolioValue = owned.reduce((sum, p) => sum + p.currentMarketValue, 0);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-game-bg/95 pointer-events-auto">
      <div className="max-w-lg w-full px-8">
        <h1 className="font-game text-xl text-game-accent text-center mb-2">
          FIN DEL JUEGO
        </h1>
        <p className="text-center text-gray-400 mb-8">
          {player.name} — {player.role.toUpperCase()}
        </p>

        {/* Grade */}
        <div className="text-center mb-8">
          <span className={`font-game text-6xl ${GRADE_COLORS[score.grade] ?? "text-white"}`}>
            {score.grade}
          </span>
          <p className="font-game text-lg text-white mt-2">
            {score.total} / 100
          </p>
        </div>

        {/* Score breakdown */}
        <div className="space-y-3 mb-8">
          <ScoreBar label="Riqueza" value={score.wealth} />
          <ScoreBar label="Reputacion" value={score.reputation} />
          <ScoreBar label="Impacto Urbano" value={score.cityImpact} />
          <ScoreBar label="Resiliencia" value={score.resilience} />
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-2 gap-3 mb-8 text-sm">
          <div className="bg-game-panel border border-game-border rounded p-3">
            <span className="text-gray-500">Cash final</span>
            <p className="font-game text-game-gold">{formatCurrency(player.cash)}</p>
          </div>
          <div className="bg-game-panel border border-game-border rounded p-3">
            <span className="text-gray-500">Portafolio</span>
            <p className="font-game text-game-gold">{formatCurrency(portfolioValue)}</p>
          </div>
          <div className="bg-game-panel border border-game-border rounded p-3">
            <span className="text-gray-500">Propiedades</span>
            <p className="font-game text-white">{owned.length}</p>
          </div>
          <div className="bg-game-panel border border-game-border rounded p-3">
            <span className="text-gray-500">Ingresos totales</span>
            <p className="font-game text-game-success">{formatCurrency(player.totalIncome)}</p>
          </div>
        </div>

        <button
          onClick={resetGame}
          className="w-full py-3 bg-game-accent text-game-bg font-game
                     text-sm rounded hover:bg-game-gold transition-colors"
        >
          JUGAR DE NUEVO
        </button>
      </div>
    </div>
  );
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const color =
    value >= 70 ? "bg-game-success" : value >= 40 ? "bg-game-gold" : "bg-game-danger";

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-400">{label}</span>
        <span className="text-white font-game">{value}</span>
      </div>
      <div className="h-2 bg-game-bg rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-500`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
