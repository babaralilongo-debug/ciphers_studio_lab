import type { CipherMode } from '../types/cipher';

// ============================================================================
// 1. CAESAR CIPHER
// ============================================================================

export interface CaesarStepItem {
  index: number;
  inputChar: string;
  outputChar: string;
  isAlpha: boolean;
  inputCode: number | null; // 0..25
  outputCode: number | null; // 0..25
}

export interface CaesarTrace {
  mode: CipherMode;
  inputText: string;
  shift: number;
  normalizedShift: number;
  outputText: string;
  steps: CaesarStepItem[];
  alphabetMap: { plain: string; cipher: string }[];
}

export function runCaesarCipher(
  mode: CipherMode,
  inputText: string,
  shift: number
): CaesarTrace {
  const safeShift = Number.isFinite(shift) ? Math.trunc(shift) : 0;
  const normalizedShift = ((safeShift % 26) + 26) % 26;
  const delta = mode === 'encrypt' ? normalizedShift : (26 - normalizedShift) % 26;

  const steps: CaesarStepItem[] = [];
  let outputText = '';

  for (let i = 0; i < inputText.length; i++) {
    const ch = inputText[i];
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) {
      const p = code - 65;
      const c = (p + delta) % 26;
      const outCh = String.fromCharCode(65 + c);
      outputText += outCh;
      steps.push({
        index: i,
        inputChar: ch,
        outputChar: outCh,
        isAlpha: true,
        inputCode: p,
        outputCode: c,
      });
    } else if (code >= 97 && code <= 122) {
      const p = code - 97;
      const c = (p + delta) % 26;
      const outCh = String.fromCharCode(97 + c);
      outputText += outCh;
      steps.push({
        index: i,
        inputChar: ch,
        outputChar: outCh,
        isAlpha: true,
        inputCode: p,
        outputCode: c,
      });
    } else {
      outputText += ch;
      steps.push({
        index: i,
        inputChar: ch,
        outputChar: ch,
        isAlpha: false,
        inputCode: null,
        outputCode: null,
      });
    }
  }

  const alphabetMap = Array.from({ length: 26 }, (_, idx) => ({
    plain: String.fromCharCode(65 + idx),
    cipher: String.fromCharCode(65 + ((idx + delta) % 26)),
  }));

  return {
    mode,
    inputText,
    shift: safeShift,
    normalizedShift,
    outputText,
    steps,
    alphabetMap,
  };
}

// ============================================================================
// 2. HILL CIPHER (2x2 & 3x3 MOD 26)
// ============================================================================

export interface HillBlockStep {
  blockIndex: number;
  inChars: string[];
  inNums: number[];
  rawSums: number[];
  outNums: number[];
  outChars: string[];
  paddedCount: number;
}

export interface HillTrace {
  mode: CipherMode;
  matrixSize: 2 | 3;
  rawInput: string;
  cleanedInput: string;
  paddedInput: string;
  keyMatrix: number[]; // length 4 (2x2) or 9 (3x3)
  inverseMatrix: number[] | null;
  determinant: number;
  determinantMod26: number;
  detInverseMod26: number | null;
  isInvertible: boolean;
  outputText: string;
  blocks: HillBlockStep[];
  validationMessage: string | null;
}

function mod26(n: number): number {
  return ((n % 26) + 26) % 26;
}

function modInverse26(a: number): number | null {
  const target = mod26(a);
  for (let x = 1; x < 26; x++) {
    if ((target * x) % 26 === 1) return x;
  }
  return null;
}

function sanitizeHillMatrix(matrix: number[]): {
  size: 2 | 3;
  entries: number[];
} {
  const clean = matrix.map((v) => (Number.isFinite(v) ? Math.trunc(v) : 0));
  if (clean.length === 9) {
    return { size: 3, entries: clean };
  }
  return {
    size: 2,
    entries: [clean[0] ?? 0, clean[1] ?? 0, clean[2] ?? 0, clean[3] ?? 0],
  };
}

