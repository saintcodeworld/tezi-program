import { create } from 'zustand';
import { PackingResult, AlgorithmMode, DimensionUnit, WeightUnit } from '../types';

interface AppState {
  mode: AlgorithmMode;
  dimUnit: DimensionUnit;
  weightUnit: WeightUnit;
  rawData: any[] | null;
  results: PackingResult | null;
  error: string | null;
  
  setMode: (mode: AlgorithmMode) => void;
  setDimUnit: (unit: DimensionUnit) => void;
  setWeightUnit: (unit: WeightUnit) => void;
  setRawData: (data: any[] | null) => void;
  setResults: (results: PackingResult | null) => void;
  setError: (error: string | null) => void;
  clearResults: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  mode: AlgorithmMode.STACKABLE,
  dimUnit: DimensionUnit.M,
  weightUnit: WeightUnit.KG,
  rawData: null,
  results: null,
  error: null,
  
  setMode: (mode) => set({ mode, results: null }),
  setDimUnit: (dimUnit) => set({ dimUnit, results: null }),
  setWeightUnit: (weightUnit) => set({ weightUnit, results: null }),
  setRawData: (rawData) => set({ rawData, results: null }),
  setResults: (results) => set({ results, error: null }),
  setError: (error) => set({ error }),
  clearResults: () => set({ results: null, error: null }),
}));
