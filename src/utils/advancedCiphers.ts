import type { CipherMode } from '../types/cipher';

// ============================================================================
// 1. PLAYFAIR CIPHER (5x5 Digraph Matrix, I/J Merged)
// ============================================================================

export type PlayfairRule = 'Same Row' | 'Same Column' | 'Rectangle';

export interface PlayfairStep {
  index: number;
  inA: string;
  inB: string;
  outA: string;
  outB: string;
  posInA: [number, number];
  posInB: [number, number];
  posOutA: [number, number];
  posOutB: [number, number];
  rule: PlayfairRule;
  detail: string;
}

export interface PlayfairTrace {
  mode: CipherMode;
  keyword: string;
  matrix: string[][];
  preparedInput: string;
  outputText: string;
  steps: PlayfairStep[];
  isValid: boolean;
  validationMessage: string | null;
}

function buildPlayfairMatrix(keyword: string): string[][] {
  const clean = keyword
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .replace(/J/g, 'I');
  const seen = new Set<string>();
  const flat: string[] = [];

  for (const ch of clean + 'ABCDEFGHIKLMNOPQRSTUVWXYZ') {
    if (!seen.has(ch)) {
      seen.add(ch);
      flat.push(ch);
    }
  }

  return Array.from({ length: 5 }, (_, r) => flat.slice(r * 5, r * 5 + 5));
}

function findPlayfairPos(matrix: string[][], ch: string): [number, number] {
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (matrix[r][c] === ch) return [r, c];
    }
  }
  return [0, 0];
}

function preparePlayfairPlaintext(text: string): string {
  const letters = text
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .replace(/J/g, 'I');
  const pairs: string[] = [];
  let i = 0;
  while (i < letters.length) {
    const a = letters[i];
    const b = letters[i + 1];
    if (!b) {
      pairs.push(a + 'X');
      i += 1;
    } else if (a === b) {
      pairs.push(a + 'X');
      i += 1;
    } else {
      pairs.push(a + b);
      i += 2;
    }
  }
  return pairs.join('');
}

export function runPlayfairCipher(
  mode: CipherMode,
  text: string,
  keyword: string
): PlayfairTrace {
  const cleanKey = keyword.toUpperCase().replace(/[^A-Z]/g, '');
  const matrix = buildPlayfairMatrix(keyword);

  if (cleanKey.length === 0) {
    return {
      mode,
      keyword,
      matrix,
      preparedInput: '',
      outputText: '',
      steps: [],
      isValid: false,
      validationMessage: 'Enter a keyword (A–Z letters) to build the 5×5 Playfair grid.',
    };
  }

  const rawLetters = text
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .replace(/J/g, 'I');

  if (rawLetters.length === 0) {
    return {
      mode,
      keyword: cleanKey,
      matrix,
      preparedInput: '',
      outputText: '',
      steps: [],
      isValid: false,
      validationMessage: 'Enter at least one letter (A–Z) to process digraph pairs.',
    };
  }

  if (mode === 'decrypt' && rawLetters.length % 2 !== 0) {
    return {
      mode,
      keyword: cleanKey,
      matrix,
      preparedInput: rawLetters,
      outputText: '',
      steps: [],
      isValid: false,
      validationMessage:
        'Playfair ciphertext must contain an even number of letters (complete digraph pairs).',
    };
  }

  const prepared =
    mode === 'encrypt' ? preparePlayfairPlaintext(rawLetters) : rawLetters;
  const shift = mode === 'encrypt' ? 1 : 4; // +1 mod 5 or -1 mod 5
  const steps: PlayfairStep[] = [];
  const outPairs: string[] = [];

  for (let i = 0; i < prepared.length; i += 2) {
    const inA = prepared[i];
    const inB = prepared[i + 1];
    const [r1, c1] = findPlayfairPos(matrix, inA);
    const [r2, c2] = findPlayfairPos(matrix, inB);

    let posOutA: [number, number];
    let posOutB: [number, number];
    let rule: PlayfairRule;
    let detail: string;

    if (r1 === r2) {
      rule = 'Same Row';
      posOutA = [r1, (c1 + shift) % 5];
      posOutB = [r2, (c2 + shift) % 5];
      detail = `Row ${r1 + 1}: shift ${mode === 'encrypt' ? 'right (+1)' : 'left (−1)'} mod 5`;
    } else if (c1 === c2) {
      rule = 'Same Column';
      posOutA = [(r1 + shift) % 5, c1];
      posOutB = [(r2 + shift) % 5, c2];
      detail = `Col ${c1 + 1}: shift ${mode === 'encrypt' ? 'down (+1)' : 'up (−1)'} mod 5`;
    } else {
      rule = 'Rectangle';
      posOutA = [r1, c2];
      posOutB = [r2, c1];
      detail = `Swap columns: (${r1 + 1},${c1 + 1})→(${r1 + 1},${c2 + 1}) & (${r2 + 1},${c2 + 1})→(${r2 + 1},${c1 + 1})`;
    }

    const outA = matrix[posOutA[0]][posOutA[1]];
    const outB = matrix[posOutB[0]][posOutB[1]];
    outPairs.push(outA + outB);

    steps.push({
      index: steps.length,
      inA,
      inB,
      outA,
      outB,
      posInA: [r1, c1],
      posInB: [r2, c2],
      posOutA,
      posOutB,
      rule,
      detail,
    });
  }

  return {
    mode,
    keyword: cleanKey,
    matrix,
    preparedInput: prepared,
    outputText: outPairs.join(''),
    steps,
    isValid: true,
    validationMessage: null,
  };
}