function computeDeterminantAndInverse(
  entries: number[],
  size: 2 | 3
): {
  determinant: number;
  determinantMod26: number;
  detInverseMod26: number | null;
  inverseMatrix: number[] | null;
} {
  if (size === 2) {
    const [a, b, c, d] = entries;
    const det = a * d - b * c;
    const detMod = mod26(det);
    const detInv = modInverse26(detMod);
    const inverseMatrix =
      detInv !== null
        ? [
            mod26(detInv * d),
            mod26(detInv * -b),
            mod26(detInv * -c),
            mod26(detInv * a),
          ]
        : null;
    return {
      determinant: det,
      determinantMod26: detMod,
      detInverseMod26: detInv,
      inverseMatrix,
    };
  }

  const [a, b, c, d, e, f, g, h, i] = entries;
  const det =
    a * (e * i - f * h) -
    b * (d * i - f * g) +
    c * (d * h - e * g);
  const detMod = mod26(det);
  const detInv = modInverse26(detMod);
  if (detInv === null) {
    return {
      determinant: det,
      determinantMod26: detMod,
      detInverseMod26: null,
      inverseMatrix: null,
    };
  }

  // Adjugate = transpose of cofactor matrix
  const adjugate = [
    e * i - f * h,
    -(b * i - c * h),
    b * f - c * e,
    -(d * i - f * g),
    a * i - c * g,
    -(a * f - c * d),
    d * h - e * g,
    -(a * h - b * g),
    a * e - b * d,
  ];
  const inverseMatrix = adjugate.map((v) => mod26(detInv * v));
  return {
    determinant: det,
    determinantMod26: detMod,
    detInverseMod26: detInv,
    inverseMatrix,
  };
}

export function runHillCipher(
  mode: CipherMode,
  rawInput: string,
  matrix: number[]
): HillTrace {
  const { size, entries } = sanitizeHillMatrix(matrix);
  const { determinant, determinantMod26, detInverseMod26, inverseMatrix } =
    computeDeterminantAndInverse(entries, size);
  const isInvertible = detInverseMod26 !== null && inverseMatrix !== null;

  const cleaned = rawInput.toUpperCase().replace(/[^A-Z]/g, '');
  const remainder = cleaned.length % size;
  const padNeeded = remainder === 0 ? 0 : size - remainder;
  const padded = cleaned + 'X'.repeat(padNeeded);

  if (!isInvertible) {
    return {
      mode,
      matrixSize: size,
      rawInput,
      cleanedInput: cleaned,
      paddedInput: padded,
      keyMatrix: entries,
      inverseMatrix: null,
      determinant,
      determinantMod26,
      detInverseMod26: null,
      isInvertible: false,
      outputText: '',
      blocks: [],
      validationMessage: `Matrix determinant mod 26 is ${determinantMod26}, which shares a factor with 26. Choose entries so det(K) mod 26 is coprime to 26 (odd and not 13).`,
    };
  }

  if (cleaned.length === 0) {
    return {
      mode,
      matrixSize: size,
      rawInput,
      cleanedInput: '',
      paddedInput: '',
      keyMatrix: entries,
      inverseMatrix,
      determinant,
      determinantMod26,
      detInverseMod26,
      isInvertible: true,
      outputText: '',
      blocks: [],
      validationMessage: `Enter alphabetic text (A–Z) to compute ${size}×${size} matrix blocks.`,
    };
  }

  const activeMatrix =
    mode === 'encrypt' ? entries.map((v) => mod26(v)) : inverseMatrix;

  const blocks: HillBlockStep[] = [];
  let outputText = '';

  for (let i = 0; i < padded.length; i += size) {
    const inChars: string[] = [];
    const inNums: number[] = [];
    for (let k = 0; k < size; k++) {
      const ch = padded[i + k];
      inChars.push(ch);
      inNums.push(ch.charCodeAt(0) - 65);
    }

    const rawSums: number[] = [];
    const outNums: number[] = [];
    const outChars: string[] = [];
    for (let r = 0; r < size; r++) {
      let sum = 0;
      for (let c = 0; c < size; c++) {
        sum += activeMatrix[r * size + c] * inNums[c];
      }
      const modVal = mod26(sum);
      rawSums.push(sum);
      outNums.push(modVal);
      outChars.push(String.fromCharCode(65 + modVal));
    }

    outputText += outChars.join('');

    const isLastBlock = i + size === padded.length;
    blocks.push({
      blockIndex: i / size,
      inChars,
      inNums,
      rawSums,
      outNums,
      outChars,
      paddedCount: isLastBlock ? padNeeded : 0,
    });
  }

  return {
    mode,
    matrixSize: size,
    rawInput,
    cleanedInput: cleaned,
    paddedInput: padded,
    keyMatrix: entries,
    inverseMatrix,
    determinant,
    determinantMod26,
    detInverseMod26,
    isInvertible: true,
    outputText,
    blocks,
    validationMessage: null,
  };
}

