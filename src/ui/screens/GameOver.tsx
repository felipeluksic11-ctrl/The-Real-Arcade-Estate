import { useGameStore } from "@game/state/GameStore";
import { ROLES } from "@config/roles";
import { STARTING_CASH } from "@config/constants";
import { calculateScore, type ScoreBreakdown } from "@game/economy/Scoring";
import { useMemo, useState } from "react";
import {
  checkAchievements,
  ACHIEVEMENTS,
  loadUnlockedAchievements,
  recordCompletedRole,
  updateUnlockState,
} from "@game/progression/Achievements";
import { recordDailyResult, getDailyChallenge } from "@game/progression/DailyChallenge";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatPercent(value: number): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}

const GRADE_COLORS: Record<string, string> = {
  S: "text-yellow-300",
  A: "text-game-success",
  B: "text-game-accent",
  C: "text-gray-300",
  D: "text-orange-400",
  F: "text-game-danger",
};

const SCORE_LABELS: Record<string, { label: string; color: string }> = {
  wealth:     { label: "Riqueza",        color: "bg-game-gold" },
  reputation: { label: "Reputacion",     color: "bg-game-accent" },
  cityImpact: { label: "Impacto Urbano", color: "bg-game-success" },
  resilience: { label: "Resiliencia",    color: "bg-tropical-coral" },
};

