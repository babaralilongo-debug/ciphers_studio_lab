import React, { useState } from 'react';
import { Check, Code2, Copy } from 'lucide-react';
import type { DoubleColumnarTrace } from '../utils/doubleColumnarCipher';

export const PYTHON_REFERENCE_CODE = `import math


def get_order(key):
    indexed = sorted([(ch, i) for i, ch in enumerate(key)])
    order = [0] * len(key)
    for rank, (ch, orig_idx) in enumerate(indexed):
        order[orig_idx] = rank + 1
    return order


def encrypt_col(text, key, pad="_"):
    cols = len(key)
    rows = math.ceil(len(text) / cols)
    padded = text.ljust(rows * cols, pad)
    grid = [list(padded[r * cols : (r + 1) * cols]) for r in range(rows)]
    order = get_order(key)
    cipher = ""
    for rank in range(1, cols + 1):
        c_idx = order.index(rank)
        cipher += "".join(grid[r][c_idx] for r in range(rows))
    return cipher


def decrypt_col(cipher, key, pad="_", target_multiple=None):
    cols = len(key)
    n = len(cipher)
    rows = math.ceil(n / cols)
    full_cols = n % cols or cols
    order = get_order(key)
    col_lengths = [rows if c < full_cols else rows - 1 for c in range(cols)]

    grid = [[""] * cols for _ in range(rows)]
    pos = 0
    for rank in range(1, cols + 1):
        c_idx = order.index(rank)
        for r in range(col_lengths[c_idx]):
            grid[r][c_idx] = cipher[pos]
            pos += 1

    raw = "".join(grid[r][c] for r in range(rows) for c in range(cols) if grid[r][c])
    stripped = raw.rstrip(pad)
    if target_multiple and n % cols == 0:
        target_len = math.ceil(len(stripped) / target_multiple) * target_multiple
        if len(stripped) <= target_len <= n and n - target_len < cols:
            return raw[:target_len]
    return stripped


def double_encrypt(text, key1, key2, pad="_"):
    c1 = encrypt_col(text, key1, pad)
    return encrypt_col(c1, key2, pad)


def double_decrypt(cipher, key1, key2, pad="_"):
    c1 = decrypt_col(cipher, key2, pad, target_multiple=len(key1))
    return decrypt_col(c1, key1, pad)


if __name__ == "__main__":
    pt = "GEEKS FOR GEEKSGEEKS FOR WORDS"
    c2 = double_encrypt(pt, "HACK", "ZIP", "_")
    print("Ciphertext:", repr(c2))
    print("Plaintext: ", repr(double_decrypt(c2, "HACK", "ZIP", "_")))`;

type TokenType =
  | 'whitespace'
  | 'comment'
  | 'string'
  | 'keyword'
  | 'builtin'
  | 'functionDef'
  | 'functionCall'
  | 'number'
  | 'operator'
  | 'punctuation'
  | 'identifier';

interface SyntaxToken {
  type: TokenType;
  value: string;
}

const PYTHON_KEYWORDS = new Set([
  'import',
  'from',
  'as',
  'def',
  'return',
  'for',
  'in',
  'if',
  'elif',
  'else',
  'and',
  'or',
  'not',
  'while',
  'break',
  'continue',
  'pass',
]);

const PYTHON_BUILTINS = new Set([
  'math',
  'sorted',
  'enumerate',
  'len',
  'range',
  'list',
  'repr',
  'print',
  'None',
  'True',
  'False',
  '__name__',
]);

const TOKEN_CLASSES: Record<TokenType, string> = {
  whitespace: '',
  comment: 'text-[#008000] italic',
  string: 'text-[#C41A16]',
  keyword: 'text-[#AF00DB] font-medium',
  builtin: 'text-[#0070C1] font-medium',
  functionDef: 'text-[#9C6500] font-semibold',
  functionCall: 'text-[#795E26] font-medium',
  number: 'text-[#098658] font-medium',
  operator: 'text-[#0451A5]',
  punctuation: 'text-[#475569]',
  identifier: 'text-[#001080]',
};

