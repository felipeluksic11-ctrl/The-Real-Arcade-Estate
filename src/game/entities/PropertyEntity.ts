export type ZoneType =
  | "tourist"
  | "residential"
  | "commercial"
  | "hotel"
  | "mixed";

export type PropertyStatus =
  | "vacant"
  | "under_construction"
  | "completed"
  | "for_sale"
  | "rented"
  | "sold";

export interface PropertyEntity {
  id: string;
  parcelId: string;
  name: string;
  type: "land" | "residential" | "commercial" | "hotel" | "mixed";
  status: PropertyStatus;
  ownerId: string | null;

  floors: number;
  units: number;
  constructionProgress: number;
  constructionTimeRemaining: number;

  landCost: number;
  constructionCost: number;
  currentMarketValue: number;
  listingPrice: number | null;
  monthlyRentalIncome: number;
  occupancyRate: number;

  zone: ZoneType;
  beachDistance: number;
  nearbyAmenities: string[];
  forSale: boolean;

  transactions: TransactionRecord[];
  valueHistory: Array<{ turn: number; value: number }>;
}

export interface TransactionRecord {
  id: string;
  type: "land_purchase" | "unit_sale" | "rental_agreement" | "commission";
  buyerId: string;
  sellerId: string;
  brokerId: string | null;
  amount: number;
  commission: number;
  turn: number;
}

export function createVacantProperty(
  id: string,
  parcelId: string,
  name: string,
  zone: ZoneType,
  beachDistance: number,
  baseValue: number,
): PropertyEntity {
  return {
    id,
    parcelId,
    name,
    type: "land",
    status: "vacant",
    ownerId: null,
    floors: 0,
    units: 0,
    constructionProgress: 0,
    constructionTimeRemaining: 0,
    landCost: baseValue,
    constructionCost: 0,
    currentMarketValue: baseValue,
    listingPrice: null,
    monthlyRentalIncome: 0,
    occupancyRate: 0,
    zone,
    beachDistance,
    nearbyAmenities: [],
    forSale: true,
    transactions: [],
    valueHistory: [{ turn: 0, value: baseValue }],
  };
}
