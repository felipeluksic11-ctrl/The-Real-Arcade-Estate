import { useState } from "react";
import { useGameStore } from "@game/state/GameStore";
import { eventBus } from "@game/events/EventSystem";
import { BuildPanel } from "./BuildPanel";
import scenarioJson from "@data/scenarios/playa-del-carmen.json";
import { findPoiAtTile, findPoisNearTile } from "@data/PoiMapper";
import { createLoan, getMaxLoanAmount, getInterestRate, getMonthlyDebtService } from "@game/economy/Debt";
import { getReputationPriceModifier, getBuyRepDelta } from "@game/economy/Reputation";
import { getCollectionProgress } from "@game/economy/CollectionBonus";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Light lookup of zone/sector names from parcel coordinates */
function lookupLocation(parcelId: string): { zoneName: string; sectorName: string } {
  const parts = parcelId.split("-");
  const row = parseInt(parts[1] ?? "0", 10);
  const col = parseInt(parts[2] ?? "0", 10);

  let zoneName = "";
  for (const zone of (scenarioJson as { zones: Array<{ name: string; colRange: number[] }> }).zones) {
    if (col >= zone.colRange[0]! && col <= zone.colRange[1]!) {
      zoneName = zone.name;
      break;
    }
  }

  let sectorName = "";
  for (const sector of (scenarioJson as { sectors: Array<{ name: string; rowRange: number[] }> }).sectors) {
    if (row >= sector.rowRange[0]! && row <= sector.rowRange[1]!) {
      sectorName = sector.name;
      break;
    }
  }

  return { zoneName, sectorName };
}