// ============================================================================
// 2. VERNAM CIPHER (Strict Same-Length Bitwise XOR Stream, Hex Output)
// ============================================================================

export interface VernamStep {
  index: number;
  inDisplay: string;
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

export interface VernamTrace {
  mode: CipherMode;
  text: string;
  key: string;
  requiredKeyLength: number;
  outputText: string;
  steps: VernamStep[];
  isValid: boolean;
  validationMessage: string | null;
}

function toBin8(n: number): string {
  return (n & 0xff).toString(2).padStart(8, '0');
}

function toHex2(n: number): string {
  return (n & 0xff).toString(16).toUpperCase().padStart(2, '0');
}

function formatPrintableByte(b: number): string {
  return b >= 32 && b <= 126 ? String.fromCharCode(b) : `0x${toHex2(b)}`;
}

export function generateRandomVernamKey(length: number): string {
  const safeLen = Math.max(1, Math.min(length, 256));
  const bytes = new Uint8Array(safeLen);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < safeLen; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  // Printable uppercase/digits/symbols alphabet for easy display & copying
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export function runVernamCipher(
  mode: CipherMode,
  text: string,
  key: string
): VernamTrace {
  if (text.length === 0) {
    return {
      mode,
      text,
      key,
      requiredKeyLength: 0,
      outputText: '',
      steps: [],
      isValid: false,
      validationMessage:
        mode === 'encrypt'
          ? 'Enter plaintext to encrypt with the Vernam stream cipher.'
          : 'Enter space-separated hex bytes (e.g. 03 00 15) to decrypt.',
    };
  }

  let inputBytes: number[] = [];
  if (mode === 'encrypt') {
    inputBytes = Array.from(text, (ch) => ch.charCodeAt(0) & 0xff);
  } else {
    const tokens = text.trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) {
      return {
        mode,
        text,
        key,
        requiredKeyLength: 0,
        outputText: '',
        steps: [],
        isValid: false,
        validationMessage: 'Enter valid hexadecimal byte pairs separated by spaces.',
      };
    }
    for (const tok of tokens) {
      if (!/^[0-9A-Fa-f]{1,2}$/.test(tok)) {
        return {
          mode,
          text,
          key,
          requiredKeyLength: tokens.length,
          outputText: '',
          steps: [],
          isValid: false,
          validationMessage: `Invalid hex byte "${tok}". Use pairs like "0A 1F 3C".`,
        };
      }
      inputBytes.push(parseInt(tok, 16));
    }
  }

  const requiredKeyLength = inputBytes.length;

  if (key.length < requiredKeyLength) {
    return {
      mode,
      text,
      key,
      requiredKeyLength,
      outputText: '',
      steps: [],
      isValid: false,
      validationMessage: `True Vernam cipher requires a non-repeating key at least as long as the message (${key.length}/${requiredKeyLength} chars provided).`,
    };
  }

  const steps: VernamStep[] = [];
  const hexOut: string[] = [];
  const textOut: string[] = [];

  for (let i = 0; i < inputBytes.length; i++) {
    const inByte = inputBytes[i];
    const keyChar = key[i];
    const keyByte = keyChar.charCodeAt(0) & 0xff;
    const outByte = (inByte ^ keyByte) & 0xff;
    const outHex = toHex2(outByte);

    hexOut.push(outHex);
    textOut.push(String.fromCharCode(outByte));

    steps.push({
      index: i,
      inDisplay: mode === 'encrypt' ? formatPrintableByte(inByte) : toHex2(inByte),
      inByte,
      inBin: toBin8(inByte),
      keyChar: formatPrintableByte(keyByte),
      keyByte,
      keyBin: toBin8(keyByte),
      outByte,
      outBin: toBin8(outByte),
      outHex,
      outChar: formatPrintableByte(outByte),
    });
  }

  return {
    mode,
    text,
    key,
    requiredKeyLength,
    outputText: mode === 'encrypt' ? hexOut.join(' ') : textOut.join(''),
    steps,
    isValid: true,
    validationMessage: null,
  };
}

// ============================================================================
// 3. DES — DATA ENCRYPTION STANDARD (Authentic FIPS 46-3 64-bit Block Cipher)
// ============================================================================

const DES_IP = [
  58,50,42,34,26,18,10,2, 60,52,44,36,28,20,12,4,
  62,54,46,38,30,22,14,6, 64,56,48,40,32,24,16,8,
  57,49,41,33,25,17,9,1,  59,51,43,35,27,19,11,3,
  61,53,45,37,29,21,13,5, 63,55,47,39,31,23,15,7,
];

const DES_IP_INV = [
  40,8,48,16,56,24,64,32, 39,7,47,15,55,23,63,31,
  38,6,46,14,54,22,62,30, 37,5,45,13,53,21,61,29,
  36,4,44,12,52,20,60,28, 35,3,43,11,51,19,59,27,
  34,2,42,10,50,18,58,26, 33,1,41,9,49,17,57,25,
];

const DES_E = [
  32,1,2,3,4,5,    4,5,6,7,8,9,
  8,9,10,11,12,13, 12,13,14,15,16,17,
  16,17,18,19,20,21, 20,21,22,23,24,25,
  24,25,26,27,28,29, 28,29,30,31,32,1,
];

const DES_P = [
  16,7,20,21, 29,12,28,17,
  1,15,23,26, 5,18,31,10,
  2,8,24,14,  32,27,3,9,
  19,13,30,6, 22,11,4,25,
];

const DES_PC1 = [
  57,49,41,33,25,17,9,  1,58,50,42,34,26,18,
  10,2,59,51,43,35,27,  19,11,3,60,52,44,36,
  63,55,47,39,31,23,15, 7,62,54,46,38,30,22,
  14,6,61,53,45,37,29,  21,13,5,28,20,12,4,
];

const DES_PC2 = [
  14,17,11,24,1,5,   3,28,15,6,21,10,
  23,19,12,4,26,8,   16,7,27,20,13,2,
  41,52,31,37,47,55, 30,40,51,45,33,48,
  44,49,39,56,34,53, 46,42,50,36,29,32,
];

const DES_SHIFTS = [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1];

const DES_SBOXES: number[][][] = [
  // S1
  [
    [14,4,13,1,2,15,11,8,3,10,6,12,5,9,0,7],
    [0,15,7,4,14,2,13,1,10,6,12,11,9,5,3,8],
    [4,1,14,8,13,6,2,11,15,12,9,7,3,10,5,0],
    [15,12,8,2,4,9,1,7,5,11,3,14,10,0,6,13],
  ],
  // S2
  [
    [15,1,8,14,6,11,3,4,9,7,2,13,12,0,5,10],
    [3,13,4,7,15,2,8,14,12,0,1,10,6,9,11,5],
    [0,14,7,11,10,4,13,1,5,8,12,6,9,3,2,15],
    [13,8,10,1,3,15,4,2,11,6,7,12,0,5,14,9],
  ],
  // S3
  [
    [10,0,9,14,6,3,15,5,1,13,12,7,11,4,2,8],
    [13,7,0,9,3,4,6,10,2,8,5,14,12,11,15,1],
    [13,6,4,9,8,15,3,0,11,1,2,12,5,10,14,7],
    [1,10,13,0,6,9,8,7,4,15,14,3,11,5,2,12],
  ],
  // S4
  [
    [7,13,14,3,0,6,9,10,1,2,8,5,11,12,4,15],
    [13,8,11,5,6,15,0,3,4,7,2,12,1,10,14,9],
    [10,6,9,0,12,11,7,13,15,1,3,14,5,2,8,4],
    [3,15,0,6,10,1,13,8,9,4,5,11,12,7,2,14],
  ],
  // S5
  [
    [2,12,4,1,7,10,11,6,8,5,3,15,13,0,14,9],
    [14,11,2,12,4,7,13,1,5,0,15,10,3,9,8,6],
    [4,2,1,11,10,13,7,8,15,9,12,5,6,3,0,14],
    [11,8,12,7,1,14,2,13,6,15,0,9,10,4,5,3],
  ],
  // S6
  [
    [12,1,10,15,9,2,6,8,0,13,3,4,14,7,5,11],
    [10,15,4,2,7,12,9,5,6,1,13,14,0,11,3,8],
    [9,14,15,5,2,8,12,3,7,0,4,10,1,13,11,6],
    [4,3,2,12,9,5,15,10,11,14,1,7,6,0,8,13],
  ],
  // S7
  [
    [4,11,2,14,15,0,8,13,3,12,9,7,5,10,6,1],
    [13,0,11,7,4,9,1,10,14,3,5,12,2,15,8,6],
    [1,4,11,13,12,3,7,14,10,15,6,8,0,5,9,2],
    [6,11,13,8,1,4,10,7,9,5,0,15,14,2,3,12],
  ],
  // S8
  [
    [13,2,8,4,6,15,11,1,10,9,3,14,5,0,12,7],
    [1,15,13,8,10,3,7,4,12,5,6,11,0,14,9,2],
    [7,11,4,1,9,12,14,2,0,6,10,13,15,3,5,8],
    [2,1,14,7,4,10,8,13,15,12,9,0,3,5,6,11],
  ],
];

function bytesToBits(bytes: number[]): number[] {
  const bits: number[] = [];
  for (const b of bytes) {
    for (let i = 7; i >= 0; i--) {
      bits.push((b >> i) & 1);
    }
  }
  return bits;
}

function bitsToHex(bits: number[]): string {
  let hex = '';
  for (let i = 0; i < bits.length; i += 4) {
    const val = (bits[i] << 3) | (bits[i + 1] << 2) | (bits[i + 2] << 1) | bits[i + 3];
    hex += val.toString(16).toUpperCase();
  }
  return hex;
}

function bitsToBytes(bits: number[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j++) {
      val = (val << 1) | bits[i + j];
    }
    out.push(val);
  }
  return out;
}

