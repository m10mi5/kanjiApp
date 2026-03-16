export interface Radical {
  id: string;
  character: string;
  meaning: string;
  strokeCount: number;
  mnemonic?: string;
  category?: string;
}

export interface Deck {
  id: string;
  name: string;
  description: string;
  radicalIds: string[];
}

export interface ImprovementPayload {
  version: number;
  radicalIds: string[];
}
