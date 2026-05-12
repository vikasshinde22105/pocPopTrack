/**
 * Society registry payload — same shape you will receive from the API.
 * Required: `group_name`, `property_count`, `records`.
 * Optional: `locality` for listing UX (city, area, pincode, etc.).
 */
export interface SocietyRegistryLocality {
  city: string;
  state: string;
  area: string;
  pincode?: string;
  address?: string;
  totalUnits?: number;
  yearBuilt?: number;
  builderName?: string;
  monthlyMaintenance?: number;
  amenities?: string[];
  imageUrl?: string;
  latitude?: number;
  longitude?: number;
}

export interface SocietyRegistryRecord {
  transaction_type: string;
  sale_category: string;
  registration_date: string;
  dateofexecution: string;
  stampdutypaid: number;
  registrationfees: number;
  agreement_value: number;
  ignored: boolean;
  property: {
    project_name?: string;
    tower?: string | null;
    flat_number?: string | null;
    floor?: number | null;
    area_sqft?: number | null;
  };
}

export interface SocietyRegistryFile {
  group_name: string;
  property_count: number;
  records: SocietyRegistryRecord[];
  locality?: SocietyRegistryLocality;
}
