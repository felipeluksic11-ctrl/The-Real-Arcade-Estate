import { useGameStore } from "@game/state/GameStore";
import { eventBus } from "@game/events/EventSystem";
import {
  BUILD_OPTIONS,
  startConstruction,
  UPGRADE_OPTIONS,
  applyUpgrade,
  type BuildOption,
  type UpgradeOption,
} from "@game/economy/Construction";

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

  const isOwned = property.ownerId === player.id;
  if (!isOwned) return null;

  // Build options for vacant land
  const showBuild = property.status === "sold" && property.type === "land";
  // Upgrade options for completed buildings
  const showUpgrade = property.status === "completed" || property.status === "rented";

  const handleBuild = (option: BuildOption) => {
    const totalCost = option.costPerUnit * option.units;
    if (player.cash < totalCost || actionsRemaining <= 0) return;

    const result = startConstruction(property, option);
    updateProperty(property.id, result.property);
    updateCash(-result.totalCost);
    useAction();
    eventBus.emit("TRANSACTION_COMPLETE", {
      propertyId: property.id,
      type: "construction",
      amount: result.totalCost,
    });
  };

  const handleUpgrade = (upgrade: UpgradeOption) => {
    if (player.cash < upgrade.cost || actionsRemaining <= 0) return;

    const upgraded = applyUpgrade(property, upgrade);
    updateProperty(property.id, upgraded);
    updateCash(-upgrade.cost);
    useAction();
    eventBus.emit("TRANSACTION_COMPLETE", {
      propertyId: property.id,
      type: "construction",
      amount: upgrade.cost,
    });
  };

  if (!showBuild && !showUpgrade) return null;

  return (
    <div className="mt-4 pt-4 border-t border-game-border">
      {/* New Construction */}
      {showBuild && (
        <>
          <h4 className="font-display text-xs text-game-gold mb-3">CONSTRUIR</h4>
          <div className="space-y-2">
            {BUILD_OPTIONS.map((option) => {
              const totalCost = option.costPerUnit * option.units;
              const canAfford = player.cash >= totalCost;
              const canBuild = canAfford && actionsRemaining > 0;

              return (
                <button
                  key={option.type}
                  type="button"
                  onClick={() => handleBuild(option)}
                  disabled={!canBuild}
                  className="w-full text-left bg-game-bg rounded p-2
                             hover:bg-game-bg/80 transition-colors btn-press
                             disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-white">{option.label}</span>
                    <span className="font-mono text-xs text-game-gold">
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
        </>
      )}

      {/* Upgrades for completed buildings */}
      {showUpgrade && (
        <>
          <h4 className="font-display text-xs text-game-accent mb-3">MEJORAR</h4>
          <div className="space-y-2">
            {UPGRADE_OPTIONS.map((upgrade) => {
              const canAfford = player.cash >= upgrade.cost;
              const canUpgrade = canAfford && actionsRemaining > 0;

              return (
                <button
                  key={upgrade.id}
                  type="button"
                  onClick={() => handleUpgrade(upgrade)}
                  disabled={!canUpgrade}
                  className="w-full text-left bg-game-bg rounded p-2
                             hover:bg-game-bg/80 transition-colors btn-press
                             disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-white">{upgrade.label}</span>
                    <span className="font-mono text-xs text-game-gold">
                      {formatCurrency(upgrade.cost)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{upgrade.description}</p>
                  <span className="text-xs text-gray-600">{upgrade.turnsToComplete} meses</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