function tokenizePythonLine(line: string): SyntaxToken[] {
  const tokens: SyntaxToken[] = [];
  let i = 0;
  let expectingFuncName = false;

  while (i < line.length) {
    const ch = line[i];

    // Whitespace
    if (ch === ' ' || ch === '\t') {
      let end = i + 1;
      while (end < line.length && (line[end] === ' ' || line[end] === '\t')) {
        end++;
      }
      tokens.push({ type: 'whitespace', value: line.slice(i, end) });
      i = end;
      continue;
    }

    // Comment
    if (ch === '#') {
      tokens.push({ type: 'comment', value: line.slice(i) });
      break;
    }

    // String literal ('...' or "...")
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let end = i + 1;
      while (end < line.length) {
        if (line[end] === '\\' && end + 1 < line.length) {
          end += 2;
          continue;
        }
        if (line[end] === quote) {
          end++;
          break;
        }
        end++;
      }
      tokens.push({ type: 'string', value: line.slice(i, end) });
      i = end;
      expectingFuncName = false;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      let end = i + 1;
      while (end < line.length && /[0-9.]/.test(line[end])) {
        end++;
      }
      tokens.push({ type: 'number', value: line.slice(i, end) });
      i = end;
      expectingFuncName = false;
      continue;
    }

    // Identifiers / Keywords / Builtins / Function Names
    if (/[A-Za-z_]/.test(ch)) {
      let end = i + 1;
      while (end < line.length && /[A-Za-z0-9_]/.test(line[end])) {
        end++;
      }
      const word = line.slice(i, end);

      // Look ahead for '(' to detect function/method calls
      let lookahead = end;
      while (lookahead < line.length && line[lookahead] === ' ') {
        lookahead++;
      }
      const isCall = line[lookahead] === '(';

      if (expectingFuncName) {
        tokens.push({ type: 'functionDef', value: word });
        expectingFuncName = false;
      } else if (PYTHON_KEYWORDS.has(word)) {
        tokens.push({ type: 'keyword', value: word });
        if (word === 'def') {
          expectingFuncName = true;
        }
      } else if (PYTHON_BUILTINS.has(word)) {
        tokens.push({ type: 'builtin', value: word });
      } else if (isCall) {
        tokens.push({ type: 'functionCall', value: word });
      } else {
        tokens.push({ type: 'identifier', value: word });
      }

      i = end;
      continue;
    }

    // Multi-char operators
    const twoChar = line.slice(i, i + 2);
    if (twoChar === '==' || twoChar === '<=' || twoChar === '>=' || twoChar === '!=' || twoChar === '+=') {
      tokens.push({ type: 'operator', value: twoChar });
      i += 2;
      expectingFuncName = false;
      continue;
    }

    // Single-char operators
    if ('=+-*/%<>'.includes(ch)) {
      tokens.push({ type: 'operator', value: ch });
      i += 1;
      expectingFuncName = false;
      continue;
    }

    // Punctuation & delimiters
    tokens.push({ type: 'punctuation', value: ch });
    i += 1;
    expectingFuncName = false;
  }

  return tokens;
}

type FunctionFilter =
  | 'all'
  | 'get_order'
  | 'encrypt_col'
  | 'decrypt_col'
  | 'double';

const LINE_RANGES: Record<FunctionFilter, [number, number] | null> = {
  all: null,
  get_order: [4, 9],
  encrypt_col: [12, 22],
  decrypt_col: [25, 47],
  double: [50, 57],
};

