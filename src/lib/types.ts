export interface City {
  id: number;
  name: string;
  state: string;
}

export interface Area {
  id: number;
  name: string;
  cityId: number;
  pincode: string;
}

export interface Society {
  id: number;
  name: string;
  slug: string;
  areaId: number;
  address: string;
  totalUnits: number;
  yearBuilt: number;
  builderName: string;
  monthlyMaintenance: number;
  amenities: string[];
  imageUrl: string;
  latitude: number;
  longitude: number;
}

export interface SaleDeal {
  id: number;
  societyId: number;
  flatType: string;
  areaSqft: number;
  priceTotal: number;
  pricePerSqft: number;
  floor: string;
  dealDate: string;
  stampDuty: number;
  registrationFee: number;
  /** Parsed tower/wing from import (e.g. K1, ए-9) */
  wing?: string;
  /** Parsed flat/unit number from import */
  flatUnit?: string;
  /** From structured IGR JSON (e.g. SALE) */
  transactionType?: string;
  /** From structured IGR JSON (e.g. RESALE) */
  saleCategory?: string;
  /** Agreement execution date when present in source */
  dateOfExecution?: string;
}

export interface RentDeal {
  id: number;
  societyId: number;
  flatType: string;
  areaSqft: number;
  rentMonthly: number;
  deposit: number;
  floor: string;
  dealDate: string;
  furnishing: string;
  wing?: string;
  flatUnit?: string;
}
