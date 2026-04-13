export interface GlossaryEntry {
  term: string;
  definition: string;
  realWorldContext: string;
}

/**
 * Real estate glossary with game-relevant definitions and
 * real-world Playa del Carmen context for educational value.
 */
export const GLOSSARY: Record<string, GlossaryEntry> = {
  market_value: {
    term: "Valor de Mercado",
    definition:
      "Precio estimado al que una propiedad se venderia en condiciones normales de mercado.",
    realWorldContext:
      "En Playa del Carmen, el precio promedio por m2 oscila entre $25,000 y $80,000 MXN dependiendo de la zona.",
  },
  occupancy_rate: {
    term: "Tasa de Ocupacion",
    definition:
      "Porcentaje de unidades rentadas vs. disponibles. Afecta directamente tu ingreso por renta.",
    realWorldContext:
      "El promedio de ocupacion Airbnb en PDC es 68-75%. Una ocupacion de 85%+ es excelente.",
  },
  rental_yield: {
    term: "Rendimiento por Renta",
    definition:
      "Ingreso anual por renta dividido entre el valor de la propiedad. Mide que tan rentable es tu inversion.",
    realWorldContext:
      "En PDC, el yield promedio es 6-8% anual para residencial y 8-12% para short-term rental.",
  },
  cap_rate: {
    term: "Cap Rate (Tasa de Capitalizacion)",
    definition:
      "Ingreso neto operativo anual / Precio de compra. Ignora el financiamiento para comparar propiedades.",
    realWorldContext:
      "Un cap rate de 7-9% en PDC se considera bueno. Zona hotelera tiende a tener cap rates mas altos pero mas volatiles.",
  },
  ltv: {
    term: "LTV (Loan-to-Value)",
    definition:
      "Porcentaje del valor de la propiedad que se financia con deuda. En este juego, el maximo es 75%.",
    realWorldContext:
      "En Mexico, los bancos tipicamente financian 65-80% del valor de una propiedad.",
  },
  roi: {
    term: "ROI (Retorno sobre Inversion)",
    definition:
      "Ganancia total dividida entre la inversion inicial. Incluye apreciacion + renta - gastos.",
    realWorldContext:
      "El ROI promedio en bienes raices en la Riviera Maya ha sido 12-18% anual en la ultima decada.",
  },
  market_cycle: {
    term: "Ciclo de Mercado",
    definition:
      "Los mercados inmobiliarios pasan por 4 fases: Recuperacion, Auge, Pico, y Crisis. Cada fase dura varios meses.",
    realWorldContext:
      "PDC vio un boom 2015-2019, una crisis 2020 (pandemia), y recuperacion acelerada 2021-2024.",
  },
  beach_distance: {
    term: "Distancia a Playa",
    definition:
      "Numero de cuadras hasta la playa mas cercana. Propiedades mas cerca aprecian hasta 5% mas por cuadra.",
    realWorldContext:
      "En PDC, la diferencia de precio por m2 entre primera linea de playa y 10 cuadras inland puede ser 3-5x.",
  },
  reputation: {
    term: "Reputacion",
    definition:
      "Tu credibilidad como inversionista. Afecta los precios que te ofrecen: buena reputacion = descuentos, mala = recargos.",
    realWorldContext:
      "En bienes raices reales, la reputacion determina acceso a deals off-market y mejores condiciones de financiamiento.",
  },
  diversification: {
    term: "Diversificacion",
    definition:
      "Distribuir inversiones en diferentes zonas y tipos de propiedad para reducir riesgo.",
    realWorldContext:
      "Un portafolio diversificado en PDC incluiria residencial en GG, comercial en 5ta, y hotel en zona costera.",
  },
  construction_time: {
    term: "Tiempo de Construccion",
    definition:
      "Meses que tarda en completarse un proyecto. Durante este periodo, la propiedad no genera renta.",
    realWorldContext:
      "En PDC, un edificio de departamentos tarda 12-18 meses reales. En el juego se comprime a 4-8 turnos.",
  },
  mortgage: {
    term: "Hipoteca",
    definition:
      "Prestamo para comprar propiedad. Pagas un enganche (25%) y cuotas mensuales con interes. La tasa varia segun el mercado.",
    realWorldContext:
      "En Mexico, las tasas hipotecarias van de 8.5% a 14% anual. El enganche minimo es tipicamente 10-20%.",
  },
};

/**
 * Get a glossary entry by key, or undefined if not found.
 */
export function getGlossaryEntry(key: string): GlossaryEntry | undefined {
  return GLOSSARY[key];
}