function permuteBits(bits: number[], table: number[]): number[] {
  return table.map((pos) => bits[pos - 1]);
}

function xorBits(a: number[], b: number[]): number[] {
  return a.map((bit, i) => bit ^ b[i]);
}

function leftRotate(bits: number[], shift: number): number[] {
  return bits.slice(shift).concat(bits.slice(0, shift));
}

function generateDesSubkeys(keyBytes: number[]): number[][] {
  const keyBits = bytesToBits(keyBytes);
  const permuted = permuteBits(keyBits, DES_PC1); // 56 bits
  let c = permuted.slice(0, 28);
  let d = permuted.slice(28, 56);
  const subkeys: number[][] = [];

  for (let round = 0; round < 16; round++) {
    c = leftRotate(c, DES_SHIFTS[round]);
    d = leftRotate(d, DES_SHIFTS[round]);
    subkeys.push(permuteBits(c.concat(d), DES_PC2)); // 48 bits
  }
  return subkeys;
}

function desSBoxSubstitute(bits48: number[]): number[] {
  const out32: number[] = [];
  for (let s = 0; s < 8; s++) {
    const chunk = bits48.slice(s * 6, s * 6 + 6);
    const row = (chunk[0] << 1) | chunk[5];
    const col = (chunk[1] << 3) | (chunk[2] << 2) | (chunk[3] << 1) | chunk[4];
    const val = DES_SBOXES[s][row][col];
    for (let b = 3; b >= 0; b--) {
      out32.push((val >> b) & 1);
    }
  }
  return out32;
}