export function GameOver() {
  const phase = useGameStore((s) => s.phase);
  const player = useGameStore((s) => s.player);
  const properties = useGameStore((s) => s.properties);
  const currentTurn = useGameStore((s) => s.currentTurn);
  const resetGame = useGameStore((s) => s.resetGame);

  const score: ScoreBreakdown | null = useMemo(() => {
    if (!player) return null;
    return calculateScore(player, properties);
  }, [player, properties]);

  const report = useMemo(() => {
    if (!player || !score) return null;

    const owned = Object.values(properties).filter((p) => p.ownerId === player.id);
    const portfolioValue = owned.reduce((sum, p) => sum + p.currentMarketValue, 0);
    const startingCash = STARTING_CASH[player.role] ?? 2_000_000;
    const netWorth = player.cash + portfolioValue;
    const totalROI = ((netWorth - startingCash) / startingCash) * 100;
    const years = currentTurn / 12;
    const annualizedROI = years > 0 ? (Math.pow(netWorth / startingCash, 1 / years) - 1) * 100 : 0;
    const monthlyIncome = owned.reduce((sum, p) => sum + p.monthlyRentalIncome, 0);

    // Best/worst property by appreciation
    let bestProp: { name: string; appreciation: number } | null = null;
    let worstProp: { name: string; appreciation: number } | null = null;
    for (const p of owned) {
      const appreciation = p.landCost > 0 ? ((p.currentMarketValue - p.landCost) / p.landCost) * 100 : 0;
      if (!bestProp || appreciation > bestProp.appreciation) {
        bestProp = { name: p.name, appreciation };
      }
      if (!worstProp || appreciation < worstProp.appreciation) {
        worstProp = { name: p.name, appreciation };
      }
    }

    // If held cash baseline
    const ifHeldCash = startingCash; // No growth if just held cash

    return {
      netWorth,
      portfolioValue,
      totalROI,
      annualizedROI,
      monthlyIncome,
      startingCash,
      developed: owned.filter((p) => p.status === "completed" || p.status === "rented").length,
      totalProps: owned.length,
      bestProp,
      worstProp,
      vsHoldingCash: netWorth - ifHeldCash,
    };
  }, [player, properties, score, currentTurn]);

  // Check achievements on game over
  const newAchievements = useMemo(() => {
    if (!player || !score) return [];
    recordCompletedRole(player.role);
    updateUnlockState(player.role, score.grade);
    // Record daily challenge if applicable
    const daily = getDailyChallenge();
    if (!daily.alreadyPlayed) {
      recordDailyResult(score.total, score.grade, player.role);
    }
    return checkAchievements({
      player,
      properties,
      currentTurn,
      eventHistory: [],
      finalScore: score.total,
      finalGrade: score.grade,
    });
  }, [player, properties, score, currentTurn]);

  const totalUnlocked = useMemo(() => Object.keys(loadUnlockedAchievements()).length, [newAchievements]);

  if (phase !== "game_over" || !player || !score || !report) return null;

  const roleData = ROLES[player.role];

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-game-bg/95 pointer-events-auto overflow-y-auto">
      <div className="max-w-lg w-full px-8 py-8">
        {/* Header */}
        <h1 className="font-display text-xl text-game-accent text-center mb-1">
          FIN DEL JUEGO
        </h1>
        <p className="text-center text-gray-400 mb-6 text-sm">
          {player.name} —{" "}
          <span style={{ color: roleData?.visual.color }}>
            {roleData?.name.toUpperCase() ?? player.role.toUpperCase()}
          </span>
        </p>

        {/* Grade */}
        <div className="text-center mb-6">
          <span className={`font-game text-6xl ${GRADE_COLORS[score.grade] ?? "text-white"} animate-scale-bounce inline-block`}>
            {score.grade}
          </span>
          <p className="font-mono text-lg text-white mt-2">
            {score.total} / 100
          </p>
        </div>

        {/* Score breakdown */}
        <div className="space-y-3 mb-6">
          {(["wealth", "reputation", "cityImpact", "resilience"] as const).map((key) => {
            const info = SCORE_LABELS[key]!;
            const value = score[key];
            return (
              <div key={key}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-400">{info.label}</span>
                  <span className="font-mono text-white">{value}</span>
                </div>
                <div className="h-2 bg-game-bg rounded-full overflow-hidden">
                  <div
                    className={`h-full ${info.color} rounded-full transition-all duration-500`}
                    style={{ width: `${value}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Investment Report */}
        <div className="border border-game-border rounded-lg p-4 mb-6">
          <h3 className="font-display text-sm text-game-accent mb-3">
            REPORTE DE INVERSION
          </h3>

          <div className="grid grid-cols-2 gap-3 text-sm mb-4">
            <div>
              <span className="text-gray-500 text-xs">Patrimonio neto</span>
              <p className="font-mono text-game-gold">{formatCurrency(report.netWorth)}</p>
            </div>
            <div>
              <span className="text-gray-500 text-xs">ROI total</span>
              <p className={`font-mono ${report.totalROI >= 0 ? "text-game-success" : "text-game-danger"}`}>
                {formatPercent(report.totalROI)}
              </p>
            </div>
            <div>
              <span className="text-gray-500 text-xs">ROI anualizado</span>
              <p className={`font-mono ${report.annualizedROI >= 0 ? "text-game-success" : "text-game-danger"}`}>
                {formatPercent(report.annualizedROI)}
              </p>
            </div>
            <div>
              <span className="text-gray-500 text-xs">Renta mensual</span>
              <p className="font-mono text-game-success">{formatCurrency(report.monthlyIncome)}</p>
            </div>
          </div>

          {/* Best/Worst properties */}
          {report.bestProp && (
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-500">Mejor propiedad</span>
              <span className="text-game-success font-mono">
                {report.bestProp.name.slice(0, 18)} ({formatPercent(report.bestProp.appreciation)})
              </span>
            </div>
          )}
          {report.worstProp && report.totalProps > 1 && (
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-500">Peor propiedad</span>
              <span className="text-game-danger font-mono">
                {report.worstProp.name.slice(0, 18)} ({formatPercent(report.worstProp.appreciation)})
              </span>
            </div>
          )}

          {/* vs Holding Cash */}
          <div className="mt-3 pt-3 border-t border-game-border">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">vs. guardar el cash</span>
              <span className={`font-mono ${report.vsHoldingCash >= 0 ? "text-game-success" : "text-game-danger"}`}>
                {report.vsHoldingCash >= 0 ? "+" : ""}{formatCurrency(report.vsHoldingCash)}
              </span>
            </div>
          </div>
        </div>

        {/* New Achievements */}
        {newAchievements.length > 0 && (
          <div className="border border-game-gold/30 rounded-lg p-4 mb-6 animate-slide-up">
            <h3 className="font-display text-sm text-game-gold mb-3">
              LOGROS DESBLOQUEADOS
            </h3>
            <div className="space-y-2">
              {newAchievements.map((a) => {
                const def = ACHIEVEMENTS.find((d) => d.id === a.id);
                return (
                  <div key={a.id} className="flex items-center gap-3 bg-game-gold/5 rounded p-2">
                    <span className="text-game-gold text-lg">🏆</span>
                    <div>
                      <p className="text-sm text-game-gold font-display">{def?.title}</p>
                      <p className="text-xs text-gray-400">{def?.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {totalUnlocked} / {ACHIEVEMENTS.length} logros totales
            </p>
          </div>
        )}

        {/* Summary stats */}
        <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
          <div className="bg-game-panel border border-game-border rounded p-3">
            <span className="text-gray-500 text-xs">Cash final</span>
            <p className="font-mono text-game-gold">{formatCurrency(player.cash)}</p>
          </div>
          <div className="bg-game-panel border border-game-border rounded p-3">
            <span className="text-gray-500 text-xs">Portafolio</span>
            <p className="font-mono text-game-gold">{formatCurrency(report.portfolioValue)}</p>
          </div>
          <div className="bg-game-panel border border-game-border rounded p-3">
            <span className="text-gray-500 text-xs">Propiedades</span>
            <p className="font-mono text-white">{report.totalProps} ({report.developed} desarrolladas)</p>
          </div>
          <div className="bg-game-panel border border-game-border rounded p-3">
            <span className="text-gray-500 text-xs">Ingresos totales</span>
            <p className="font-mono text-game-success">{formatCurrency(player.totalIncome)}</p>
          </div>
        </div>

        {/* Share + Challenge */}
        <ShareButtons score={score} role={player.role} />

        {/* Actions */}
        <button
          type="button"
          onClick={resetGame}
          className="w-full py-3 bg-game-accent text-game-bg font-display
                     text-sm rounded hover:bg-game-gold transition-colors btn-press"
        >
          JUGAR DE NUEVO
        </button>
      </div>
    </div>
  );
}

function ShareButtons({ score, role }: { score: ScoreBreakdown; role: string }) {
  const seed = useGameStore((s) => s.seed);
  const [copied, setCopied] = useState(false);

  const challengeUrl = `${window.location.origin}${window.location.pathname}?seed=${seed}&role=${role}`;
  const shareText = `Obtuve grado ${score.grade} (${score.total}/100) como ${role.toUpperCase()} en The Real Arcade Estate - Playa del Carmen! Puedes superarme? #RealArcadeEstate`;

  const copyChallenge = async () => {
    try {
      await navigator.clipboard.writeText(challengeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const input = document.createElement("input");
      input.value = challengeUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(challengeUrl)}`;
    window.open(url, "_blank", "width=550,height=420");
  };

  const shareWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareText + "\n" + challengeUrl)}`;
    window.open(url, "_blank");
  };

  return (
    <div className="mb-4 space-y-2">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={shareTwitter}
          className="flex-1 py-2 bg-game-panel border border-game-border text-gray-300
                     text-xs rounded hover:border-game-accent hover:text-game-accent
                     transition-colors btn-press"
        >
          Compartir en X
        </button>
        <button
          type="button"
          onClick={shareWhatsApp}
          className="flex-1 py-2 bg-game-panel border border-game-border text-gray-300
                     text-xs rounded hover:border-game-success hover:text-game-success
                     transition-colors btn-press"
        >
          WhatsApp
        </button>
      </div>
      <button
        type="button"
        onClick={copyChallenge}
        className="w-full py-2 bg-game-gold/10 border border-game-gold/30 text-game-gold
                   font-display text-xs rounded hover:bg-game-gold/20 transition-colors btn-press"
      >
        {copied ? "LINK COPIADO!" : "RETAR A UN AMIGO (copiar link)"}
      </button>
    </div>
  );
}
