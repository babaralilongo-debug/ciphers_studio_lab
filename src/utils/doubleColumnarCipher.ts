export type CipherMode = 'encrypt' | 'decrypt';

export interface KeyColumnMeta {
  colIndex: number;
  char: string;
  readOrderRank: number; // 1-based rank in alphabetical order (matches get_order(key))
}

export interface MatrixCell {
  row: number;
  col: number;
  char: string;
  isPadding: boolean;
  isEmptyRagged: boolean;
  sequenceWriteIndex: number;
  sequenceReadIndex: number;
}

export interface ColumnarPassTrace {
  passNumber: 1 | 2;
  operation: CipherMode;
  key: string;
  keyDisplay: string;
  cols: number;
  rows: number;
  fullCols: number;
  inputText: string;
  paddedInput: string;
  padCount: number;
  padChar: string;
  /** order[orig_idx] = 1-based rank (matches Python get_order(key), e.g. HACK -> [3, 1, 2, 4]) */
  orderRanks: number[];
  /** 0-based column indices in the order they are read/filled (e.g. HACK -> [1, 2, 0, 3]) */
  readSequence: number[];
  keyColumns: KeyColumnMeta[];
  colLengths: number[];
  grid: MatrixCell[][];
  columnSlices: { colIndex: number; rank: number; keyChar: string; text: string }[];
  rawOutput: string;
  output: string;
  trimmedPadCount: number;
}