// ============================================================================
// 3. ONE-TIME PAD (OTP) CIPHER
// ============================================================================

export interface OtpStepItem {
  index: number;
  textChar: string;
  keyChar: string | null;
  outputChar: string;
  textNum: number | null;
  keyNum: number | null;
  outputNum: number | null;
  isAlpha: boolean;
}

export interface OtpTrace {
  mode: CipherMode;
  inputText: string;
  keyText: string;
  alphaCount: number;
  alphaKeyCount: number;
  isValid: boolean;
  validationMessage: string | null;
  outputText: string;
  steps: OtpStepItem[];
}

export function generateRandomOtpKey(length: number): string {
  const targetLen = Math.max(1, length);
  const bytes = new Uint8Array(targetLen);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < targetLen; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => String.fromCharCode(65 + (b % 26))).join('');
}

export function runOtpCipher(
  mode: CipherMode,
  inputText: string,
  keyText: string
): OtpTrace {
  const alphaOnlyText = inputText.toUpperCase().replace(/[^A-Z]/g, '');
  const alphaOnlyKey = keyText.toUpperCase().replace(/[^A-Z]/g, '');

  if (alphaOnlyText.length === 0) {
    return {
      mode,
      inputText,
      keyText,
      alphaCount: 0,
      alphaKeyCount: alphaOnlyKey.length,
      isValid: false,
      validationMessage: 'Enter alphabetic text to encrypt or decrypt with the One-Time Pad.',
      outputText: '',
      steps: [],
    };
  }

  if (alphaOnlyKey.length < alphaOnlyText.length) {
    return {
      mode,
      inputText,
      keyText,
      alphaCount: alphaOnlyText.length,
      alphaKeyCount: alphaOnlyKey.length,
      isValid: false,
      validationMessage: `One-Time Pad requires a key at least as long as the message letters (${alphaOnlyKey.length}/${alphaOnlyText.length} key letters provided).`,
      outputText: '',
      steps: [],
    };
  }

  const steps: OtpStepItem[] = [];
  let outputText = '';
  let keyCursor = 0;

  for (let i = 0; i < inputText.length; i++) {
    const ch = inputText[i];
    const upper = ch.toUpperCase();
    const code = upper.charCodeAt(0);
    if (code >= 65 && code <= 90) {
      const p = code - 65;
      const kCh = alphaOnlyKey[keyCursor++];
      const k = kCh.charCodeAt(0) - 65;
      const outNum = mode === 'encrypt' ? (p + k) % 26 : mod26(p - k);
      const isLower = ch >= 'a' && ch <= 'z';
      const outCh = String.fromCharCode((isLower ? 97 : 65) + outNum);
      outputText += outCh;
      steps.push({
        index: i,
        textChar: ch,
        keyChar: kCh,
        outputChar: outCh,
        textNum: p,
        keyNum: k,
        outputNum: outNum,
        isAlpha: true,
      });
    } else {
      outputText += ch;
      steps.push({
        index: i,
        textChar: ch,
        keyChar: null,
        outputChar: ch,
        textNum: null,
        keyNum: null,
        outputNum: null,
        isAlpha: false,
      });
    }
  }

  return {
    mode,
    inputText,
    keyText,
    alphaCount: alphaOnlyText.length,
    alphaKeyCount: alphaOnlyKey.length,
    isValid: true,
    validationMessage: null,
    outputText,
    steps,
  };
}

