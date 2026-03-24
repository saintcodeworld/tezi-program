

export interface Dimensions {
  length: number; // in meters
  width: number;  // in meters
  height: number; // in meters
}

export interface Item {
  id: string;
  name: string;
  quantity: number;
  weight: number; // kg
  dimensions: Dimensions;
  volume: number; // cbm
  isOOG: boolean;
  color?: string;
}

export interface PlacedItem extends Item {
  position: {
    x: number; // relative to width (0 - 2.44)
    y: number; // relative to length (0 - 13.6)
    z: number; // relative to height (0 - 2.8)
  };
  rotation: boolean; // true if rotated 90 degrees on floor
}

export interface Truck {
  id: number;
  items: PlacedItem[];
  totalWeight: number;
  currentVolume: number;
  maxWeight: number;
  maxVolume: number;
  dimensions: Dimensions;
}

export interface PackingResult {
  trucks: Truck[];
  oogItems: Item[];
  unpackedItems: Item[]; // Items that fit theoretically but algorithm couldn't place
}

export enum AlgorithmMode {
  STACKABLE = 'STACKABLE',
  NON_STACKABLE = 'NON_STACKABLE',
}

export enum DimensionUnit {
  M = 'm',
  CM = 'cm',
  MM = 'mm'
}

export enum WeightUnit {
  KG = 'kg',
  TON = 'ton'
}

// --- Invoice Types ---

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  date: string;
  recipient: string;
  currency: string;
  items: InvoiceItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  grandTotal: number;
  notes: string;
}