export interface DoubleColumnarTrace {
  mode: CipherMode;
  rawInput: string;
  key1: string;
  key2: string;
  padChar: string;
  pass1: ColumnarPassTrace;
  pass2: ColumnarPassTrace;
  intermediateText: string;
  rawDecryptedText: string;
  finalOutput: string;
  isValid: boolean;
  validationMessage: string | null;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Exact TypeScript equivalent of Python `get_order(key)`:
 * indexed = sorted([(ch, i) for i, ch in enumerate(key)])
 * order = [0] * len(key)
 * for rank, (ch, orig_idx) in enumerate(indexed):
 *     order[orig_idx] = rank + 1
 * return order
 */
export function getKeyOrderRanks(key: string): number[] {
  const chars = Array.from(key);
  const indexed = chars.map((ch, i) => ({ ch, i }));
  indexed.sort((a, b) => {
    if (a.ch < b.ch) return -1;
    if (a.ch > b.ch) return 1;
    return a.i - b.i;
  });
  const order = new Array<number>(chars.length).fill(0);
  indexed.forEach((item, rank) => {
    order[item.i] = rank + 1;
  });
  return order;
}

/**
 * Returns 0-based column indices sorted by rank 1..cols (for reading/filling columns).
 */
export function getColumnReadSequence(key: string): number[] {
  const order = getKeyOrderRanks(key);
  const seq: number[] = [];
  for (let rank = 1; rank <= order.length; rank++) {
    seq.push(order.indexOf(rank));
  }
  return seq;
}

export function getKeyColumnsMeta(key: string): KeyColumnMeta[] {
  const order = getKeyOrderRanks(key);
  return Array.from(key).map((char, colIndex) => ({
    colIndex,
    char,
    readOrderRank: order[colIndex],
  }));
}

export function columnarEncryptWithTrace(
  text: string,
  key: string,
  padChar = '_',
  passNumber: 1 | 2 = 1
): ColumnarPassTrace {
  const normalizedPad = padChar.length > 0 ? padChar[0] : '_';
  const cols = key.length;
  const orderRanks = getKeyOrderRanks(key);
  const readSequence = getColumnReadSequence(key);
  const keyColumns = getKeyColumnsMeta(key);

  if (cols === 0 || text.length === 0) {
    return {
      passNumber,
      operation: 'encrypt',
      key,
      keyDisplay: key,
      cols,
      rows: 0,
      fullCols: cols,
      inputText: text,
      paddedInput: text,
      padCount: 0,
      padChar: normalizedPad,
      orderRanks,
      readSequence,
      keyColumns,
      colLengths: new Array(cols).fill(0),
      grid: [],
      columnSlices: [],
      rawOutput: text,
      output: text,
      trimmedPadCount: 0,
    };
  }

  const rows = Math.ceil(text.length / cols);
  const totalCells = rows * cols;
  const padCount = totalCells - text.length;
  const padded = text.padEnd(totalCells, normalizedPad);

  const readOrderLookup = new Map<string, number>();
  let readSeq = 0;
  for (const colIdx of readSequence) {
    for (let r = 0; r < rows; r++) {
      readOrderLookup.set(`${r}:${colIdx}`, readSeq++);
    }
  }

  const grid: MatrixCell[][] = [];
  for (let r = 0; r < rows; r++) {
    const rowCells: MatrixCell[] = [];
    for (let c = 0; c < cols; c++) {
      const writeIdx = r * cols + c;
      rowCells.push({
        row: r,
        col: c,
        char: padded[writeIdx],
        isPadding: writeIdx >= text.length,
        isEmptyRagged: false,
        sequenceWriteIndex: writeIdx,
        sequenceReadIndex: readOrderLookup.get(`${r}:${c}`) ?? 0,
      });
    }
    grid.push(rowCells);
  }

  const columnSlices = readSequence.map((colIdx, idx) => {
    let slice = '';
    for (let r = 0; r < rows; r++) {
      slice += grid[r][colIdx].char;
    }
    return {
      colIndex: colIdx,
      rank: idx + 1,
      keyChar: key[colIdx],
      text: slice,
    };
  });

  const output = columnSlices.map((s) => s.text).join('');

  return {
    passNumber,
    operation: 'encrypt',
    key,
    keyDisplay: key,
    cols,
    rows,
    fullCols: cols,
    inputText: text,
    paddedInput: padded,
    padCount,
    padChar: normalizedPad,
    orderRanks,
    readSequence,
    keyColumns,
    colLengths: new Array(cols).fill(rows),
    grid,
    columnSlices,
    rawOutput: output,
    output,
    trimmedPadCount: 0,
  };
}

export function columnarDecryptWithTrace(
  ciphertext: string,
  key: string,
  padChar = '_',
  passNumber: 1 | 2 = 1,
  targetMultipleForTrim?: number
): ColumnarPassTrace {
  const normalizedPad = padChar.length > 0 ? padChar[0] : '_';
  const cols = key.length;
  const orderRanks = getKeyOrderRanks(key);
  const readSequence = getColumnReadSequence(key);
  const keyColumns = getKeyColumnsMeta(key);

  if (cols === 0 || ciphertext.length === 0) {
    return {
      passNumber,
      operation: 'decrypt',
      key,
      keyDisplay: key,
      cols,
      rows: 0,
      fullCols: cols,
      inputText: ciphertext,
      paddedInput: ciphertext,
      padCount: 0,
      padChar: normalizedPad,
      orderRanks,
      readSequence,
      keyColumns,
      colLengths: new Array(cols).fill(0),
      grid: [],
      columnSlices: [],
      rawOutput: ciphertext,
      output: ciphertext,
      trimmedPadCount: 0,
    };
  }

  const n = ciphertext.length;
  const rows = Math.ceil(n / cols);
  let fullCols = n % cols;
  if (fullCols === 0) {
    fullCols = cols;
  }

  const colLengths: number[] = Array.from({ length: cols }, (_, colIdx) =>
    colIdx < fullCols ? rows : rows - 1
  );

  const grid: MatrixCell[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      row: r,
      col: c,
      char: '',
      isPadding: false,
      isEmptyRagged: r >= colLengths[c],
      sequenceWriteIndex: -1,
      sequenceReadIndex: -1,
    }))
  );

  let pos = 0;
  const columnSlices: { colIndex: number; rank: number; keyChar: string; text: string }[] = [];

  readSequence.forEach((colIdx, rankIdx) => {
    const length = colLengths[colIdx];
    let sliceText = '';
    for (let r = 0; r < length; r++) {
      const ch = ciphertext[pos];
      grid[r][colIdx].char = ch;
      grid[r][colIdx].sequenceWriteIndex = pos;
      sliceText += ch;
      pos += 1;
    }
    columnSlices.push({
      colIndex: colIdx,
      rank: rankIdx + 1,
      keyChar: key[colIdx],
      text: sliceText,
    });
  });

  // Read row-by-row
  let readSeq = 0;
  let rawOutput = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!grid[r][c].isEmptyRagged) {
        grid[r][c].sequenceReadIndex = readSeq++;
        rawOutput += grid[r][c].char;
      }
    }
  }

  // Strip trailing padding characters accurately:
  // - In Pass 1 of Double Columnar Decryption (targetMultipleForTrim = len(key1)),
  //   Pass 2 Encryption only added 0 <= pad2 < len(key2) padChars to make C1 divisible by len(key2).
  //   So we restore the exact C1 length (smallest multiple of targetMultipleForTrim >= strippedLength)
  //   without eating a legitimate trailing padChar that belonged to C1's rectangle.
  // - In Pass 2 (or standalone), strip all trailing padChars.
  const trailingPadRegex = new RegExp(`${escapeRegExp(normalizedPad)}+$`);
  const stripped = rawOutput.replace(trailingPadRegex, '');

  let output = stripped;
  if (targetMultipleForTrim && targetMultipleForTrim > 0 && n % cols === 0) {
    const minTargetLen = Math.ceil(stripped.length / targetMultipleForTrim) * targetMultipleForTrim;
    if (
      minTargetLen >= stripped.length &&
      minTargetLen <= rawOutput.length &&
      rawOutput.length - minTargetLen < cols
    ) {
      output = rawOutput.slice(0, minTargetLen);
    }
  }

  const trimmedPadCount = rawOutput.length - output.length;

  // Mark trimmed trailing padding cells in the grid for clear visual feedback
  let remainingToMark = trimmedPadCount;
  for (let r = rows - 1; r >= 0 && remainingToMark > 0; r--) {
    for (let c = cols - 1; c >= 0 && remainingToMark > 0; c--) {
      if (!grid[r][c].isEmptyRagged && grid[r][c].char === normalizedPad) {
        grid[r][c].isPadding = true;
        remainingToMark--;
      }
    }
  }

  return {
    passNumber,
    operation: 'decrypt',
    key,
    keyDisplay: key,
    cols,
    rows,
    fullCols,
    inputText: ciphertext,
    paddedInput: ciphertext,
    padCount: 0,
    padChar: normalizedPad,
    orderRanks,
    readSequence,
    keyColumns,
    colLengths,
    grid,
    columnSlices,
    rawOutput,
    output,
    trimmedPadCount,
  };
}

