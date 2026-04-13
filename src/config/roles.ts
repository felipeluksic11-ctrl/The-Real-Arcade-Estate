export type RoleType = "developer" | "broker" | "investor";

export interface RoleVisual {
  /** Primary color hex for this role's UI accent */
  color: string;
  /** Lighter/secondary color hex */
  colorLight: string;
  /** Tailwind text class for primary color */
  textClass: string;
  /** Tailwind border class for primary color */
  borderClass: string;
  /** Tailwind bg class at 15% opacity for badges */
  badgeBg: string;
  /** Difficulty rating 1-3 */
  difficulty: 1 | 2 | 3;
  /** Short difficulty label */
  difficultyLabel: string;
}

export interface RoleDefinition {
  id: RoleType;
  name: string;
  description: string;
  scoreWeights: {
    wealth: number;
    reputation: number;
    cityImpact: number;
    resilience: number;
  };
  visual: RoleVisual;
}

export const ROLES: Record<RoleType, RoleDefinition> = {
  developer: {
    id: "developer",
    name: "Desarrollador",
    description:
      "Compra terrenos, construye proyectos y vende unidades. " +
      "Domina el desarrollo urbano.",
    scoreWeights: {
      wealth: 0.25,
      reputation: 0.2,
      cityImpact: 0.35,
      resilience: 0.2,
    },
    visual: {
      color: "#f59e0b",
      colorLight: "#ff8c42",
      textClass: "text-role-developer",
      borderClass: "border-role-developer",
      badgeBg: "bg-role-developer/15",
      difficulty: 2,
      difficultyLabel: "Media",
    },
  },
  broker: {
    id: "broker",
    name: "Broker",
    description:
      "Conecta compradores con vendedores, negocia deals y " +
      "construye tu red de contactos.",
    scoreWeights: {
      wealth: 0.2,
      reputation: 0.35,
      cityImpact: 0.15,
      resilience: 0.3,
    },
    visual: {
      color: "#3b82f6",
      colorLight: "#1d4ed8",
      textClass: "text-role-broker",
      borderClass: "border-role-broker",
      badgeBg: "bg-role-broker/15",
      difficulty: 3,
      difficultyLabel: "Dificil",
    },
  },
  investor: {
    id: "investor",
    name: "Inversionista",
    description:
      "Analiza el mercado, compra propiedades y construye un " +
      "portafolio rentable.",
    scoreWeights: {
      wealth: 0.35,
      reputation: 0.15,
      cityImpact: 0.2,
      resilience: 0.3,
    },
    visual: {
      color: "#22c55e",
      colorLight: "#ffd700",
      textClass: "text-role-investor",
      borderClass: "border-role-investor",
      badgeBg: "bg-role-investor/15",
      difficulty: 1,
      difficultyLabel: "Facil",
    },
  },
};
