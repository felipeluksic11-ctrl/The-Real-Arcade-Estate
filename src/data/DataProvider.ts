import type { PropertyEntity } from "@game/entities/PropertyEntity";
import type { GameMode } from "@game/state/GameStore";
import { createVacantProperty, type ZoneType } from "@game/entities/PropertyEntity";

export interface ScenarioConfig {
  id: string;
  name: string;
  description: string;
  mapCols: number;
  mapRows: number;
}

export interface IDataProvider {
  getScenario(): ScenarioConfig;
  getProperties(): Record<string, PropertyEntity>;
}

class ArcadeProvider implements IDataProvider {
  getScenario(): ScenarioConfig {
    return {
      id: "playa-del-carmen-5ta",
      name: "Playa del Carmen — 5ta Avenida",
      description: "El corazon turistico de la Riviera Maya",
      mapCols: 20,
      mapRows: 20,
    };
  }

  getProperties(): Record<string, PropertyEntity> {
    const properties: Record<string, PropertyEntity> = {};

    const zones: Array<{
      colRange: [number, number];
      zone: ZoneType;
      baseValue: number;
    }> = [
      { colRange: [0, 4], zone: "residential", baseValue: 150_000 },
      { colRange: [5, 8], zone: "commercial", baseValue: 350_000 },
      { colRange: [11, 14], zone: "tourist", baseValue: 500_000 },
      { colRange: [15, 16], zone: "hotel", baseValue: 800_000 },
    ];

    for (let row = 0; row < 20; row++) {
      for (let col = 0; col < 20; col++) {
        // Skip roads, beach, and water
        if (col === 9 || col === 10) continue;
        if (row % 4 === 0) continue;
        if (col >= 17) continue;

        const parcelId = `parcel-${row}-${col}`;
        const zoneInfo = zones.find(
          (z) => col >= z.colRange[0] && col <= z.colRange[1],
        );

        if (!zoneInfo) continue;

        const beachDistance = Math.max(0, 17 - col);
        const beachMultiplier = 1 + Math.max(0, (10 - beachDistance) * 0.08);
        const baseValue = Math.round(zoneInfo.baseValue * beachMultiplier);

        const streetNames = [
          "", "Calle 1", "", "", "Calle 2",
          "", "Calle 4", "", "", "",
          "", "", "Calle 6", "", "",
          "", "Calle 8", "", "", "Calle 10",
        ];
        const streetName = streetNames[row] ?? "";
        const name = streetName
          ? `Lote ${col} — ${streetName}`
          : `Lote ${row}-${col}`;

        properties[parcelId] = createVacantProperty(
          parcelId,
          parcelId,
          name,
          zoneInfo.zone,
          beachDistance,
          baseValue,
        );
      }
    }

    return properties;
  }
}

export function createDataProvider(mode: GameMode): IDataProvider {
  if (mode === "simulation") {
    // Simulation mode will use Supabase — for now fallback to arcade
    return new ArcadeProvider();
  }
  return new ArcadeProvider();
}
