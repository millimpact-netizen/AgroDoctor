export type PlantAnalysis = {
  commonName?: string;
  scientificName?: string;
  confidence?: number;
  health?: { status?: string; summary?: string };
  symptoms?: string[];
  pests?: string[];
  specialCare?: {
    problem: string;
    steps: string[];
    avoid: string[];
    followUp: string;
  }[];
  care?: {
    light?: string;
    watering?: string;
    humidity?: string;
    temperature?: string;
    soil?: string;
  };
  observations?: string[];
  limitations?: string[];
};
