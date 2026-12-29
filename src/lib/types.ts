export interface Admin {
  id: string;
  login: string;
  name: string;
  phone: string;
  isMaster: boolean;
  canIntegrate: boolean;
  firstAccess: boolean;
}

export type VehicleStatus = 'stock' | 'advertised' | 'sold';
export type ListingStatus = 'draft' | 'active' | 'closed';

export interface Listing {
  title: string;
  description: string;
  contactSchedule: string;
  status: ListingStatus;
  itemId: string | null;
  permalink: string | null;
  lastError: string | null;
  publishedAt: string | null;
}

/** Campos editáveis no cadastro. */
export interface VehicleInput {
  brand: string;
  model: string;
  trim: string | null;
  year: number;
  licensePlate: string | null;
  color: string | null;
  bodyType: string | null;
  condition: string | null;
  singleOwner: boolean;
  price: number | null;
  kilometers: number | null;
  doors: number | null;
  passengers: number | null;
  fuelType: string | null;
  fuelCapacity: number | null;
  steering: string | null;
  transmission: string | null;
  traction: string | null;
  gears: number | null;
  valvesPerCylinder: number | null;
  height: number | null;
  width: number | null;
  length: number | null;
  wheelbase: number | null;
  features: string[];
  images: string[];
}

export interface Vehicle extends Omit<VehicleInput, 'year'> {
  id: string;
  /** Veículos antigos podem não ter ano. */
  year: number | null;
  status: VehicleStatus;
  listing: Listing | null;
  missingToPublish: string[];
  soldAt: string | null;
  createdAt: string;
}

export interface ListingInput {
  title: string;
  price: number;
  description: string;
  contactSchedule: string;
}

export type StatusCounts = Record<VehicleStatus | 'all', number>;

export interface VehiclePage {
  items: Vehicle[];
  total: number;
  page: number;
  limit: number;
  counts: StatusCounts;
}

export interface VehicleQuery {
  status?: VehicleStatus;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface Catalog {
  options: Record<
    | 'bodyType'
    | 'condition'
    | 'fuelType'
    | 'steering'
    | 'transmission'
    | 'traction',
    string[]
  >;
  featureGroups: {
    label: string;
    features: { key: string; label: string }[];
  }[];
}

export interface Question {
  id: string;
  text: string;
  answered: boolean;
  askedAt: string;
  answer: { text: string; answeredAt: string } | null;
  vehicle: Pick<
    Vehicle,
    'id' | 'brand' | 'model' | 'year' | 'licensePlate' | 'images'
  >;
}

export interface Integration {
  driver: 'mock' | 'http';
  connected: boolean;
  sellerId: string | null;
  connectedAt: string | null;
  maxListings: number;
}

export interface Dashboard {
  counts: StatusCounts;
  stockValue: number;
  soldThisMonth: number;
  soldValueThisMonth: number;
  withoutPrice: number;
  oldest: Omit<Vehicle, 'listing' | 'status' | 'missingToPublish'>[];
}

export type AdminInput = Pick<
  Admin,
  'login' | 'name' | 'phone' | 'canIntegrate'
>;

export interface CreatedAdmin {
  admin: Admin;
  emailSent: boolean;
  temporaryPassword: string | null;
}
