import { Dimensions } from './types';

// Truck Limits
export const TRUCK_LIMITS = {
  MAX_WEIGHT: 23000, // kg
  MAX_VOLUME: 86,    // CBM (Used as a hard cap per user request, though geometric is ~92)
};

export const TRUCK_DIMENSIONS: Dimensions = {
  length: 13.60,
  width: 2.44,
  height: 2.80,
};

// Colors for visualization
export const ITEM_COLORS = [
  '#78716c', '#a8a29e', '#57534e', '#d6d3d1', '#e7e5e4', 
  '#737373', '#525252', '#a3a3a3', '#404040', '#d4d4d4'
];

export const DEMO_DATA = [
  { item: "Industrial Pump", quantity: 4, weight: 1200, length: 1.2, width: 1.0, height: 1.1 },
  { item: "Steel Pipes Bundle", quantity: 10, weight: 1500, length: 6.0, width: 0.5, height: 0.5 },
  { item: "Electronic Parts Box", quantity: 50, weight: 20, length: 0.4, width: 0.3, height: 0.3 },
  { item: "Heavy Machinery Part", quantity: 2, weight: 4000, length: 2.0, width: 2.0, height: 1.5 },
  { item: "Light Insulation Roll", quantity: 20, weight: 15, length: 1.0, width: 0.6, height: 0.6 },
  { item: "Oversized Generator", quantity: 1, weight: 25000, length: 5.0, width: 2.5, height: 3.0 }, // OOG Example
];
