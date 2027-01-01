export type CipherId =
  | 'double-columnar'
  | 'single-columnar'
  | 'rail-fence'
  | 'caesar'
  | 'hill'
  | 'playfair'
  | 'otp'
  | 'vernam'
  | 'xor'
  | 'des'
  | 'rsa-signature';

export type CipherMode = 'encrypt' | 'decrypt';

export type HillMatrix2x2 = [number, number, number, number];
export type HillMatrix3x3 = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];
export type HillMatrix = HillMatrix2x2 | HillMatrix3x3;
export type HillMatrixSize = 2 | 3;

export interface CipherMetadata {
  id: CipherId;
  name: string;
  shortName: string;
  category: string;
  keySummary: string;
  securityBadge: string;
  description: string;
  accentColor:
    | 'violet'
    | 'amber'
    | 'emerald'
    | 'sky'
    | 'rose'
    | 'indigo'
    | 'teal'
    | 'cyan'
    | 'orange'
    | 'fuchsia'
    | 'slate';
}

export interface CipherPreset {
  id: string;
  label: string;
  subtitle: string;
  text: string;
  shift?: number;
  rails?: number;
  hillMatrix?: HillMatrix;
  key1?: string;
  padChar?: string;
  rsaP?: number;
  rsaQ?: number;
  rsaE?: number;
  signatureInput?: string;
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
  hillMatrix?: HillMatrix;
  key1?: string;
  padChar?: string;
  rsaP?: number;
  rsaQ?: number;
  rsaE?: number;
  signatureInput?: string;
  hint: string;
}
