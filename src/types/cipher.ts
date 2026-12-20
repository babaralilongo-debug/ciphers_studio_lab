export type CipherId =
  | 'double-columnar'
  | 'single-columnar'
  | 'rail-fence'
  | 'caesar'
  | 'hill'
  | 'otp'
  | 'xor';

export type CipherMode = 'encrypt' | 'decrypt';

export interface CipherMetadata {
  id: CipherId;
  name: string;
  shortName: string;
  category: string;
  keySummary: string;
  securityBadge: string;
  description: string;
  accentColor: 'violet' | 'amber' | 'emerald' | 'sky' | 'rose' | 'indigo' | 'teal';
}

export interface CipherPreset {
  id: string;
  label: string;
  subtitle: string;
  text: string;
  shift?: number;
  rails?: number;
  hillMatrix?: [number, number, number, number];
  key1?: string;
  padChar?: string;
}

export interface CipherTheoryData {
  usesIntro: string;
  usesGroups: {
    title: string;
    items: { heading: string; text: string }[];
  }[];
  limitationsIntro: string;
  weaknesses: { title: string; desc: string }[];
  drawbacks: { title: string; desc: string }[];
  attacksIntro: string;
  attacks: {
    method: string;
    category: 'statistical' | 'search';
    howItWorks: string;
    mitigation: string;
  }[];
  algorithmsIntro: string;
  algorithms: {
    name: string;
    tier: 'manual' | 'hybrid' | 'modern';
    usage: string;
    securityLevel: string;
    securityTone: 'low' | 'moderate' | 'high' | 'very-high';
  }[];
  securitySummary: {
    manual: string;
    modern: string;
  };
}

export interface CipherChallenge {
  id: string;
  title: string;
  mode: CipherMode;
  prompt: string;
  inputText: string;
  shift?: number;
  rails?: number;
  hillMatrix?: [number, number, number, number];
  key1?: string;
  padChar?: string;
  hint: string;
}