export function doubleColumnarEncrypt(
  text: string,
  key1: string,
  key2: string,
  padChar = '_'
): string {
  const pass1 = columnarEncryptWithTrace(text, key1, padChar, 1);
  const pass2 = columnarEncryptWithTrace(pass1.output, key2, padChar, 2);
  return pass2.output;
}

export function doubleColumnarDecrypt(
  ciphertext: string,
  key1: string,
  key2: string,
  padChar = '_'
): string {
  const pass1 = columnarDecryptWithTrace(ciphertext, key2, padChar, 1, key1.length);
  const pass2 = columnarDecryptWithTrace(pass1.output, key1, padChar, 2);
  return pass2.output;
}

export function runDoubleColumnarTrace(
  mode: CipherMode,
  inputText: string,
  key1: string,
  key2: string,
  padChar = '_'
): DoubleColumnarTrace {
  const normalizedPad = padChar.length > 0 ? padChar[0] : '_';

  let validationMessage: string | null = null;
  if (key1.length === 0 || key2.length === 0) {
    validationMessage = 'Enter both Key 1 and Key 2 to construct the transposition matrices.';
  } else if (inputText.length === 0) {
    validationMessage =
      mode === 'encrypt'
        ? 'Enter plaintext to begin Double Columnar encryption.'
        : 'Enter ciphertext to begin Double Columnar decryption.';
  }

  if (mode === 'encrypt') {
    const pass1 = columnarEncryptWithTrace(inputText, key1, normalizedPad, 1);
    const pass2 = columnarEncryptWithTrace(pass1.output, key2, normalizedPad, 2);
    return {
      mode,
      rawInput: inputText,
      key1,
      key2,
      padChar: normalizedPad,
      pass1,
      pass2,
      intermediateText: pass1.output,
      rawDecryptedText: pass2.rawOutput,
      finalOutput: pass2.output,
      isValid: key1.length > 0 && key2.length > 0 && inputText.length > 0,
      validationMessage,
    };
  }

  // Decrypt reverses key order: Key 2 first (preserving Key 1 rectangle multiple), then Key 1
  const pass1 = columnarDecryptWithTrace(inputText, key2, normalizedPad, 1, key1.length);
  const pass2 = columnarDecryptWithTrace(pass1.output, key1, normalizedPad, 2);
  return {
    mode,
    rawInput: inputText,
    key1,
    key2,
    padChar: normalizedPad,
    pass1,
    pass2,
    intermediateText: pass1.output,
    rawDecryptedText: pass2.rawOutput,
    finalOutput: pass2.output,
    isValid: key1.length > 0 && key2.length > 0 && inputText.length > 0,
    validationMessage,
  };
}
