import type { PlayerState } from "@game/state/GameStore";
import type { PropertyEntity } from "@game/entities/PropertyEntity";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: "portfolio" | "financial" | "events" | "strategy" | "social";
  /** Check function that returns true if achievement is unlocked */
  check: (ctx: AchievementContext) => boolean;
}

export interface AchievementContext {
  player: PlayerState;
  properties: Record<string, PropertyEntity>;
  currentTurn: number;
  /** Track of events that occurred */
  eventHistory: string[];
  /** Final score if game is over */
  finalScore?: number;
  finalGrade?: string;
}

export interface UnlockedAchievement {
  id: string;
  unlockedAt: number; // turn number
}

const STORAGE_KEY = "trae_achievements";

export const ACHIEVEMENTS: Achievement[] = [
  // --- Portfolio ---
  {
    id: "first_purchase",
    title: "Primera Compra",
    description: "Compra tu primera propiedad",
    category: "portfolio",
    check: (ctx) => ctx.player.portfolio.length >= 1,
  },
  {
    id: "property_baron",
    title: "Baron Inmobiliario",
    description: "Posee 10 propiedades simultaneamente",
    category: "portfolio",
    check: (ctx) => ctx.player.portfolio.length >= 10,
  },
  {
    id: "beachfront_collector",
    title: "Coleccionista Playero",
    description: "Posee 3 propiedades a 3 cuadras o menos de la playa",
    category: "portfolio",
    check: (ctx) => {
      const owned = Object.values(ctx.properties).filter(
        (p) => p.ownerId === ctx.player.id && p.beachDistance <= 3,
      );
      return owned.length >= 3;
    },
  },
  {
    id: "hotel_magnate",
    title: "Magnate Hotelero",
    description: "Posee 3 o mas hoteles",
    category: "portfolio",
    check: (ctx) => {
      const hotels = Object.values(ctx.properties).filter(
        (p) => p.ownerId === ctx.player.id && p.type === "hotel",
      );
      return hotels.length >= 3;
    },
  },
  {
    id: "diversified",
    title: "Diversificado",
    description: "Posee propiedades en 4 o mas zonas diferentes",
    category: "strategy",
    check: (ctx) => {
      const zones = new Set(
        Object.values(ctx.properties)
          .filter((p) => p.ownerId === ctx.player.id)
          .map((p) => p.zone),
      );
      return zones.size >= 4;
    },
  },

  // --- Financial ---
  {
    id: "millionaire",
    title: "Millonario",
    description: "Alcanza $10M en patrimonio neto",
    category: "financial",
    check: (ctx) => {
      const portfolio = Object.values(ctx.properties)
        .filter((p) => p.ownerId === ctx.player.id)
        .reduce((sum, p) => sum + p.currentMarketValue, 0);
      return ctx.player.cash + portfolio >= 10_000_000;
    },
  },
  {
    id: "cash_flow_positive",
    title: "Cash Flow Positivo",
    description: "Genera mas de $100K en renta mensual",
    category: "financial",
    check: (ctx) => {
      const rental = Object.values(ctx.properties)
        .filter((p) => p.ownerId === ctx.player.id)
        .reduce((sum, p) => sum + p.monthlyRentalIncome, 0);
      return rental >= 100_000;
    },
  },
  {
    id: "debt_free",
    title: "Libre de Deuda",
    description: "Posee 5+ propiedades sin ninguna hipoteca activa",
    category: "financial",
    check: (ctx) => ctx.player.portfolio.length >= 5 && ctx.player.loans.length === 0,
  },
  {
    id: "leveraged",
    title: "Apalancado",
    description: "Ten 3 hipotecas activas simultaneamente",
    category: "financial",
    check: (ctx) => ctx.player.loans.length >= 3,
  },

  // --- Strategy ---
  {
    id: "speed_builder",
    title: "Speed Builder",
    description: "Completa 3 edificios antes del turno 20",
    category: "strategy",
    check: (ctx) => {
      if (ctx.currentTurn > 20) return false;
      const completed = Object.values(ctx.properties).filter(
        (p) =>
          p.ownerId === ctx.player.id &&
          (p.status === "completed" || p.status === "rented"),
      );
      return completed.length >= 3;
    },
  },
  {
    id: "buy_the_dip",
    title: "Compra en la Crisis",
    description: "Compra 3 propiedades durante una fase de Crisis",
    category: "strategy",
    check: () => false, // Tracked via eventHistory
  },
  {
    id: "perfect_timing",
    title: "Timing Perfecto",
    description: "Vende una propiedad con 100%+ de ganancia",
    category: "strategy",
    check: () => false, // Tracked via transactions
  },
  {
    id: "full_colonia",
    title: "Dueno de la Colonia",
    description: "Posee todas las propiedades disponibles en una colonia",
    category: "strategy",
    check: () => false, // Checked via collection bonus system
  },

  // --- Events ---
  {
    id: "hurricane_survivor",
    title: "Sobreviviente de Huracan",
    description: "Mantener ganancia positiva despues de un huracan",
    category: "events",
    check: () => false, // Tracked via eventHistory
  },
  {
    id: "spring_break_profit",
    title: "Spring Breaker",
    description: "Posee un hotel durante Spring Break",
    category: "events",
    check: () => false,
  },

  // --- Score-based (checked at game end) ---
  {
    id: "grade_s",
    title: "Leyenda",
    description: "Obtener grado S en cualquier rol",
    category: "financial",
    check: (ctx) => ctx.finalGrade === "S",
  },
  {
    id: "grade_a",
    title: "Experto",
    description: "Obtener grado A o superior",
    category: "financial",
    check: (ctx) => ctx.finalGrade === "S" || ctx.finalGrade === "A",
  },
  {
    id: "all_roles",
    title: "Versatil",
    description: "Completar una partida con cada rol (Dev, Broker, Investor)",
    category: "social",
    check: () => {
      const history = getCompletedRoles();
      return history.size >= 3;
    },
  },
];