export interface DesRoundTrace {
  round: number; // 1..16
  subkeyHex: string; // 12 hex chars (48 bits)
  leftInHex: string;
  rightInHex: string;
  expandedXorHex: string;
  sBoxHex: string;
  fOutHex: string;
  leftOutHex: string;
  rightOutHex: string;
}

export interface DesTrace {
  mode: CipherMode;
  keyDisplay: string;
  keyHex: string;
  blockCount: number;
  initialBlockHex: string;
  ipHex: string;
  finalBlockHex: string;
  rounds: DesRoundTrace[];
  outputText: string;
  isValid: boolean;
  validationMessage: string | null;
}

function parseDesKey(keyText: string): number[] | null {
  const trimmed = keyText.trim();
  if (/^[0-9A-Fa-f]{16}$/.test(trimmed)) {
    const out: number[] = [];
    for (let i = 0; i < 16; i += 2) {
      out.push(parseInt(trimmed.slice(i, i + 2), 16));
    }
    return out;
  }
  if (keyText.length === 8) {
    return Array.from(keyText, (ch) => ch.charCodeAt(0) & 0xff);
  }
  return null;
}

function runDesBlock(
  blockBytes: number[],
  subkeys: number[][],
  isDecrypt: boolean,
  recordTrace: boolean
): { outBytes: number[]; ipHex: string; rounds: DesRoundTrace[] } {
  const ipBits = permuteBits(bytesToBits(blockBytes), DES_IP);
  let left = ipBits.slice(0, 32);
  let right = ipBits.slice(32, 64);
  const rounds: DesRoundTrace[] = [];

  for (let i = 0; i < 16; i++) {
    const roundKey = isDecrypt ? subkeys[15 - i] : subkeys[i];
    const expanded = permuteBits(right, DES_E);
    const xored = xorBits(expanded, roundKey);
    const sBoxed = desSBoxSubstitute(xored);
    const fOut = permuteBits(sBoxed, DES_P);
    const nextRight = xorBits(left, fOut);

    if (recordTrace) {
      rounds.push({
        round: i + 1,
        subkeyHex: bitsToHex(roundKey),
        leftInHex: bitsToHex(left),
        rightInHex: bitsToHex(right),
        expandedXorHex: bitsToHex(xored),
        sBoxHex: bitsToHex(sBoxed),
        fOutHex: bitsToHex(fOut),
        leftOutHex: bitsToHex(right),
        rightOutHex: bitsToHex(nextRight),
      });
    }

    left = right;
    right = nextRight;
  }

  // Final swap (R16 || L16) before IP^-1
  const combined = right.concat(left);
  const finalBits = permuteBits(combined, DES_IP_INV);
  return {
    outBytes: bitsToBytes(finalBits),
    ipHex: bitsToHex(ipBits),
    rounds,
  };
}

