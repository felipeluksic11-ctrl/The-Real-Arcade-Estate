import { useGameStore } from "@game/state/GameStore";
import { BUILD_OPTIONS, startConstruction, type BuildOption } from "@game/economy/Construction";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function BuildPanel() {
  const selectedPropertyId = useGameStore((s) => s.selectedPropertyId);
  const properties = useGameStore((s) => s.properties);
  const player = useGameStore((s) => s.player);
  const updateProperty = useGameStore((s) => s.updateProperty);
  const updateCash = useGameStore((s) => s.updateCash);
  const useAction = useGameStore((s) => s.useAction);
  const actionsRemaining = useGameStore((s) => s.actionsRemaining);

  if (!selectedPropertyId || !player) return null;

  const property = properties[selectedPropertyId];
  if (!property) return null;

  // Only show for owned vacant land
  const isOwned = property.ownerId === player.id;
  if (!isOwned || property.status !== "sold") return null;

  const handleBuild = (option: BuildOption) => {
    const totalCost = option.costPerUnit * option.units;
    if (player.cash < totalCost || actionsRemaining <= 0) return;

    const result = startConstruction(property, option);
    updateProperty(property.id, result.property);
    updateCash(-result.totalCost);
    useAction();
  };

  return (
    <div className="mt-4 pt-4 border-t border-game-border">
      <h4 className="font-game text-xs text-game-gold mb-3">CONSTRUIR</h4>
      <div className="space-y-2">
        {BUILD_OPTIONS.map((option) => {
          const totalCost = option.costPerUnit * option.units;
          const canAfford = player.cash >= totalCost;
          const canBuild = canAfford && actionsRemaining > 0;

          return (
            <button
              key={option.type}
              onClick={() => handleBuild(option)}
              disabled={!canBuild}
              className="w-full text-left bg-game-bg rounded p-2
                         hover:bg-game-bg/80 transition-colors
                         disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs text-white">{option.label}</span>
                <span className="font-game text-xs text-game-gold">
                  {formatCurrency(totalCost)}
                </span>
              </div>
              <div className="flex gap-3 mt-1 text-xs text-gray-500">
                <span>{option.floors} pisos</span>
                <span>{option.units} unidades</span>
                <span>{option.turnsToComplete} meses</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