export function PropertyPanel() {
  const selectedPropertyId = useGameStore((s) => s.selectedPropertyId);
  const properties = useGameStore((s) => s.properties);
  const player = useGameStore((s) => s.player);
  const updateCash = useGameStore((s) => s.updateCash);
  const updateProperty = useGameStore((s) => s.updateProperty);
  const useAction = useGameStore((s) => s.useAction);
  const actionsRemaining = useGameStore((s) => s.actionsRemaining);

  if (!selectedPropertyId || !player) return null;

  const property = properties[selectedPropertyId];
  if (!property) return null;

  const location = lookupLocation(property.parcelId);

  // Real-world POI data
  const parts = property.parcelId.split("-");
  const tileRow = parseInt(parts[1] ?? "0", 10);
  const tileCol = parseInt(parts[2] ?? "0", 10);
  const poi = findPoiAtTile(tileCol, tileRow);
  const nearbyPois = findPoisNearTile(tileCol, tileRow, 2).filter(
    (p) => p.name !== poi?.name,
  ).slice(0, 4);

  const market = useGameStore((s) => s.market);
  const addLoan = useGameStore((s) => s.addLoan);
  const updateReputation = useGameStore((s) => s.updateReputation);

  const isOwned = property.ownerId === player.id;
  const isForSale = property.forSale !== false;

  // Reputation affects price
  const repModifier = getReputationPriceModifier(player.reputation);
  const effectivePrice = Math.round(property.currentMarketValue * repModifier);

  const canAffordCash = player.cash >= effectivePrice;
  const maxLoan = getMaxLoanAmount(effectivePrice);
  const downPayment = effectivePrice - maxLoan;
  const canAffordWithMortgage = player.cash >= downPayment;
  const canBuy =
    isForSale &&
    !isOwned &&
    property.ownerId === null &&
    (canAffordCash || canAffordWithMortgage) &&
    actionsRemaining > 0;
  const canSell = isOwned && actionsRemaining > 0;

  const [showMortgage, setShowMortgage] = useState(false);

  const handleBuy = (withMortgage: boolean) => {
    if (!canBuy) return;

    if (withMortgage) {
      // Pay down payment, take loan for the rest
      updateCash(-downPayment);
      const loan = createLoan(property.id, effectivePrice, market);
      addLoan(loan);
    } else {
      updateCash(-effectivePrice);
    }

    updateProperty(property.id, {
      ownerId: player.id,
      status: "sold",
    });
    useAction();

    // Reputation effect from buying
    const repDelta = getBuyRepDelta(market.cyclePhase);
    if (repDelta !== 0) updateReputation(repDelta);

    eventBus.emit("TRANSACTION_COMPLETE", {
      propertyId: property.id,
      type: "land_purchase",
      amount: effectivePrice,
    });
    setShowMortgage(false);
  };

  const handleSell = () => {
    if (!canSell) return;
    updateCash(property.currentMarketValue);
    updateProperty(property.id, {
      ownerId: null,
      status: "vacant",
    });
    useAction();
    eventBus.emit("TRANSACTION_COMPLETE", {
      propertyId: property.id,
      type: "unit_sale",
      amount: property.currentMarketValue,
    });
  };

  const zoneLabels: Record<string, string> = {
    tourist: "Turistica",
    residential: "Residencial",
    commercial: "Comercial",
    hotel: "Hotelera",
    mixed: "Mixta",
  };

  const statusLabels: Record<string, string> = {
    vacant: "TERRENO",
    completed: "EDIFICIO",
    under_construction: "EN OBRA",
    for_sale: "EN VENTA",
    rented: "RENTADO",
    sold: "COMPRADO",
  };

  return (
    <div className="absolute right-4 top-20 bottom-4 w-80 z-40
                    bg-game-panel/95 border border-game-border rounded-lg
                    backdrop-blur-sm overflow-y-auto pointer-events-auto
                    animate-slide-in-right">
      <div className="p-4">
        {/* Header */}
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-display text-sm text-game-accent mb-1">
              {property.name}
            </h3>
            <div className="text-xs text-gray-400">{location.zoneName}</div>
            <div className="text-xs text-gray-600">{location.sectorName}</div>
          </div>
          <button
            type="button"
            onClick={() => useGameStore.getState().selectProperty(null)}
            className="text-gray-500 hover:text-white text-lg leading-none"
          >
            x
          </button>
        </div>

        {/* Status badges */}
        <div className="flex gap-2 mb-4 flex-wrap">
          <span className="px-2 py-1 bg-game-bg rounded text-xs text-game-gold">
            {statusLabels[property.status] ?? property.status.toUpperCase()}
          </span>
          <span className="px-2 py-1 bg-game-bg rounded text-xs text-gray-400">
            {zoneLabels[property.zone] ?? property.zone}
          </span>
          {!isForSale && !isOwned && (
            <span className="px-2 py-1 bg-gray-800 rounded text-xs text-gray-500">
              PROPIEDAD PRIVADA
            </span>
          )}
        </div>

        {/* Details */}
        <div className="space-y-3 mb-6">
          <div className="flex justify-between">
            <span className="text-sm text-gray-400">Valor de mercado</span>
            <span className="font-mono text-sm text-game-gold">
              {formatCurrency(property.currentMarketValue)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-400">Distancia a playa</span>
            <span className="text-sm text-white">
              {property.beachDistance} cuadras
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-400">Tipo</span>
            <span className="text-sm text-white">{property.type}</span>
          </div>
          {property.floors > 0 && (
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">Pisos / Unidades</span>
              <span className="text-sm text-white">
                {property.floors} / {property.units}
              </span>
            </div>
          )}
          {property.status === "under_construction" && (
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Construccion</span>
                <span className="text-white">{property.constructionProgress}%</span>
              </div>
              <div className="h-1.5 bg-game-bg rounded-full overflow-hidden">
                <div
                  className="h-full bg-game-accent rounded-full"
                  style={{ width: `${property.constructionProgress}%` }}
                />
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {property.constructionTimeRemaining} meses restantes
              </div>
            </div>
          )}
          {property.occupancyRate > 0 && (
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">Ocupacion</span>
              <span className="text-sm text-white">
                {Math.round(property.occupancyRate * 100)}%
              </span>
            </div>
          )}
          {property.monthlyRentalIncome > 0 && (
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">Renta mensual</span>
              <span className="text-sm text-game-success">
                {formatCurrency(property.monthlyRentalIncome)}
              </span>
            </div>
          )}
          {isOwned && (
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">Costo de compra</span>
              <span className="text-sm text-white">
                {formatCurrency(property.landCost)}
              </span>
            </div>
          )}
        </div>

        {/* Reputation price effect */}
        {repModifier !== 1 && !isOwned && isForSale && (
          <div className={`text-xs mb-2 ${repModifier < 1 ? "text-game-success" : "text-game-danger"}`}>
            {repModifier < 1 ? "Descuento por buena reputacion: -5%" : "Recargo por baja reputacion: +10%"}
          </div>
        )}

        {/* Debt info for owned properties */}
        {player.loans.length > 0 && isOwned && (
          <div className="text-xs text-gray-500 mb-2">
            Deuda mensual total: <span className="font-mono text-game-warning">{formatCurrency(getMonthlyDebtService(player.loans))}</span>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2">
          {canBuy && !showMortgage && (
            <>
              {canAffordCash && (
                <button
                  type="button"
                  onClick={() => handleBuy(false)}
                  className="w-full py-2 bg-game-accent text-game-bg font-display
                             text-xs rounded hover:bg-game-gold transition-colors btn-press"
                >
                  COMPRAR CASH — {formatCurrency(effectivePrice)}
                </button>
              )}
              {canAffordWithMortgage && (
                <button
                  type="button"
                  onClick={() => setShowMortgage(true)}
                  className="w-full py-2 bg-game-panel border border-game-accent text-game-accent font-display
                             text-xs rounded hover:bg-game-accent hover:text-game-bg transition-colors btn-press"
                >
                  HIPOTECA — Enganche {formatCurrency(downPayment)}
                </button>
              )}
            </>
          )}

          {/* Mortgage details */}
          {showMortgage && canBuy && (
            <div className="bg-game-bg rounded-lg p-3 space-y-2 animate-slide-up">
              <div className="font-display text-xs text-game-accent mb-2">DETALLES HIPOTECA</div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Enganche (25%)</span>
                <span className="font-mono text-white">{formatCurrency(downPayment)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Prestamo</span>
                <span className="font-mono text-white">{formatCurrency(maxLoan)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Tasa anual</span>
                <span className="font-mono text-game-warning">{(getInterestRate(market) * 100).toFixed(0)}%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Pago mensual</span>
                <span className="font-mono text-game-warning">
                  {formatCurrency(createLoan(property.id, effectivePrice, market).monthlyPayment)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Plazo</span>
                <span className="font-mono text-white">36 meses</span>
              </div>
              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => handleBuy(true)}
                  className="flex-1 py-2 bg-game-accent text-game-bg font-display
                             text-xs rounded hover:bg-game-gold transition-colors btn-press"
                >
                  CONFIRMAR
                </button>
                <button
                  type="button"
                  onClick={() => setShowMortgage(false)}
                  className="flex-1 py-2 bg-game-panel border border-game-border text-gray-400 font-display
                             text-xs rounded hover:border-game-danger hover:text-game-danger transition-colors btn-press"
                >
                  CANCELAR
                </button>
              </div>
            </div>
          )}

          {!canBuy && !isOwned && property.ownerId === null && isForSale && (
            <div className="text-center text-xs text-game-danger py-2">
              {actionsRemaining <= 0
                ? "Sin acciones restantes"
                : "Fondos insuficientes"}
            </div>
          )}
          {canSell && (
            <button
              type="button"
              onClick={handleSell}
              className="w-full py-2 bg-game-success text-game-bg font-display
                         text-xs rounded hover:bg-green-400 transition-colors btn-press"
            >
              VENDER — {formatCurrency(property.currentMarketValue)}
            </button>
          )}
          {isOwned && !canSell && (
            <div className="text-center text-xs text-gray-500 py-2">
              Sin acciones restantes
            </div>
          )}
        </div>

        {/* Real-world POI info */}
        {poi && (
          <div className="mb-4 p-2 bg-game-bg rounded">
            <div className="text-xs text-game-accent font-game mb-1">NEGOCIO REAL</div>
            <div className="text-sm text-white">{poi.name}</div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-gray-500">{poi.detail}</span>
            </div>
          </div>
        )}

        {nearbyPois.length > 0 && (
          <div className="mb-4">
            <div className="text-xs text-gray-500 mb-1">CERCA DE AQUI</div>
            <div className="space-y-0.5">
              {nearbyPois.map((p) => (
                <div key={`${p.col}-${p.row}-${p.name}`} className="text-xs text-gray-400">
                  {p.name} <span className="text-gray-600">— {p.detail}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Build options for owned vacant land */}
        <BuildPanel />

        {/* Collection Progress */}
        <CollectionProgressDisplay playerId={player.id} properties={properties} />

        {/* Value history */}
        {property.valueHistory.length > 1 && (
          <div className="mt-6">
            <h4 className="font-display text-xs text-gray-400 mb-2">
              HISTORIAL DE VALOR
            </h4>
            <div className="space-y-1">
              {property.valueHistory.slice(-5).map((entry, i) => (
                <div key={i} className="flex justify-between text-xs">
                  <span className="text-gray-500">Mes {entry.turn}</span>
                  <span className="text-white">
                    {formatCurrency(entry.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CollectionProgressDisplay({
  playerId,
  properties,
}: {
  playerId: string;
  properties: Record<string, import("@game/entities/PropertyEntity").PropertyEntity>;
}) {
  const progress = getCollectionProgress(properties, playerId);
  const active = progress.filter((p) => p.owned > 0);

  if (active.length === 0) return null;

  return (
    <div className="mt-4 pt-4 border-t border-game-border">
      <h4 className="font-display text-xs text-game-gold mb-2">COLONIAS</h4>
      <div className="space-y-2">
        {active.map((col) => (
          <div key={col.coloniaId}>
            <div className="flex justify-between text-xs mb-0.5">
              <span className={col.complete ? "text-game-gold" : "text-gray-400"}>
                {col.coloniaName}
                {col.complete && " +20%"}
              </span>
              <span className="font-mono text-gray-500">
                {col.owned}/{col.total}
              </span>
            </div>
            <div className="h-1 bg-game-bg rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${col.complete ? "bg-game-gold" : "bg-game-accent"}`}
                style={{ width: `${col.total > 0 ? (col.owned / col.total) * 100 : 0}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