export function runDesCipher(
  mode: CipherMode,
  text: string,
  keyText: string
): DesTrace {
  const keyBytes = parseDesKey(keyText);
  if (!keyBytes) {
    return {
      mode,
      keyDisplay: keyText,
      keyHex: '',
      blockCount: 0,
      initialBlockHex: '',
      ipHex: '',
      finalBlockHex: '',
      rounds: [],
      outputText: '',
      isValid: false,
      validationMessage:
        'DES requires a 64-bit key: enter exactly 8 ASCII characters (e.g. "SECRETKY") or 16 hex digits (e.g. 133457799BBCDFF1).',
    };
  }

  const keyHex = keyBytes.map(toHex2).join('');

  if (text.length === 0) {
    return {
      mode,
      keyDisplay: keyText,
      keyHex,
      blockCount: 0,
      initialBlockHex: '',
      ipHex: '',
      finalBlockHex: '',
      rounds: [],
      outputText: '',
      isValid: false,
      validationMessage:
        mode === 'encrypt'
          ? 'Enter plaintext to encrypt in 64-bit (8-byte) DES blocks.'
          : 'Enter DES hex ciphertext (multiples of 16 hex digits / 8 bytes).',
    };
  }

  const subkeys = generateDesSubkeys(keyBytes);

  if (mode === 'encrypt') {
    const rawBytes = Array.from(text, (ch) => ch.charCodeAt(0) & 0xff);
    // PKCS#7 padding to multiple of 8 bytes
    const padLen = 8 - (rawBytes.length % 8);
    for (let i = 0; i < padLen; i++) rawBytes.push(padLen);

    const blocks: number[][] = [];
    for (let i = 0; i < rawBytes.length; i += 8) {
      blocks.push(rawBytes.slice(i, i + 8));
    }

    const outHexParts: string[] = [];
    let firstIpHex = '';
    let firstRounds: DesRoundTrace[] = [];
    let firstFinalHex = '';

    blocks.forEach((blk, idx) => {
      const res = runDesBlock(blk, subkeys, false, idx === 0);
      const blkHex = res.outBytes.map(toHex2).join('');
      outHexParts.push(blkHex);
      if (idx === 0) {
        firstIpHex = res.ipHex;
        firstRounds = res.rounds;
        firstFinalHex = blkHex;
      }
    });

    return {
      mode,
      keyDisplay: keyText,
      keyHex,
      blockCount: blocks.length,
      initialBlockHex: blocks[0].map(toHex2).join(''),
      ipHex: firstIpHex,
      finalBlockHex: firstFinalHex,
      rounds: firstRounds,
      outputText: outHexParts.join(' '),
      isValid: true,
      validationMessage: null,
    };
  }

  // Decrypt mode (expects hex bytes)
  const compactHex = text.replace(/\s+/g, '');
  if (!/^[0-9A-Fa-f]+$/.test(compactHex) || compactHex.length % 16 !== 0) {
    return {
      mode,
      keyDisplay: keyText,
      keyHex,
      blockCount: 0,
      initialBlockHex: '',
      ipHex: '',
      finalBlockHex: '',
      rounds: [],
      outputText: '',
      isValid: false,
      validationMessage:
        'DES ciphertext must be valid hex in multiples of 16 hex digits (8 bytes per block).',
    };
  }

  const cipherBytes: number[] = [];
  for (let i = 0; i < compactHex.length; i += 2) {
    cipherBytes.push(parseInt(compactHex.slice(i, i + 2), 16));
  }

  const plainBytes: number[] = [];
  let firstIpHex = '';
  let firstRounds: DesRoundTrace[] = [];
  let firstFinalHex = '';

  const blockCount = cipherBytes.length / 8;
  for (let b = 0; b < blockCount; b++) {
    const blk = cipherBytes.slice(b * 8, b * 8 + 8);
    const res = runDesBlock(blk, subkeys, true, b === 0);
    plainBytes.push(...res.outBytes);
    if (b === 0) {
      firstIpHex = res.ipHex;
      firstRounds = res.rounds;
      firstFinalHex = res.outBytes.map(toHex2).join('');
    }
  }

  // Strip valid PKCS#7 padding if present
  const last = plainBytes[plainBytes.length - 1];
  let trimmedBytes = plainBytes;
  if (last >= 1 && last <= 8 && plainBytes.length >= last) {
    const validPad = plainBytes.slice(-last).every((x) => x === last);
    if (validPad) {
      trimmedBytes = plainBytes.slice(0, plainBytes.length - last);
    }
  }

  return {
    mode,
    keyDisplay: keyText,
    keyHex,
    blockCount,
    initialBlockHex: cipherBytes.slice(0, 8).map(toHex2).join(''),
    ipHex: firstIpHex,
    finalBlockHex: firstFinalHex,
    rounds: firstRounds,
    outputText: trimmedBytes.map((x) => String.fromCharCode(x)).join(''),
    isValid: true,
    validationMessage: null,
  };
}

