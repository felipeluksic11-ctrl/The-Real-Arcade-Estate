export type RoleType = "developer" | "broker" | "investor";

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
  },
};
