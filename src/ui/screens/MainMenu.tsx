import { useGameStore } from "@game/state/GameStore";
import { ROLES, type RoleType } from "@config/roles";
import { STARTING_CASH, MAX_ACTIONS_PER_TURN } from "@config/constants";
import { createDataProvider } from "@data/DataProvider";
import { eventBus } from "@game/events/EventSystem";
import { createAIPlayers } from "@game/economy/AIPlayer";
import { getDailyChallenge, getDailyStreak } from "@game/progression/DailyChallenge";
import { getUnlockState } from "@game/progression/Achievements";

function formatCash(amount: number): string {
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(0)}M`;
  return `$${(amount / 1_000).toFixed(0)}K`;
}

function DifficultyStars({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span className="text-xs tracking-wider">
      {Array.from({ length: 3 }, (_, i) => (
        <span key={i} className={i < level ? "text-game-gold" : "text-gray-600"}>
          ★
        </span>
      ))}
    </span>
  );
}

export function MainMenu() {
  const phase = useGameStore((s) => s.phase);
  const startGame = useGameStore((s) => s.startGame);
  const setProperties = useGameStore((s) => s.setProperties);

  if (phase !== "main_menu") return null;

  // Parse seed from URL for challenge mode
  const urlParams = new URLSearchParams(window.location.search);
  const challengeSeed = urlParams.get("seed") ? parseInt(urlParams.get("seed")!, 10) : undefined;
  const challengeRole = urlParams.get("role") as RoleType | null;

  const handleStart = (role: RoleType) => {
    const mode = "arcade";
    const provider = createDataProvider(mode);
    const properties = provider.getProperties();
    setProperties(properties);
    startGame(role, mode, "Jugador 1", challengeSeed);
    useGameStore.getState().setAIPlayers(createAIPlayers());
    eventBus.emit("GAME_START", { role, mode });
    eventBus.emit("PHASE_CHANGED", { phase: "gameplay" });
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-game-bg/95 pointer-events-auto">
      <div className="max-w-3xl w-full px-8">
        {/* Title */}
        <h1 className="font-display text-3xl text-game-accent text-center mb-1 tracking-wide">
          THE REAL ARCADE
        </h1>
        <h2 className="font-display text-xl text-game-gold text-center mb-2">
          ESTATE
        </h2>
        <p className="text-center text-gray-500 text-xs font-mono mb-10">
          PLAYA DEL CARMEN
        </p>

        {challengeSeed != null && (
          <div className="bg-game-gold/10 border border-game-gold/30 rounded-lg p-3 mb-6 text-center animate-slide-up">
            <p className="font-display text-xs text-game-gold mb-1">DESAFIO</p>
            <p className="text-xs text-gray-300">
              Alguien te reto a superar su score.
              {challengeRole && <> Juega como <span className="text-game-accent">{challengeRole.toUpperCase()}</span> para comparar.</>}
            </p>
          </div>
        )}

        {/* Daily Challenge Banner */}
        <DailyChallengeCard onStart={(seed) => {
          handleStart("investor");
          // Override seed for daily challenge
          useGameStore.getState().seed !== seed && useGameStore.setState({ seed });
        }} />

        <p className="text-center text-gray-400 mb-6 text-sm">
          Elige tu rol para comenzar
        </p>

        {/* Role cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(Object.values(ROLES)).map((role) => {
            const unlockState = getUnlockState();
            const isLocked = !unlockState.rolesUnlocked.includes(role.id);
            const bestGrade = unlockState.highestGrades[role.id];
            const cash = STARTING_CASH[role.id] ?? 2_000_000;
            const actions = MAX_ACTIONS_PER_TURN[role.id] ?? 3;
            return (
              <button
                key={role.id}
                onClick={() => !isLocked && handleStart(role.id)}
                disabled={isLocked}
                className={`bg-game-panel border border-game-border rounded-lg p-5
                           transition-all duration-200 text-left group btn-press
                           ${isLocked ? "opacity-50 cursor-not-allowed" : "hover:bg-game-panel-hover"}`}
                style={{
                  borderColor: undefined,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = role.visual.color;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "";
                }}
              >
                {/* Role name + difficulty */}
                <div className="flex items-center justify-between mb-1">
                  <h3
                    className="font-display text-base transition-colors"
                    style={{ color: role.visual.color }}
                  >
                    {role.name}
                  </h3>
                  <DifficultyStars level={role.visual.difficulty} />
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                  <span>{isLocked ? "🔒 Bloqueado" : role.visual.difficultyLabel}</span>
                  {bestGrade && (
                    <span className="font-game text-xs text-game-gold">
                      Mejor: {bestGrade}
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-sm text-gray-400 leading-relaxed mb-4">
                  {role.description}
                </p>

                {/* Stats row */}
                <div className="flex gap-3 text-xs">
                  <div className="bg-game-bg rounded px-2 py-1">
                    <span className="text-gray-500">Cash </span>
                    <span className="font-mono text-game-gold">{formatCash(cash)}</span>
                  </div>
                  <div className="bg-game-bg rounded px-2 py-1">
                    <span className="text-gray-500">Acciones </span>
                    <span className="font-mono text-white">{actions}</span>
                  </div>
                </div>

                {/* Score weights mini bar */}
                <div className="mt-3 flex gap-1 h-1.5">
                  <div
                    className="rounded-full bg-game-gold"
                    style={{ flex: role.scoreWeights.wealth }}
                    title={`Riqueza: ${role.scoreWeights.wealth * 100}%`}
                  />
                  <div
                    className="rounded-full bg-game-accent"
                    style={{ flex: role.scoreWeights.reputation }}
                    title={`Reputacion: ${role.scoreWeights.reputation * 100}%`}
                  />
                  <div
                    className="rounded-full bg-game-success"
                    style={{ flex: role.scoreWeights.cityImpact }}
                    title={`Impacto: ${role.scoreWeights.cityImpact * 100}%`}
                  />
                  <div
                    className="rounded-full bg-tropical-coral"
                    style={{ flex: role.scoreWeights.resilience }}
                    title={`Resiliencia: ${role.scoreWeights.resilience * 100}%`}
                  />
                </div>
                <div className="flex justify-between text-[9px] text-gray-600 mt-1">
                  <span>Riqueza</span>
                  <span>Reputacion</span>
                  <span>Impacto</span>
                  <span>Resiliencia</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function DailyChallengeCard({ onStart }: { onStart: (seed: number) => void }) {
  const daily = getDailyChallenge();
  const streak = getDailyStreak();

  return (
    <div className="bg-game-panel border border-game-gold/20 rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-display text-sm text-game-gold">DESAFIO DIARIO</h3>
        {streak > 0 && (
          <span className="text-xs text-game-warning font-mono">
            Racha: {streak} dia{streak > 1 ? "s" : ""}
          </span>
        )}
      </div>
      <p className="text-xs text-gray-400 mb-3">
        Todos los jugadores compiten con el mismo escenario hoy. Seed: #{daily.seed}
      </p>
      {daily.alreadyPlayed ? (
        <div className="text-xs text-gray-500">
          Ya jugaste hoy.
          {daily.bestScore != null && (
            <span className="font-mono text-game-gold ml-1">Score: {daily.bestScore}</span>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onStart(daily.seed)}
          className="w-full py-2 bg-game-gold/10 border border-game-gold/30 text-game-gold
                     font-display text-xs rounded hover:bg-game-gold/20 transition-colors btn-press"
        >
          JUGAR DESAFIO DIARIO
        </button>
      )}
    </div>
  );
}