// --- Persistence ---

export function loadUnlockedAchievements(): Record<string, UnlockedAchievement> {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

export function saveUnlockedAchievements(achievements: Record<string, UnlockedAchievement>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(achievements));
}

/**
 * Check all achievements and return newly unlocked ones.
 */
export function checkAchievements(ctx: AchievementContext): UnlockedAchievement[] {
  const unlocked = loadUnlockedAchievements();
  const newlyUnlocked: UnlockedAchievement[] = [];

  for (const achievement of ACHIEVEMENTS) {
    if (unlocked[achievement.id]) continue; // Already unlocked
    try {
      if (achievement.check(ctx)) {
        const entry: UnlockedAchievement = {
          id: achievement.id,
          unlockedAt: ctx.currentTurn,
        };
        unlocked[achievement.id] = entry;
        newlyUnlocked.push(entry);
      }
    } catch {
      // Skip if check fails
    }
  }

  if (newlyUnlocked.length > 0) {
    saveUnlockedAchievements(unlocked);
  }

  return newlyUnlocked;
}

// --- Role completion tracking ---

const ROLES_STORAGE_KEY = "trae_completed_roles";

export function recordCompletedRole(role: string): void {
  const roles = getCompletedRoles();
  roles.add(role);
  localStorage.setItem(ROLES_STORAGE_KEY, JSON.stringify([...roles]));
}

export function getCompletedRoles(): Set<string> {
  try {
    const data = localStorage.getItem(ROLES_STORAGE_KEY);
    return data ? new Set(JSON.parse(data)) : new Set();
  } catch {
    return new Set();
  }
}

// --- Unlock system ---

const UNLOCK_STORAGE_KEY = "trae_unlocks";

export interface UnlockState {
  rolesUnlocked: string[];
  highestGrades: Record<string, string>; // role -> best grade
}

export function getUnlockState(): UnlockState {
  try {
    const data = localStorage.getItem(UNLOCK_STORAGE_KEY);
    return data
      ? JSON.parse(data)
      : { rolesUnlocked: ["investor"], highestGrades: {} };
  } catch {
    return { rolesUnlocked: ["investor"], highestGrades: {} };
  }
}

export function updateUnlockState(role: string, grade: string): UnlockState {
  const state = getUnlockState();

  // Record grade
  const current = state.highestGrades[role];
  const gradeOrder = ["F", "D", "C", "B", "A", "S"];
  if (!current || gradeOrder.indexOf(grade) > gradeOrder.indexOf(current)) {
    state.highestGrades[role] = grade;
  }

  // Unlock rules:
  // B+ as Investor → unlock Developer
  // B+ as Developer → unlock Broker
  const isBPlus = gradeOrder.indexOf(grade) >= gradeOrder.indexOf("B");

  if (role === "investor" && isBPlus && !state.rolesUnlocked.includes("developer")) {
    state.rolesUnlocked.push("developer");
  }
  if (role === "developer" && isBPlus && !state.rolesUnlocked.includes("broker")) {
    state.rolesUnlocked.push("broker");
  }

  localStorage.setItem(UNLOCK_STORAGE_KEY, JSON.stringify(state));
  return state;
}