const FUNCTION_EXPLANATIONS: Record<FunctionFilter, string> = {
  all: 'Complete Double Columnar module preserving spaces, using "_" padding, ranking keys 1..cols with get_order(), and accurately reversing Round 2 and Round 1.',
  get_order:
    'Pairs each key character with its column index, sorts alphabetically with left-to-right tie-breaking, and assigns 1-based ranks (e.g. HACK -> [3, 1, 2, 4]).',
  encrypt_col:
    'Preserves spaces in the plaintext, pads trailing empty cells with pad ("_"), fills rows left-to-right, and reads columns top-to-bottom in rank order 1..cols.',
  decrypt_col:
    'Fills columns in rank order 1..cols, reads row-by-row, and trims only the padding added in that round (keeping Round 1 rectangle length intact for Round 2).',
  double:
    'Encryption applies Key 1 then Key 2; decryption reverses the order by undoing Key 2 first (preserving Key 1 multiple) and then undoing Key 1.',
};

interface PythonCodePanelProps {
  trace: DoubleColumnarTrace;
}

export function PythonCodePanel({ trace }: PythonCodePanelProps) {
  const [selectedFn, setSelectedFn] = useState<FunctionFilter>('all');
  const [copied, setCopied] = useState(false);

  const lines = PYTHON_REFERENCE_CODE.split('\n');
  const range = LINE_RANGES[selectedFn];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PYTHON_REFERENCE_CODE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard permissions are restricted
    }
  };

  return (
    <section id="python-reference" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight">
            Python Reference &amp; Live Variable Trace
          </h2>
          <p className="mt-2 text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
            Inspect the exact Python implementation preserving spaces and &lsquo;_&rsquo; padding, synchronized live with your workbench inputs.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-xl border border-[#DFE3EF] bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-violet-300 hover:bg-violet-50/40 shadow-2xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Copied Python Code</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-violet-600" />
              <span>Copy Python Code</span>
            </>
          )}
        </button>
      </div>

      {/* Function Focus Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {[
          { id: 'all' as const, label: 'All Functions' },
          { id: 'get_order' as const, label: 'get_order()' },
          { id: 'encrypt_col' as const, label: 'encrypt_col()' },
          { id: 'decrypt_col' as const, label: 'decrypt_col()' },
          { id: 'double' as const, label: 'double_encrypt / decrypt' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSelectedFn(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-sm font-mono font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedFn === tab.id
                ? 'bg-violet-600 text-white font-semibold shadow-xs'
                : 'bg-white border border-[#DFE3EF] text-slate-700 hover:text-slate-950 hover:border-violet-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <p className="text-base text-slate-700 mb-6 bg-white border border-[#E2E5F0] rounded-2xl px-5 py-3.5 shadow-2xs leading-relaxed">
        {FUNCTION_EXPLANATIONS[selectedFn]}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* VS Code-style Light Python Editor */}
        <div className="lg:col-span-8 min-w-0 rounded-2xl border border-[#DCE1EE] bg-white shadow-[0_14px_34px_-16px_rgba(15,23,42,0.10)] overflow-hidden flex flex-col">
          {/* VS Code Tab Bar */}
          <div className="border-b border-[#E5E8F2] bg-[#F3F5FA] flex items-center justify-between gap-2 pr-3 sm:pr-4">
            <div className="flex items-center min-w-0">
              <div className="inline-flex items-center gap-2 bg-white border-r border-[#E5E8F2] px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-mono font-semibold text-slate-900 border-t-2 border-t-violet-600 min-w-0">
                <Code2 className="w-4 h-4 text-violet-600 shrink-0" />
                <span className="truncate">double_columnar_cipher.py</span>
              </div>
              <span className="hidden sm:inline-block px-3 text-xs font-mono text-slate-500 shrink-0">
                Python 3
              </span>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
              {lines.length} lines
            </span>
          </div>

          {/* Syntax Highlighted Lines */}
          <div className="overflow-x-auto overflow-y-auto max-h-[580px] py-4 text-sm leading-7 font-mono bg-white">
            {lines.map((line, index) => {
              const lineNum = index + 1;
              const isHighlighted =
                range !== null && lineNum >= range[0] && lineNum <= range[1];
              const isDimmed = range !== null && !isHighlighted;
              const tokens = tokenizePythonLine(line);

              return (
                <div
                  key={lineNum}
                  className={`flex px-3 sm:px-4 transition-colors ${
                    isHighlighted
                      ? 'bg-violet-50/90'
                      : isDimmed
                        ? 'opacity-40'
                        : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <span
                    className={`w-9 shrink-0 select-none text-right pr-4 tabular-nums ${
                      isHighlighted ? 'text-violet-600 font-semibold' : 'text-slate-400'
                    }`}
                  >
                    {lineNum}
                  </span>
                  <span className="whitespace-pre">
                    {tokens.length === 0 ? (
                      ' '
                    ) : (
                      tokens.map((token, tIdx) => (
                        <span key={tIdx} className={TOKEN_CLASSES[token.type]}>
                          {token.value}
                        </span>
                      ))
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Variable Inspector */}
        <div className="lg:col-span-4 min-w-0 rounded-2xl border border-[#E2E5F0] bg-white p-5 sm:p-6 shadow-[0_14px_34px_-16px_rgba(15,23,42,0.10)] flex flex-col justify-between gap-5">
          <div>
            <h3 className="font-display text-xl font-semibold text-slate-950 mb-1">
              Live Runtime State
            </h3>
            <p className="text-sm text-slate-500 mb-5">
              Exact Python values mirrored from your active workbench input and keys.
            </p>

            <div className="space-y-4 font-mono text-sm">
              <div className="pb-3.5 border-b border-[#EAEDF6]">
                <div className="text-slate-500 text-xs font-sans font-semibold mb-1">
                  Active Function Call
                </div>
                <div className="text-violet-700 font-semibold break-all">
                  {trace.mode === 'encrypt'
                    ? `double_encrypt(pt, "${trace.key1}", "${trace.key2}", "${trace.padChar}")`
                    : `double_decrypt(c2, "${trace.key1}", "${trace.key2}", "${trace.padChar}")`}
                </div>
              </div>

              <div className="pb-3.5 border-b border-[#EAEDF6]">
                <div className="text-slate-500 text-xs font-sans font-semibold mb-1">
                  Input String (spaces preserved)
                </div>
                <div className="text-slate-900 break-all">
                  {JSON.stringify(trace.rawInput)}{' '}
                  <span className="text-slate-500">({trace.rawInput.length} chars)</span>
                </div>
              </div>

              <div className="pb-3.5 border-b border-[#EAEDF6]">
                <div className="text-amber-700 font-semibold mb-1">
                  Round 1 ({trace.mode === 'encrypt' ? `key1="${trace.pass1.keyDisplay}"` : `key2="${trace.pass1.keyDisplay}"`})
                </div>
                <div className="space-y-1 text-slate-700 tabular-nums">
                  <div>
                    rows = {trace.pass1.rows}, cols = {trace.pass1.cols}
                  </div>
                  <div>order = [{trace.pass1.orderRanks.join(', ')}]</div>
                  <div className="text-violet-700 break-all">
                    c1 = {JSON.stringify(trace.intermediateText)} ({trace.intermediateText.length})
                  </div>
                </div>
              </div>

              <div>
                <div className="text-emerald-700 font-semibold mb-1">
                  Round 2 ({trace.mode === 'encrypt' ? `key2="${trace.pass2.keyDisplay}"` : `key1="${trace.pass2.keyDisplay}"`})
                </div>
                <div className="space-y-1 text-slate-700 tabular-nums">
                  <div>
                    rows = {trace.pass2.rows}, cols = {trace.pass2.cols}
                  </div>
                  <div>order = [{trace.pass2.orderRanks.join(', ')}]</div>
                  <div className="text-slate-950 font-semibold break-all">
                    result = {JSON.stringify(trace.finalOutput)} ({trace.finalOutput.length})
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EAEDF6] text-sm text-slate-600 leading-relaxed">
            Spaces are counted as full characters in every row and column, and trailing{' '}
            <span className="font-mono text-slate-900 font-semibold">&lsquo;{trace.padChar}&rsquo;</span>{' '}
            padding is stripped cleanly on decryption.
          </div>
        </div>
      </div>
    </section>
  );
}
