import mitt from "mitt";
import type { PropertyEntity } from "@game/entities/PropertyEntity";

export type GameEvents = {
  // Phaser → React
  TILE_SELECTED: { parcelId: string; screenX: number; screenY: number };
  TILE_DESELECTED: void;
  CAMERA_MOVED: { x: number; y: number; zoom: number };

  // React → Phaser
  BUY_PROPERTY: { propertyId: string };
  SELL_PROPERTY: { propertyId: string };
  CENTER_ON_PROPERTY: { propertyId: string };
  HIGHLIGHT_ZONE: { zoneType: string };

  // Game flow
  TURN_START: { turn: number };
  TURN_END: { turn: number };
  PHASE_CHANGED: { phase: string };
  GAME_START: { role: string; mode: string };
  GAME_OVER: { finalScore: number };

  // Economy
  MARKET_EVENT: { eventId: string; title: string; description: string };
  PRICE_UPDATED: { propertyId: string; oldPrice: number; newPrice: number };
  TRANSACTION_COMPLETE: {
    propertyId: string;
    type: string;
    amount: number;
  };

  // Property
  PROPERTY_UPDATED: PropertyEntity;
  CONSTRUCTION_PROGRESS: { propertyId: string; progress: number };

  // Turn resolution steps
  TURN_STEP: { step: "construction" | "market" | "events" | "income"; label: string };
  TURN_SUMMARY: { rentalIncome: number; portfolioDelta: number; constructionCompleted: string[]; eventTitle: string | null };

  // UI
  TOGGLE_MAP_VIEW: void;
};

export const eventBus = mitt<GameEvents>();