// ============================================================================
// 4. XOR CIPHER (ASCII TEXT <-> HEX BYTES WITH REPEATING KEY)
// ============================================================================

export interface XorByteStep {
  index: number;
  inLabel: string;
  inByte: number;
  inBin: string;
  keyChar: string;
  keyByte: number;
  keyBin: string;
  outByte: number;
  outBin: string;
  outHex: string;
  outChar: string;
}

export interface XorTrace {
  mode: CipherMode;
  inputText: string;
  keyText: string;
  isValid: boolean;
  validationMessage: string | null;
  outputText: string;
  outputHex: string;
  steps: XorByteStep[];
}

function toBin8(n: number): string {
  return (n & 0xff).toString(2).padStart(8, '0');
}

function toHex2(n: number): string {
  return (n & 0xff).toString(16).toUpperCase().padStart(2, '0');
}

function toPrintableAscii(n: number): string {
  if (n >= 32 && n <= 126) return String.fromCharCode(n);
  return '·';
}

export function runXorCipher(
  mode: CipherMode,
  inputText: string,
  keyText: string
): XorTrace {
  if (keyText.length === 0) {
    return {
      mode,
      inputText,
      keyText,
      isValid: false,
      validationMessage: 'Enter a non-empty XOR key string.',
      outputText: '',
      outputHex: '',
      steps: [],
    };
  }

  if (inputText.trim().length === 0 && inputText.length === 0) {
    return {
      mode,
      inputText,
      keyText,
      isValid: false,
      validationMessage:
        mode === 'encrypt'
          ? 'Enter plaintext characters to XOR.'
          : 'Enter space-separated hex bytes (e.g. 03 07 1A) to decrypt.',
      outputText: '',
      outputHex: '',
      steps: [],
    };
  }

  let inputBytes: { byte: number; label: string }[] = [];

  if (mode === 'encrypt') {
    inputBytes = Array.from(inputText).map((ch) => ({
      byte: ch.charCodeAt(0) & 0xff,
      label: ch === ' ' ? '⎵' : ch,
    }));
  } else {
    const cleanHex = inputText.replace(/[^0-9a-fA-F]/g, '');
    if (cleanHex.length === 0 || cleanHex.length % 2 !== 0) {
      return {
        mode,
        inputText,
        keyText,
        isValid: false,
        validationMessage:
          'Decrypt mode expects an even number of hexadecimal digits (e.g. 03 0E 1F).',
        outputText: '',
        outputHex: '',
        steps: [],
      };
    }
    for (let i = 0; i < cleanHex.length; i += 2) {
      const hexPair = cleanHex.slice(i, i + 2).toUpperCase();
      inputBytes.push({
        byte: parseInt(hexPair, 16),
        label: `0x${hexPair}`,
      });
    }
  }

  const steps: XorByteStep[] = [];
  const hexParts: string[] = [];
  let decodedText = '';

  inputBytes.forEach((item, idx) => {
    const keyChar = keyText[idx % keyText.length];
    const keyByte = keyChar.charCodeAt(0) & 0xff;
    const outByte = item.byte ^ keyByte;
    const outHex = toHex2(outByte);
    const outChar = String.fromCharCode(outByte);

    hexParts.push(outHex);
    decodedText += outChar;

    steps.push({
      index: idx,
      inLabel: item.label,
      inByte: item.byte,
      inBin: toBin8(item.byte),
      keyChar: keyChar === ' ' ? '⎵' : keyChar,
      keyByte,
      keyBin: toBin8(keyByte),
      outByte,
      outBin: toBin8(outByte),
      outHex,
      outChar: toPrintableAscii(outByte),
    });
  });

  const outputHex = hexParts.join(' ');
  const outputText = mode === 'encrypt' ? outputHex : decodedText;

  return {
    mode,
    inputText,
    keyText,
    isValid: true,
    validationMessage: null,
    outputText,
    outputHex,
    steps,
  };
}