// ============================================================================
// 4. RSA DIGITAL SIGNATURES (BigInt Modular Exponentiation + Deterministic Hash)
// ============================================================================

export interface RsaSignatureStep {
  index: number;
  title: string;
  formula: string;
  result: string;
  note: string;
}

export interface RsaSignatureTrace {
  mode: CipherMode; // 'encrypt' => Sign, 'decrypt' => Verify
  message: string;
  p: number;
  q: number;
  e: number;
  n: number | null;
  phi: number | null;
  d: number | null;
  messageHashHex: string;
  hashModN: number | null;
  signatureValue: string;
  recoveredHash: number | null;
  isAuthentic: boolean | null;
  outputText: string;
  steps: RsaSignatureStep[];
  isValid: boolean;
  validationMessage: string | null;
}

function isPrime(num: number): boolean {
  if (!Number.isInteger(num) || num < 2) return false;
  if (num === 2) return true;
  if (num % 2 === 0) return false;
  for (let i = 3; i * i <= num; i += 2) {
    if (num % i === 0) return false;
  }
  return true;
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function modInverseBig(a: bigint, m: bigint): bigint | null {
  let oldR = ((a % m) + m) % m;
  let r = m;
  let oldS = 1n;
  let s = 0n;

  while (r !== 0n) {
    const q = oldR / r;
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
  }

  if (oldR !== 1n) return null;
  return ((oldS % m) + m) % m;
}

function modPowBig(base: bigint, exp: bigint, mod: bigint): bigint {
  if (mod === 1n) return 0n;
  let result = 1n;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) result = (result * b) % mod;
    e >>= 1n;
    b = (b * b) % mod;
  }
  return result;
}

