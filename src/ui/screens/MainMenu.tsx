import { useGameStore } from "@game/state/GameStore";
import { ROLES, type RoleType } from "@config/roles";
import { createDataProvider } from "@data/DataProvider";
import { eventBus } from "@game/events/EventSystem";

export function MainMenu() {
  const phase = useGameStore((s) => s.phase);
  const startGame = useGameStore((s) => s.startGame);
  const setProperties = useGameStore((s) => s.setProperties);

  if (phase !== "main_menu") return null;

  const handleStart = (role: RoleType) => {
    const mode = "arcade";
    const provider = createDataProvider(mode);
    const properties = provider.getProperties();
    setProperties(properties);
    startGame(role, mode, "Jugador 1");
    eventBus.emit("GAME_START", { role, mode });
    eventBus.emit("PHASE_CHANGED", { phase: "gameplay" });
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-game-bg/95 pointer-events-auto">
      <div className="max-w-2xl w-full px-8">
        <h1 className="font-game text-2xl text-game-accent text-center mb-2">
          THE REAL ARCADE
        </h1>
        <h2 className="font-game text-lg text-game-gold text-center mb-12">
          ESTATE
        </h2>

        <p className="text-center text-gray-400 mb-8">
          Elige tu rol para comenzar
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(Object.values(ROLES)).map((role) => (
            <button
              key={role.id}
              onClick={() => handleStart(role.id)}
              className="bg-game-panel border border-game-border rounded-lg p-6
                         hover:border-game-accent hover:bg-game-panel/80
                         transition-all duration-200 text-left group"
            >
              <h3 className="font-game text-sm text-game-accent mb-3
                             group-hover:text-game-gold transition-colors">
                {role.name}
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                {role.description}
              </p>
            </button>
          ))}
        </div>

        <div className="flex justify-center gap-4 mt-8">
          <span className="text-xs text-gray-600 font-game">
            PLAYA DEL CARMEN
          </span>
        </div>
      </div>
    </div>
  );
}