// ============================================================================
// 5. RAIL FENCE CIPHER (ZIGZAG TRANSPOSITION, SPACES PRESERVED)
// ============================================================================

export interface RailFenceStepItem {
  col: number;
  rail: number;
  char: string;
  displayChar: string;
}

export interface RailFenceRowSummary {
  railIndex: number;
  text: string;
  displayText: string;
  count: number;
}

export interface RailFenceTrace {
  mode: CipherMode;
  inputText: string;
  rails: number;
  isValid: boolean;
  validationMessage: string | null;
  outputText: string;
  grid: (string | null)[][];
  pattern: number[]; // rail index for each column 0..n-1
  steps: RailFenceStepItem[];
  rowSummaries: RailFenceRowSummary[];
}

export function runRailFenceCipher(
  mode: CipherMode,
  inputText: string,
  railsInput: number
): RailFenceTrace {
  const rails = Number.isFinite(railsInput) ? Math.trunc(railsInput) : 0;

  if (inputText.length === 0) {
    return {
      mode,
      inputText,
      rails,
      isValid: false,
      validationMessage: 'Enter text to visualize the zigzag rail pattern.',
      outputText: '',
      grid: [],
      pattern: [],
      steps: [],
      rowSummaries: [],
    };
  }

  if (rails < 2) {
    return {
      mode,
      inputText,
      rails,
      isValid: false,
      validationMessage: 'Rail count must be at least 2.',
      outputText: '',
      grid: [],
      pattern: [],
      steps: [],
      rowSummaries: [],
    };
  }

  const n = inputText.length;
  const pattern: number[] = [];
  let row = 0;
  let dir = 1;
  for (let col = 0; col < n; col++) {
    pattern.push(row);
    if (row === 0) dir = 1;
    else if (row === rails - 1) dir = -1;
    row += dir;
  }

  const grid: (string | null)[][] = Array.from({ length: rails }, () =>
    Array<string | null>(n).fill(null)
  );
  const steps: RailFenceStepItem[] = [];
  let outputText = '';

  if (mode === 'encrypt') {
    for (let col = 0; col < n; col++) {
      const r = pattern[col];
      const ch = inputText[col];
      grid[r][col] = ch;
      steps.push({
        col,
        rail: r,
        char: ch,
        displayChar: ch === ' ' ? '⎵' : ch,
      });
    }

    const rowSummaries: RailFenceRowSummary[] = [];
    for (let r = 0; r < rails; r++) {
      const railChars = grid[r].filter((cell): cell is string => cell !== null);
      const text = railChars.join('');
      outputText += text;
      rowSummaries.push({
        railIndex: r,
        text,
        displayText: text.replace(/ /g, '⎵'),
        count: railChars.length,
      });
    }

    return {
      mode,
      inputText,
      rails,
      isValid: true,
      validationMessage: null,
      outputText,
      grid,
      pattern,
      steps,
      rowSummaries,
    };
  }

  // Decrypt mode: count how many chars belong to each rail, fill row-by-row, read zigzag
  const railCounts = new Array<number>(rails).fill(0);
  for (let col = 0; col < n; col++) {
    railCounts[pattern[col]]++;
  }

  const rowSummaries: RailFenceRowSummary[] = [];
  let cursor = 0;
  for (let r = 0; r < rails; r++) {
    const start = cursor;
    for (let col = 0; col < n; col++) {
      if (pattern[col] === r) {
        grid[r][col] = inputText[cursor++];
      }
    }
    const text = inputText.slice(start, cursor);
    rowSummaries.push({
      railIndex: r,
      text,
      displayText: text.replace(/ /g, '⎵'),
      count: railCounts[r],
    });
  }

  for (let col = 0; col < n; col++) {
    const r = pattern[col];
    const ch = grid[r][col] ?? '';
    outputText += ch;
    steps.push({
      col,
      rail: r,
      char: ch,
      displayChar: ch === ' ' ? '⎵' : ch,
    });
  }

  return {
    mode,
    inputText,
    rails,
    isValid: true,
    validationMessage: null,
    outputText,
    grid,
    pattern,
    steps,
    rowSummaries,
  };
}

