import React, { useState } from 'react';
import { Check, Code2, Copy } from 'lucide-react';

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
  'raise',
]);

const PYTHON_BUILTINS = new Set([
  'math',
  'secrets',
  'sorted',
  'enumerate',
  'len',
  'range',
  'list',
  'repr',
  'print',
  'ord',
  'chr',
  'int',
  'bytes',
  'format',
  'zip',
  'ValueError',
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

export function tokenizePythonLine(line: string): SyntaxToken[] {
  const tokens: SyntaxToken[] = [];
  let i = 0;
  let expectingFuncName = false;

  while (i < line.length) {
    const ch = line[i];

    if (ch === ' ' || ch === '\t') {
      let end = i + 1;
      while (end < line.length && (line[end] === ' ' || line[end] === '\t')) {
        end++;
      }
      tokens.push({ type: 'whitespace', value: line.slice(i, end) });
      i = end;
      continue;
    }

    if (ch === '#') {
      tokens.push({ type: 'comment', value: line.slice(i) });
      break;
    }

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

    if (/[0-9]/.test(ch)) {
      let end = i + 1;
      while (end < line.length && /[0-9xXa-fA-F.]/.test(line[end])) {
        end++;
      }
      tokens.push({ type: 'number', value: line.slice(i, end) });
      i = end;
      expectingFuncName = false;
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      let end = i + 1;
      while (end < line.length && /[A-Za-z0-9_]/.test(line[end])) {
        end++;
      }
      const word = line.slice(i, end);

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

    const twoChar = line.slice(i, i + 2);
    if (
      twoChar === '==' ||
      twoChar === '<=' ||
      twoChar === '>=' ||
      twoChar === '!=' ||
      twoChar === '+=' ||
      twoChar === '^='
    ) {
      tokens.push({ type: 'operator', value: twoChar });
      i += 2;
      expectingFuncName = false;
      continue;
    }

    if ('=+-*/%<>^'.includes(ch)) {
      tokens.push({ type: 'operator', value: ch });
      i += 1;
      expectingFuncName = false;
      continue;
    }

    tokens.push({ type: 'punctuation', value: ch });
    i += 1;
    expectingFuncName = false;
  }

  return tokens;
}

export interface PythonFunctionTab {
  id: string;
  label: string;
  range: [number, number] | null;
  explanation: string;
}

export interface LiveVariableRow {
  label: string;
  value: string;
  tone?: 'violet' | 'amber' | 'emerald' | 'dark';
}

interface PythonSyntaxCodeBlockProps {
  fileName: string;
  code: string;
  tabs: PythonFunctionTab[];
  subtitle: string;
  liveVariables: LiveVariableRow[];
  footerNote: string;
}

export function PythonSyntaxCodeBlock({
  fileName,
  code,
  tabs,
  subtitle,
  liveVariables,
  footerNote,
}: PythonSyntaxCodeBlockProps) {
  const [selectedTabId, setSelectedTabId] = useState<string>(tabs[0]?.id ?? 'all');
  const [copied, setCopied] = useState(false);

  const activeTab = tabs.find((t) => t.id === selectedTabId) ?? tabs[0];
  const lines = code.split('\n');
  const range = activeTab?.range ?? null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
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
            {subtitle}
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
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSelectedTabId(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-sm font-mono font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab?.id === tab.id
                ? 'bg-violet-600 text-white font-semibold shadow-xs'
                : 'bg-white border border-[#DFE3EF] text-slate-700 hover:text-slate-950 hover:border-violet-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab && (
        <p className="text-base text-slate-700 mb-6 bg-white border border-[#E2E5F0] rounded-2xl px-5 py-3.5 shadow-2xs leading-relaxed">
          {activeTab.explanation}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* VS Code-style Light Python Editor */}
        <div className="lg:col-span-8 min-w-0 rounded-2xl border border-[#DCE1EE] bg-white shadow-[0_14px_34px_-16px_rgba(15,23,42,0.10)] overflow-hidden flex flex-col">
          <div className="border-b border-[#E5E8F2] bg-[#F3F5FA] flex items-center justify-between gap-2 pr-3 sm:pr-4">
            <div className="flex items-center min-w-0">
              <div className="inline-flex items-center gap-2 bg-white border-r border-[#E5E8F2] px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-mono font-semibold text-slate-900 border-t-2 border-t-violet-600 min-w-0">
                <Code2 className="w-4 h-4 text-violet-600 shrink-0" />
                <span className="truncate">{fileName}</span>
              </div>
              <span className="hidden sm:inline-block px-3 text-xs font-mono text-slate-500 shrink-0">
                Python 3
              </span>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
              {lines.length} lines
            </span>
          </div>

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
              {liveVariables.map((item, idx) => {
                const valueColor =
                  item.tone === 'violet'
                    ? 'text-violet-700 font-semibold'
                    : item.tone === 'amber'
                      ? 'text-amber-700 font-semibold'
                      : item.tone === 'emerald'
                        ? 'text-emerald-700 font-semibold'
                        : 'text-slate-950 font-semibold';
                return (
                  <div
                    key={item.label}
                    className={
                      idx < liveVariables.length - 1
                        ? 'pb-3.5 border-b border-[#EAEDF6]'
                        : ''
                    }
                  >
                    <div className="text-slate-500 text-xs font-sans font-semibold mb-1">
                      {item.label}
                    </div>
                    <div className={`${valueColor} break-all`}>{item.value}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#EAEDF6] text-sm text-slate-600 leading-relaxed">
            {footerNote}
          </div>
        </div>
      </div>
    </section>
  );
}