// Deterministic educational hash (FNV-1a 32-bit digest) reduced mod n
// Matches identically in the Python 3 reference code panel!
export function educationalDigest32(message: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < message.length; i++) {
    h ^= message.charCodeAt(i) & 0xff;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function runRsaSignature(
  mode: CipherMode,
  message: string,
  pInput: number,
  qInput: number,
  eInput: number,
  signatureInput = ''
): RsaSignatureTrace {
  const p = Math.trunc(pInput);
  const q = Math.trunc(qInput);
  const e = Math.trunc(eInput);

  if (!isPrime(p) || !isPrime(q)) {
    return {
      mode,
      message,
      p,
      q,
      e,
      n: null,
      phi: null,
      d: null,
      messageHashHex: '',
      hashModN: null,
      signatureValue: '',
      recoveredHash: null,
      isAuthentic: null,
      outputText: '',
      steps: [],
      isValid: false,
      validationMessage: 'Both p and q must be valid prime numbers (e.g. p = 61, q = 53).',
    };
  }

  if (p === q) {
    return {
      mode,
      message,
      p,
      q,
      e,
      n: null,
      phi: null,
      d: null,
      messageHashHex: '',
      hashModN: null,
      signatureValue: '',
      recoveredHash: null,
      isAuthentic: null,
      outputText: '',
      steps: [],
      isValid: false,
      validationMessage: 'Primes p and q must be distinct (p ≠ q).',
    };
  }

  const pBig = BigInt(p);
  const qBig = BigInt(q);
  const nBig = pBig * qBig;
  const phiBig = (pBig - 1n) * (qBig - 1n);
  const eBig = BigInt(e);

  if (eBig <= 1n || eBig >= phiBig || gcdBig(eBig, phiBig) !== 1n) {
    return {
      mode,
      message,
      p,
      q,
      e,
      n: Number(nBig),
      phi: Number(phiBig),
      d: null,
      messageHashHex: '',
      hashModN: null,
      signatureValue: '',
      recoveredHash: null,
      isAuthentic: null,
      outputText: '',
      steps: [],
      isValid: false,
      validationMessage: `Public exponent e=${e} must satisfy 1 < e < φ(n)=${phiBig} and gcd(e, φ(n)) = 1.`,
    };
  }

  const dBig = modInverseBig(eBig, phiBig);
  if (dBig === null) {
    return {
      mode,
      message,
      p,
      q,
      e,
      n: Number(nBig),
      phi: Number(phiBig),
      d: null,
      messageHashHex: '',
      hashModN: null,
      signatureValue: '',
      recoveredHash: null,
      isAuthentic: null,
      outputText: '',
      steps: [],
      isValid: false,
      validationMessage: 'Could not compute modular inverse d for the given parameters.',
    };
  }

  if (message.length === 0) {
    return {
      mode,
      message,
      p,
      q,
      e,
      n: Number(nBig),
      phi: Number(phiBig),
      d: Number(dBig),
      messageHashHex: '',
      hashModN: null,
      signatureValue: '',
      recoveredHash: null,
      isAuthentic: null,
      outputText: '',
      steps: [],
      isValid: false,
      validationMessage: 'Enter a message to hash and sign/verify.',
    };
  }

  const rawDigest = educationalDigest32(message);
  const hashHex = '0x' + rawDigest.toString(16).toUpperCase().padStart(8, '0');
  const hashModNBig = BigInt(rawDigest) % nBig;
  const hashModN = Number(hashModNBig);

  if (mode === 'encrypt') {
    // Sign mode: S = H(m)^d mod n
    const sigBig = modPowBig(hashModNBig, dBig, nBig);
    const sigStr = sigBig.toString();

    const steps: RsaSignatureStep[] = [
      {
        index: 0,
        title: 'Key Generation (Public & Private)',
        formula: `n = ${p} × ${q} = ${nBig}  |  φ(n) = (${p}−1)(${q}−1) = ${phiBig}`,
        result: `Public (e=${e}, n=${nBig}) · Private (d=${dBig}, n=${nBig})`,
        note: `d satisfies (${e} × ${dBig}) mod ${phiBig} = 1`,
      },
      {
        index: 1,
        title: 'Hash Message (FNV-1a 32-bit)',
        formula: `h = H(message) mod ${nBig} = ${rawDigest} mod ${nBig}`,
        result: `Digest ${hashHex} → h = ${hashModN}`,
        note: 'Hashing compresses any length message into a fixed integer before signing.',
      },
      {
        index: 2,
        title: 'Sign With Private Key (d)',
        formula: `S = h^d mod n = ${hashModN}^${dBig} mod ${nBig}`,
        result: `Signature S = ${sigStr}`,
        note: 'Only the holder of private key d can produce a valid signature for this message.',
      },
      {
        index: 3,
        title: 'Quick Self-Verify Check (e)',
        formula: `h' = S^e mod n = ${sigStr}^${e} mod ${nBig}`,
        result: `Recovered h' = ${modPowBig(sigBig, eBig, nBig)} (matches h = ${hashModN})`,
        note: 'Any verifier with public key (e, n) can confirm authenticity and detect tampering.',
      },
    ];

    return {
      mode,
      message,
      p,
      q,
      e,
      n: Number(nBig),
      phi: Number(phiBig),
      d: Number(dBig),
      messageHashHex: hashHex,
      hashModN,
      signatureValue: sigStr,
      recoveredHash: hashModN,
      isAuthentic: true,
      outputText: sigStr,
      steps,
      isValid: true,
      validationMessage: null,
    };
  }

  // Verify mode: compare S^e mod n against H(m) mod n
  const cleanedSig = signatureInput.trim();
  if (!/^\d+$/.test(cleanedSig)) {
    return {
      mode,
      message,
      p,
      q,
      e,
      n: Number(nBig),
      phi: Number(phiBig),
      d: Number(dBig),
      messageHashHex: hashHex,
      hashModN,
      signatureValue: cleanedSig,
      recoveredHash: null,
      isAuthentic: null,
      outputText: '',
      steps: [],
      isValid: false,
      validationMessage: 'Enter a numeric RSA signature S (integer) to verify against the message.',
    };
  }

  const sigBig = BigInt(cleanedSig);
  const recoveredBig = modPowBig(sigBig, eBig, nBig);
  const isAuthentic = recoveredBig === hashModNBig;

  const steps: RsaSignatureStep[] = [
    {
      index: 0,
      title: 'Load Public Key (e, n)',
      formula: `n = ${p} × ${q} = ${nBig}`,
      result: `Public Key (e=${e}, n=${nBig})`,
      note: 'Verifier needs only the signer’s public key—never private key d.',
    },
    {
      index: 1,
      title: 'Compute Expected Digest',
      formula: `h = H(message) mod ${nBig} = ${rawDigest} mod ${nBig}`,
      result: `Digest ${hashHex} → h = ${hashModN}`,
      note: 'If even one character of the message changed, h changes completely.',
    },
    {
      index: 2,
      title: 'Verify Signature With Public Key',
      formula: `h' = S^e mod n = ${cleanedSig}^${e} mod ${nBig}`,
      result: `Recovered h' = ${recoveredBig.toString()}`,
      note: 'Raises signature S to public exponent e modulo n.',
    },
    {
      index: 3,
      title: 'Authenticity Verdict',
      formula: `Compare h' (${recoveredBig.toString()}) == h (${hashModN})`,
      result: isAuthentic ? 'VALID SIGNATURE' : 'INVALID / TAMPERED',
      note: isAuthentic
        ? 'Integrity & signer authenticity confirmed.'
        : 'Message or signature was altered, or signed with a different key.',
    },
  ];

  return {
    mode,
    message,
    p,
    q,
    e,
    n: Number(nBig),
    phi: Number(phiBig),
    d: Number(dBig),
    messageHashHex: hashHex,
    hashModN,
    signatureValue: cleanedSig,
    recoveredHash: Number(recoveredBig),
    isAuthentic,
    outputText: isAuthentic ? 'VALID' : 'INVALID',
    steps,
    isValid: true,
    validationMessage: null,
  };
}
