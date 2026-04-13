import { create } from "zustand";
import type { RoleType } from "@config/roles";
import type { GamePhase, GameplaySubphase } from "@config/constants";
import { STARTING_CASH, MAX_ACTIONS_PER_TURN } from "@config/constants";
import type { PropertyEntity } from "@game/entities/PropertyEntity";
import type { AIPlayerState } from "@game/economy/AIPlayer";

export type GameMode = "arcade" | "simulation";

export interface LoanState {
  principal: number;
  interestRate: number;
  monthlyPayment: number;
  turnsRemaining: number;
  propertyId: string;
}

export interface PlayerState {
  id: string;
  name: string;
  role: RoleType;
  cash: number;
  reputation: number;
  portfolio: string[];
  totalIncome: number;
  totalExpenses: number;
  loans: LoanState[];
  /** Broker-specific: zones where broker has established network presence */
  brokerNetwork: string[];
  /** Total commissions earned (broker role) */
  totalCommissions: number;
}

export interface MarketState {
  cyclePhase: "boom" | "peak" | "bust" | "recovery";
  cycleMultiplier: number;
  supplyDemandRatio: number;
  turnsInCurrentPhase: number;
}

export interface GameState {
  phase: GamePhase;
  subphase: GameplaySubphase;
  mode: GameMode | null;
  currentTurn: number;
  maxTurns: number;
  actionsRemaining: number;
  /** Deterministic seed for reproducible games (challenge mode) */
  seed: number;

  player: PlayerState | null;
  aiPlayers: AIPlayerState[];
  market: MarketState;
  properties: Record<string, PropertyEntity>;
  selectedPropertyId: string | null;
  isResolving: boolean;

  setPhase: (phase: GamePhase) => void;
  setSubphase: (subphase: GameplaySubphase) => void;
  setResolving: (v: boolean) => void;
  startGame: (role: RoleType, mode: GameMode, playerName: string, seed?: number) => void;
  selectProperty: (id: string | null) => void;
  updateProperty: (id: string, updates: Partial<PropertyEntity>) => void;
  setProperties: (properties: Record<string, PropertyEntity>) => void;
  updateCash: (amount: number) => void;
  updateReputation: (delta: number) => void;
  addLoan: (loan: LoanState) => void;
  updateLoans: (loans: LoanState[]) => void;
  addBrokerNetwork: (zoneId: string) => void;
  addCommission: (amount: number) => void;
  setAIPlayers: (aiPlayers: AIPlayerState[]) => void;
  updateMarket: (updates: Partial<MarketState>) => void;
  advanceTurn: () => void;
  useAction: () => void;
  resetGame: () => void;
}

const DEFAULT_MARKET: MarketState = {
  cyclePhase: "recovery",
  cycleMultiplier: 1.0,
  supplyDemandRatio: 1.0,
  turnsInCurrentPhase: 0,
};

export const useGameStore = create<GameState>((set) => ({
  phase: "boot",
  subphase: "planning",
  mode: null,
  currentTurn: 0,
  maxTurns: 60,
  actionsRemaining: 0,
  seed: Math.floor(Math.random() * 100000),

  player: null,
  aiPlayers: [],
  market: { ...DEFAULT_MARKET },
  properties: {},
  isResolving: false,
  selectedPropertyId: null,

  setPhase: (phase) => set({ phase }),
  setSubphase: (subphase) => set({ subphase }),
  setResolving: (v) => set({ isResolving: v }),

  startGame: (role, mode, playerName, seed?) =>
    set({
      phase: "gameplay",
      subphase: "planning",
      mode,
      currentTurn: 1,
      seed: seed ?? Math.floor(Math.random() * 100000),
      actionsRemaining: MAX_ACTIONS_PER_TURN[role] ?? 3,
      player: {
        id: "player-1",
        name: playerName,
        role,
        cash: STARTING_CASH[role] ?? 2_000_000,
        reputation: 50,
        portfolio: [],
        totalIncome: 0,
        totalExpenses: 0,
        loans: [],
        brokerNetwork: [],
        totalCommissions: 0,
      },
      market: { ...DEFAULT_MARKET },
    }),

  selectProperty: (id) => set({ selectedPropertyId: id }),

  updateProperty: (id, updates) =>
    set((state) => {
      const property = state.properties[id];
      if (!property) return state;
      return {
        properties: {
          ...state.properties,
          [id]: { ...property, ...updates },
        },
      };
    }),

  setProperties: (properties) => set({ properties }),

  updateCash: (amount) =>
    set((state) => {
      if (!state.player) return state;
      return {
        player: {
          ...state.player,
          cash: state.player.cash + amount,
          totalIncome:
            amount > 0
              ? state.player.totalIncome + amount
              : state.player.totalIncome,
          totalExpenses:
            amount < 0
              ? state.player.totalExpenses + Math.abs(amount)
              : state.player.totalExpenses,
        },
      };
    }),

  updateReputation: (delta) =>
    set((state) => {
      if (!state.player) return state;
      const newRep = Math.max(0, Math.min(100, state.player.reputation + delta));
      return { player: { ...state.player, reputation: newRep } };
    }),

  addLoan: (loan) =>
    set((state) => {
      if (!state.player) return state;
      return {
        player: {
          ...state.player,
          loans: [...state.player.loans, loan],
          cash: state.player.cash + loan.principal,
          totalIncome: state.player.totalIncome + loan.principal,
        },
      };
    }),

  updateLoans: (loans) =>
    set((state) => {
      if (!state.player) return state;
      return { player: { ...state.player, loans } };
    }),

  addBrokerNetwork: (zoneId) =>
    set((state) => {
      if (!state.player) return state;
      if (state.player.brokerNetwork.includes(zoneId)) return state;
      return {
        player: {
          ...state.player,
          brokerNetwork: [...state.player.brokerNetwork, zoneId],
        },
      };
    }),

  addCommission: (amount) =>
    set((state) => {
      if (!state.player) return state;
      return {
        player: {
          ...state.player,
          cash: state.player.cash + amount,
          totalCommissions: state.player.totalCommissions + amount,
          totalIncome: state.player.totalIncome + amount,
        },
      };
    }),

  setAIPlayers: (aiPlayers) => set({ aiPlayers }),

  updateMarket: (updates) =>
    set((state) => ({
      market: { ...state.market, ...updates },
    })),

  advanceTurn: () =>
    set((state) => ({
      currentTurn: state.currentTurn + 1,
      subphase: "planning" as GameplaySubphase,
      actionsRemaining:
        MAX_ACTIONS_PER_TURN[state.player?.role ?? "investor"] ?? 3,
    })),

  useAction: () =>
    set((state) => ({
      actionsRemaining: Math.max(0, state.actionsRemaining - 1),
    })),

  resetGame: () =>
    set({
      phase: "main_menu",
      subphase: "planning",
      mode: null,
      currentTurn: 0,
      actionsRemaining: 0,
      player: null,
      aiPlayers: [],
      properties: {},
      selectedPropertyId: null,
      isResolving: false,
      market: { ...DEFAULT_MARKET },
    }),
}));
