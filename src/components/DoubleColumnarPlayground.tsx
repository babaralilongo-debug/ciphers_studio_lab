import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Eraser,
  KeyRound,
  Lock,
  Menu,
  ShieldCheck,
  Unlock,
  X,
} from 'lucide-react';
import {
  getKeyOrderRanks,
  runDoubleColumnarTrace,
  type CipherMode,
} from '../utils/doubleColumnarCipher';
import { CipherKnowledgeSections } from './CipherKnowledgeSections';
import { GroupCreditsFooter } from './GroupCreditsFooter';
import { MatrixVisualizer, type PlaybackState } from './MatrixVisualizer';
import { PracticeChallenges } from './PracticeChallenges';
import { PythonCodePanel } from './PythonCodePanel';

const PRESETS = [
  {
    id: 'geeks',
    label: 'Geeks Dispatch',
    subtitle: '30 chars · Keys HACK / ZIP',
    text: 'GEEKS FOR GEEKSGEEKS FOR WORDS',
    key1: 'HACK',
    key2: 'ZIP',
    padChar: '_',
  },
  {
    id: 'attack',
    label: 'Attack at Dawn',
    subtitle: '14 chars · Keys ZEBRA / MANGO',
    text: 'ATTACK AT DAWN',
    key1: 'ZEBRA',
    key2: 'MANGO',
    padChar: '_',
  },
  {
    id: 'crypto',
    label: 'Cryptography Lab',
    subtitle: '29 chars · Keys MATRIX / VECTOR',
    text: 'DOUBLE COLUMNAR TRANSPOSITION',
    key1: 'MATRIX',
    key2: 'VECTOR',
    padChar: '_',
  },
];

interface DoubleColumnarPlaygroundProps {
  onBackHome: () => void;
}

export function DoubleColumnarPlayground({ onBackHome }: DoubleColumnarPlaygroundProps) {
  const [mode, setMode] = useState<CipherMode>('encrypt');
  const [inputText, setInputText] = useState<string>('GEEKS FOR GEEKSGEEKS FOR WORDS');
  const [key1, setKey1] = useState<string>('HACK');
  const [key2, setKey2] = useState<string>('ZIP');
  const [padChar, setPadChar] = useState<string>('_');
  const [copiedOutput, setCopiedOutput] = useState<boolean>(false);
  const [actionFlash, setActionFlash] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [playback, setPlayback] = useState<PlaybackState>({
    isPlaying: false,
    stepIndex: -1,
    speedMs: 650,
  });

  const trace = useMemo(
    () => runDoubleColumnarTrace(mode, inputText, key1, key2, padChar),
    [mode, inputText, key1, key2, padChar]
  );

  const totalSteps = trace.pass1.cols + trace.pass2.cols;

  useEffect(() => {
    if (!playback.isPlaying || !trace.isValid || totalSteps === 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setPlayback((prev) => {
        const nextStep = prev.stepIndex < 0 ? 0 : prev.stepIndex + 1;
        if (nextStep >= totalSteps) {
          return { ...prev, isPlaying: false, stepIndex: totalSteps - 1 };
        }
        return { ...prev, stepIndex: nextStep };
      });
    }, playback.speedMs);

    return () => window.clearInterval(timer);
  }, [playback.isPlaying, playback.speedMs, trace.isValid, totalSteps]);

  const stopPlaybackToOverview = () => {
    setPlayback((prev) => ({ ...prev, isPlaying: false, stepIndex: -1 }));
  };

  const applyPreset = (preset: (typeof PRESETS)[number], scrollToBench = false) => {
    setMode('encrypt');
    setInputText(preset.text);
    setKey1(preset.key1);
    setKey2(preset.key2);
    setPadChar(preset.padChar);
    stopPlaybackToOverview();
    if (scrollToBench) {
      document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLoadClassicExample = () => {
    applyPreset(PRESETS[0], true);
    setMobileMenuOpen(false);
  };

  const handleModeSwitch = (nextMode: CipherMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    stopPlaybackToOverview();
  };

  const handleSwapOutputToInput = () => {
    if (!trace.finalOutput) return;
    const nextMode: CipherMode = mode === 'encrypt' ? 'decrypt' : 'encrypt';
    setInputText(trace.finalOutput);
    setMode(nextMode);
    stopPlaybackToOverview();
    setActionFlash(
      nextMode === 'decrypt'
        ? 'Loaded ciphertext into input for decryption'
        : 'Loaded plaintext into input for encryption'
    );
    window.setTimeout(() => setActionFlash(null), 2200);
  };

  const handleSwapKeys = () => {
    const prevKey1 = key1;
    setKey1(key2);
    setKey2(prevKey1);
    stopPlaybackToOverview();
  };

  const handlePrimaryExecute = () => {
    if (!trace.isValid || totalSteps === 0) return;
    setPlayback((prev) => ({
      ...prev,
      isPlaying: true,
      stepIndex: 0,
    }));
  };

  const handleCopyOutput = async () => {
    if (!trace.finalOutput) return;
    try {
      await navigator.clipboard.writeText(trace.finalOutput);
      setCopiedOutput(true);
      window.setTimeout(() => setCopiedOutput(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const key1Ranks = useMemo(() => getKeyOrderRanks(key1), [key1]);
  const key2Ranks = useMemo(() => getKeyOrderRanks(key2), [key2]);

  const activePresetId =
    PRESETS.find(
      (p) => p.text === inputText && p.key1 === key1 && p.key2 === key2
    )?.id ?? null;

  return (
    <div className="min-h-screen bg-[#F4F5F9] text-slate-900 flex flex-col text-base">
      {/* Responsive Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E2E5F0] bg-white/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-2 sm:gap-6">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE0ED] bg-[#F8F9FC] px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-violet-700 hover:border-violet-300 hover:bg-violet-50/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="sm:hidden">Ciphers</span>
              <span className="hidden sm:inline">All Ciphers</span>
            </button>

            <a
              href="#top"
              className="font-display text-base sm:text-xl font-bold tracking-tight text-slate-950 whitespace-nowrap truncate"
            >
              Double Columnar Lab
            </a>
          </div>

          <nav className="hidden lg:flex items-center gap-1.5 text-[15px] font-medium text-slate-600">
            <a
              href="#workbench"
              className="px-3 py-2 rounded-xl hover:text-violet-700 hover:bg-violet-50/80 transition-colors whitespace-nowrap shrink-0"
            >
              Workbench
            </a>
            <a
              href="#guide"
              className="px-3 py-2 rounded-xl hover:text-violet-700 hover:bg-violet-50/80 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#python-reference"
              className="px-3 py-2 rounded-xl hover:text-violet-700 hover:bg-violet-50/80 transition-colors whitespace-nowrap shrink-0"
            >
              Python Code
            </a>
            <a
              href="#theory-and-attacks"
              className="px-3 py-2 rounded-xl hover:text-violet-700 hover:bg-violet-50/80 transition-colors whitespace-nowrap shrink-0"
            >
              Theory &amp; Attacks
            </a>
            <a
              href="#challenges"
              className="px-3 py-2 rounded-xl hover:text-violet-700 hover:bg-violet-50/80 transition-colors whitespace-nowrap shrink-0"
            >
              Challenges
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleLoadClassicExample}
              className="hidden sm:inline-flex px-4 sm:px-5 py-2.5 rounded-full bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
            >
              Load Geeks Example
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E2E5F0] bg-[#F8F9FC] text-slate-700 hover:text-slate-950 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E2E5F0] bg-white px-4 py-3 space-y-1">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onBackHome();
              }}
              className="w-full text-left flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-base font-semibold text-violet-700 hover:bg-violet-50 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Cipher Hub (Home)</span>
            </button>
            {[
              { href: '#workbench', label: 'Workbench' },
              { href: '#guide', label: 'How It Works' },
              { href: '#python-reference', label: 'Python Code' },
              { href: '#theory-and-attacks', label: 'Theory & Attacks' },
              { href: '#challenges', label: 'Challenges' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3.5 py-2.5 text-base font-medium text-slate-700 hover:bg-[#F4F5F9] hover:text-slate-950"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleLoadClassicExample}
                className="w-full px-4 py-2.5 rounded-full bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 transition-colors cursor-pointer"
              >
                Load Geeks Example
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section
        id="top"
        className="border-b border-[#E2E5F0] bg-gradient-to-b from-white via-[#F6F5FC] to-[#F4F5F9]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Hero Left */}
            <div className="lg:col-span-7 min-w-0 space-y-5 sm:space-y-6">
              <p className="text-xs sm:text-sm font-medium text-violet-700 tracking-wide">
                Classical Transposition Cryptography · Dual-Key Learning Lab
              </p>

              <h1 className="font-display text-[30px] sm:text-5xl lg:text-[56px] font-bold text-slate-950 tracking-tight leading-[1.15] sm:leading-[1.12] [text-wrap:balance]">
                Master{' '}
                <span className="inline-flex items-center align-middle mx-0.5 text-violet-600">
                  <Lock className="w-6 h-6 sm:w-10 sm:h-10" />
                </span>{' '}
                <span className="text-violet-700">Double Columnar</span>{' '}
                Transposition{' '}
                <span className="inline-flex items-center align-middle mx-0.5 text-emerald-600">
                  <KeyRound className="w-6 h-6 sm:w-10 sm:h-10" />
                </span>{' '}
                Step by Step
              </h1>

              <p className="text-base sm:text-xl text-slate-600 leading-relaxed max-w-2xl">
                Enter any plaintext or ciphertext with spaces preserved, choose your two encryption keys, and watch characters permute across both rectangular grids in real time.
              </p>

              <div className="flex flex-wrap items-center gap-3 sm:gap-3.5 pt-1">
                <a
                  href="#workbench"
                  className="inline-flex items-center gap-2 rounded-full bg-violet-600 px-5 sm:px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-violet-700 shadow-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Start Encrypting &amp; Decrypting</span>
                  <ArrowDownRight className="w-4 h-4" />
                </a>

                <a
                  href="#python-reference"
                  className="inline-flex items-center gap-2 rounded-full border border-[#DCE0ED] bg-white px-5 sm:px-6 py-3 text-sm sm:text-base font-semibold text-slate-800 hover:border-violet-300 hover:bg-violet-50/40 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Inspect Python Code</span>
                  <ArrowRight className="w-4 h-4 text-slate-500" />
                </a>
              </div>
            </div>

            {/* Hero Right: Interactive Preset & Live Summary Card */}
            <div className="lg:col-span-5 min-w-0">
              <div className="rounded-3xl border border-[#E2E5F0] bg-white p-5 sm:p-6 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.12)] space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4 pb-4 border-b border-[#EAEDF6]">
                  <div>
                    <div className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tabular-nums">
                      {trace.isValid ? `${trace.rawInput.length} → ${trace.finalOutput.length}` : '0 chars'}
                    </div>
                    <div className="text-sm font-medium text-slate-500 mt-1">
                      Active character pipeline ·{' '}
                      <span className="font-mono text-slate-800">
                        {mode === 'encrypt' ? 'Encrypting' : 'Decrypting'}
                      </span>
                    </div>
                  </div>
                  <div className="text-left sm:text-right font-mono text-sm tabular-nums">
                    <div className="text-amber-700 font-semibold">Key 1: {key1 || '—'}</div>
                    <div className="text-emerald-700 font-semibold mt-0.5">Key 2: {key2 || '—'}</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-medium text-slate-600">
                    Quick Classroom Presets
                  </div>
                  {PRESETS.map((preset) => {
                    const isActive = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset, true)}
                        className={`w-full flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all cursor-pointer ${
                          isActive
                            ? 'border-lime-400 bg-lime-200/75 text-slate-950 shadow-2xs'
                            : 'border-[#E6E9F4] bg-[#F8F9FC] text-slate-800 hover:border-violet-300 hover:bg-white'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-base font-semibold truncate">{preset.label}</div>
                          <div className="text-sm font-mono text-slate-600 truncate">
                            {preset.subtitle}
                          </div>
                        </div>
                        <span
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            isActive
                              ? 'bg-slate-950 text-lime-300'
                              : 'bg-white border border-[#DCE0ED] text-slate-700'
                          }`}
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-14 sm:space-y-22">
        {/* Interactive Workbench Window */}
        <section id="workbench" className="scroll-mt-24">
          <div className="text-center max-w-2xl mx-auto mb-7">
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight [text-wrap:balance]">
              Interactive Cipher Workbench
            </h2>
            <p className="mt-2 text-base sm:text-lg text-slate-600 leading-relaxed">
              Switch between encryption and decryption, edit both keys, and test round-trip recovery with spaces intact.
            </p>
          </div>

          {/* Floating Mode Bar */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
            <div className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#E2E5F0] bg-white p-1.5 shadow-xs w-full sm:w-auto">
              <button
                type="button"
                onClick={() => handleModeSwitch('encrypt')}
                className={`inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'encrypt'
                    ? 'bg-violet-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-[#F4F5F9]'
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>Encrypt (Key 1 → Key 2)</span>
              </button>

              <button
                type="button"
                onClick={() => handleModeSwitch('decrypt')}
                className={`inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'decrypt'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-[#F4F5F9]'
                }`}
              >
                <Unlock className="w-4 h-4" />
                <span>Decrypt (Key 2 → Key 1)</span>
              </button>

              <button
                type="button"
                onClick={handleSwapOutputToInput}
                disabled={!trace.finalOutput}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>Swap Output ↔ Input</span>
              </button>
            </div>
          </div>

          {/* Main Workbench Frame */}
          <div className="rounded-3xl border border-[#E2E5F0] bg-white p-4 sm:p-7 lg:p-8 shadow-[0_24px_60px_-22px_rgba(15,23,42,0.10)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 lg:gap-8 items-start">
              {/* Left Zone: Input, Dual Keys & Output */}
              <div className="lg:col-span-5 min-w-0 space-y-6">
                <div className="rounded-2xl border border-[#E6E9F4] bg-[#F8F9FC] p-4 sm:p-5 space-y-5">
                  {/* Modern Integrated Plaintext / Ciphertext Composer */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <label
                        htmlFor="cipher-message-input"
                        className="text-sm font-semibold text-slate-800"
                      >
                        {mode === 'encrypt' ? 'Plaintext Message' : 'Ciphertext Input'}
                      </label>
                      <span className="text-xs font-mono tabular-nums text-slate-500">
                        {inputText.length} chars
                      </span>
                    </div>

                    <div className="rounded-2xl border-[1.5px] border-[#DCE1EE] bg-white shadow-2xs focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-500/10 transition-all overflow-hidden">
                      <textarea
                        id="cipher-message-input"
                        rows={3}
                        spellCheck={false}
                        value={inputText}
                        onChange={(e) => {
                          setInputText(e.target.value);
                          stopPlaybackToOverview();
                        }}
                        placeholder={
                          mode === 'encrypt'
                            ? 'Type plaintext here (spaces are preserved)...'
                            : 'Paste exact ciphertext here (spaces included)...'
                        }
                        className="w-full bg-transparent px-4 pt-3.5 pb-2 text-base font-mono text-slate-950 placeholder:font-sans placeholder:text-slate-400 focus:outline-none resize-none leading-relaxed"
                      />

                      <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[#FAFBFD] border-t border-[#ECEFF7]">
                        <span className="text-xs text-slate-500">
                          Spaces &amp; symbols preserved
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setInputText('');
                            stopPlaybackToOverview();
                          }}
                          disabled={inputText.length === 0}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-slate-950 hover:bg-slate-200/60 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Eraser className="w-3.5 h-3.5" />
                          <span>Clear</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Dual Keys Input */}
                  <div className="pt-4 border-t border-[#E6E9F4] space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                        <KeyRound className="w-4 h-4 text-amber-600" />
                        <span>Dual Transposition Keys</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleSwapKeys}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:text-violet-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ArrowLeftRight className="w-4 h-4" />
                        <span>Swap Keys</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label
                          htmlFor="key1-input"
                          className="block text-sm font-semibold text-amber-700 mb-1.5"
                        >
                          Key 1 (First Key)
                        </label>
                        <input
                          id="key1-input"
                          type="text"
                          value={key1}
                          onChange={(e) => {
                            setKey1(e.target.value.toUpperCase());
                            stopPlaybackToOverview();
                          }}
                          placeholder="e.g. HACK"
                          className="w-full rounded-xl border-[1.5px] border-amber-300 bg-white px-3.5 py-2.5 text-base font-mono uppercase font-semibold text-slate-950 placeholder:font-sans placeholder:normal-case placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all"
                        />
                        <div className="mt-1.5 text-xs sm:text-sm font-mono tabular-nums text-slate-600 truncate">
                          Order: [{key1Ranks.join(', ')}]
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="key2-input"
                          className="block text-sm font-semibold text-emerald-700 mb-1.5"
                        >
                          Key 2 (Second Key)
                        </label>
                        <input
                          id="key2-input"
                          type="text"
                          value={key2}
                          onChange={(e) => {
                            setKey2(e.target.value.toUpperCase());
                            stopPlaybackToOverview();
                          }}
                          placeholder="e.g. ZIP"
                          className="w-full rounded-xl border-[1.5px] border-emerald-300 bg-white px-3.5 py-2.5 text-base font-mono uppercase font-semibold text-slate-950 placeholder:font-sans placeholder:normal-case placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
                        />
                        <div className="mt-1.5 text-xs sm:text-sm font-mono tabular-nums text-slate-600 truncate">
                          Order: [{key2Ranks.join(', ')}]
                        </div>
                      </div>
                    </div>

                    {/* Padding Character Control */}
                    <div className="flex items-center justify-between gap-4 pt-1">
                      <div>
                        <label
                          htmlFor="pad-char-input"
                          className="block text-sm font-semibold text-slate-800"
                        >
                          Padding Character (default &lsquo;_&rsquo;)
                        </label>
                        <p className="text-xs sm:text-sm text-slate-500">
                          {mode === 'encrypt'
                            ? 'Fills empty trailing cells in each grid.'
                            : 'Removed from trailing cells during decryption.'}
                        </p>
                      </div>
                      <input
                        id="pad-char-input"
                        type="text"
                        maxLength={1}
                        value={padChar}
                        onChange={(e) => {
                          setPadChar(e.target.value || '_');
                          stopPlaybackToOverview();
                        }}
                        className="w-14 text-center rounded-xl border-[1.5px] border-[#DCE1EE] bg-white px-2 py-2.5 text-base font-mono font-bold text-violet-700 focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 transition-all"
                      />
                    </div>
                  </div>

                  {/* Primary Action CTA */}
                  <button
                    type="button"
                    onClick={handlePrimaryExecute}
                    disabled={!trace.isValid}
                    className={`w-full rounded-xl px-5 py-3 text-base font-semibold text-white transition-colors disabled:opacity-40 cursor-pointer ${
                      mode === 'encrypt'
                        ? 'bg-violet-600 hover:bg-violet-700'
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {mode === 'encrypt'
                      ? 'Encrypt & Animate Matrices'
                      : 'Decrypt & Animate Matrices'}
                  </button>
                </div>

                {/* Output Result Card */}
                <div className="rounded-2xl border border-[#E6E9F4] bg-[#F8F9FC] p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-slate-950">
                        {mode === 'encrypt' ? 'Encrypted Ciphertext' : 'Decrypted Plaintext'}
                      </h3>
                      <p className="text-sm text-slate-500 mt-0.5">
                        {mode === 'encrypt'
                          ? 'Final output after Round 1 and Round 2'
                          : 'Recovered message with trailing padding trimmed'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyOutput}
                      disabled={!trace.finalOutput}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE0ED] bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:text-slate-950 hover:border-violet-300 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copiedOutput ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-violet-600" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  {trace.validationMessage ? (
                    <div className="rounded-xl border border-[#E2E5F0] bg-white px-4 py-3 text-sm text-slate-600">
                      {trace.validationMessage}
                    </div>
                  ) : (
                    <>
                      <div className="rounded-xl border border-[#DCE0ED] bg-white p-4 space-y-2.5">
                        <div className="text-xs font-mono text-slate-500">
                          Exact Output ({trace.finalOutput.length} chars)
                        </div>
                        <div className="font-mono text-lg sm:text-xl font-semibold text-slate-950 whitespace-pre-wrap break-all select-all leading-relaxed">
                          {trace.finalOutput}
                        </div>
                        <div className="pt-2.5 border-t border-[#EAEDF6] text-sm font-mono text-slate-600 break-all">
                          Spaces shown (⎵):{' '}
                          <span className="text-violet-700 font-semibold">
                            {trace.finalOutput.replace(/ /g, '⎵')}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="font-mono text-slate-600 truncate max-w-full sm:max-w-[260px]">
                          Round 1:{' '}
                          <span className="text-violet-700 font-medium">
                            {trace.intermediateText.replace(/ /g, '⎵')}
                          </span>
                        </span>

                        <button
                          type="button"
                          onClick={handleSwapOutputToInput}
                          className="inline-flex items-center gap-1.5 font-semibold text-amber-700 hover:text-amber-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <ArrowLeftRight className="w-4 h-4" />
                          <span>
                            {mode === 'encrypt'
                              ? 'Send to Input & Decrypt'
                              : 'Send to Input & Encrypt'}
                          </span>
                        </button>
                      </div>
                    </>
                  )}

                  {actionFlash && (
                    <p className="text-sm text-emerald-700 font-semibold">{actionFlash}</p>
                  )}
                </div>
              </div>

              {/* Right Zone: Live Dual-Matrix Stage */}
              <div className="lg:col-span-7 min-w-0">
                <MatrixVisualizer
                  trace={trace}
                  playback={playback}
                  onPlayToggle={() => {
                    if (!trace.isValid || totalSteps === 0) return;
                    setPlayback((prev) => {
                      if (prev.isPlaying) {
                        return { ...prev, isPlaying: false };
                      }
                      const startStep =
                        prev.stepIndex < 0 || prev.stepIndex >= totalSteps - 1
                          ? 0
                          : prev.stepIndex;
                      return { ...prev, isPlaying: true, stepIndex: startStep };
                    });
                  }}
                  onStepForward={() => {
                    if (!trace.isValid || totalSteps === 0) return;
                    setPlayback((prev) => ({
                      ...prev,
                      isPlaying: false,
                      stepIndex:
                        prev.stepIndex < 0
                          ? 0
                          : Math.min(prev.stepIndex + 1, totalSteps - 1),
                    }));
                  }}
                  onStepBack={() => {
                    if (!trace.isValid || totalSteps === 0) return;
                    setPlayback((prev) => ({
                      ...prev,
                      isPlaying: false,
                      stepIndex: prev.stepIndex <= 0 ? -1 : prev.stepIndex - 1,
                    }));
                  }}
                  onResetPlayback={stopPlaybackToOverview}
                  onSpeedChange={(speedMs) =>
                    setPlayback((prev) => ({ ...prev, speedMs }))
                  }
                />
              </div>
            </div>
          </div>
        </section>

        {/* Bento Grid: How Double Columnar Transposition Works */}
        <section id="guide" className="scroll-mt-24">
          <div className="text-center max-w-2xl mx-auto mb-9">
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight [text-wrap:balance]">
              How Double Columnar Transposition Works
            </h2>
            <p className="mt-2 text-base sm:text-lg text-slate-600 leading-relaxed">
              A single columnar pass leaves vertical groupings intact; applying a second independent key scrambles rows and columns thoroughly.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Bento Card 1 */}
            <div className="lg:col-span-7 min-w-0 rounded-3xl border border-[#E2E5F0] bg-white p-5 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-5">
              <div>
                <div className="text-sm font-mono font-semibold text-violet-700 mb-1.5">
                  01. Preserve Spaces &amp; Rectangular Padding
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 mb-2.5">
                  Every Character Enters the Grid
                </h3>
                <p className="text-base text-slate-600 leading-relaxed">
                  Spaces are counted as full characters (shown as <span className="font-mono text-amber-600 font-semibold">⎵</span>), and trailing empty cells are padded with <span className="font-mono text-violet-700 font-semibold">_</span> so every column has equal height during encryption.
                </p>
              </div>

              <div className="rounded-2xl border border-[#EAEDF6] bg-[#F8F9FC] p-4 sm:p-5 overflow-x-auto">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-mono text-slate-600 mb-3">
                  <span>Example last rows (Key 1 = HACK)</span>
                  <span>30 chars → 32 cells (+2 pad)</span>
                </div>
                <div className="grid grid-cols-4 gap-2 max-w-xs font-mono text-base font-bold text-center">
                  {['⎵', 'W', 'O', 'R'].map((ch, idx) => (
                    <div
                      key={`r7-${idx}`}
                      className="h-10 rounded-xl border border-[#DCE0ED] bg-white flex items-center justify-center text-slate-900"
                    >
                      <span className={ch === '⎵' ? 'text-amber-600' : ''}>{ch}</span>
                    </div>
                  ))}
                  {['D', 'S', '_', '_'].map((ch, idx) => (
                    <div
                      key={`r8-${idx}`}
                      className={`h-10 rounded-xl flex items-center justify-center ${
                        ch === '_'
                          ? 'border border-dashed border-violet-300 bg-violet-50 text-violet-700'
                          : 'border border-[#DCE0ED] bg-white text-slate-900'
                      }`}
                    >
                      {ch}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bento Card 2 */}
            <div className="lg:col-span-5 min-w-0 rounded-3xl border border-lime-300 bg-gradient-to-br from-[#F7FEE7] via-[#ECFCCB] to-[#ECFDF5] p-5 sm:p-7 shadow-[0_12px_32px_-16px_rgba(101,163,13,0.18)] flex flex-col justify-between gap-5">
              <div>
                <div className="text-sm font-mono font-semibold text-emerald-800 mb-1.5">
                  02. Alphabetical Key Ranking
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 mb-2.5">
                  Number Columns 1 to N
                </h3>
                <p className="text-base text-slate-700 leading-relaxed">
                  Sort each key letter alphabetically with left-to-right tie breaking. Columns are read top-to-bottom in rank order 1, 2, 3, ...
                </p>
              </div>

              <div className="grid grid-cols-4 gap-2.5 font-mono text-center">
                {[
                  { ch: 'H', rank: 3 },
                  { ch: 'A', rank: 1 },
                  { ch: 'C', rank: 2 },
                  { ch: 'K', rank: 4 },
                ].map((item) => (
                  <div
                    key={item.ch}
                    className="rounded-2xl border border-lime-400/70 bg-white/90 py-3 shadow-2xs"
                  >
                    <div className="text-lg font-bold text-slate-950">{item.ch}</div>
                    <div className="text-xs sm:text-sm font-semibold text-emerald-700 mt-0.5">
                      Rank {item.rank}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento Card 3 */}
            <div className="lg:col-span-6 min-w-0 rounded-3xl border border-[#E2E5F0] bg-white p-5 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)] space-y-5">
              <div>
                <div className="text-sm font-mono font-semibold text-amber-700 mb-1.5">
                  03. Two-Pass Diffusion
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 mb-2.5">
                  Round 1 Output Feeds Round 2
                </h3>
                <p className="text-base text-slate-600 leading-relaxed">
                  Round 1 encrypts the plaintext under Key 1 to produce <span className="font-mono text-slate-900 font-semibold">C1</span>. Round 2 immediately writes <span className="font-mono text-slate-900 font-semibold">C1</span> into Key 2&rsquo;s matrix, padding only if needed.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 font-mono text-sm">
                <span className="rounded-xl border border-[#DCE0ED] bg-[#F8F9FC] px-3.5 py-2 text-slate-800 font-semibold">
                  Plaintext
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <span className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-amber-900 font-semibold">
                  Key 1
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <span className="rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-violet-800 font-semibold">
                  C1
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <span className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-emerald-900 font-semibold">
                  Key 2
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <span className="rounded-xl bg-slate-950 px-3.5 py-2 text-white font-semibold">
                  Ciphertext
                </span>
              </div>
            </div>

            {/* Bento Card 4 */}
            <div className="lg:col-span-6 min-w-0 rounded-3xl border border-[#E2E5F0] bg-white p-5 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)] space-y-5">
              <div>
                <div className="text-sm font-mono font-semibold text-emerald-700 mb-1.5">
                  04. Exact Reverse-Order Decryption
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 mb-2.5">
                  Undo Key 2 First, Then Key 1
                </h3>
                <p className="text-base text-slate-600 leading-relaxed">
                  Decryption slices the ciphertext into columns under Key 2 first, removes only Round 2&rsquo;s extra <span className="font-mono text-slate-900 font-semibold">_</span> to preserve Round 1&rsquo;s rectangle, and finally decrypts under Key 1.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 font-mono text-sm">
                <span className="rounded-xl bg-slate-950 px-3.5 py-2 text-white font-semibold">
                  Ciphertext
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <span className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-emerald-900 font-semibold">
                  Undo Key 2
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <span className="rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-violet-800 font-semibold">
                  Trim Pad
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <span className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-amber-900 font-semibold">
                  Undo Key 1
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <span className="rounded-xl border border-[#DCE0ED] bg-[#F8F9FC] px-3.5 py-2 text-slate-800 font-semibold">
                  Plaintext
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Python Reference Section */}
        <PythonCodePanel trace={trace} />

        {/* Uses, Limitations, Attacks & Algorithms Knowledge Sections */}
        <CipherKnowledgeSections />

        {/* Student Practice Challenges */}
        <PracticeChallenges
          onLoadIntoWorkbench={(payload) => {
            setMode(payload.mode);
            setInputText(payload.inputText);
            setKey1(payload.key1);
            setKey2(payload.key2);
            setPadChar(payload.padChar);
            stopPlaybackToOverview();
          }}
        />

        {/* Bottom Callout */}
        <section className="rounded-3xl border border-[#E2E5F0] bg-white px-5 py-7 sm:px-10 sm:py-10 shadow-[0_18px_45px_-22px_rgba(15,23,42,0.08)] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight inline-flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span>Ready to Test Your Own</span>
              <ShieldCheck className="w-7 h-7 text-violet-600 inline-block" />
              <span>Cipher Keys?</span>
            </h2>
            <p className="mt-2 text-base text-slate-600 max-w-xl leading-relaxed">
              Jump back to the live workbench or return to the Home Hub to explore Caesar, Hill, Playfair, Rail Fence, Single Columnar, OTP, Vernam, XOR, DES, and RSA Digital Signatures.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 rounded-full border border-[#DCE0ED] bg-[#F8F9FC] px-5 sm:px-6 py-3 text-sm sm:text-base font-semibold text-slate-800 hover:border-violet-300 hover:bg-violet-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Ciphers Home</span>
            </button>
            <a
              href="#workbench"
              className="inline-flex items-center gap-2 rounded-full bg-violet-600 px-5 sm:px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-violet-700 shadow-sm transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Workbench</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </section>
      </main>

      {/* Clean Responsive Light Footer */}
      <footer className="border-t border-[#E2E5F0] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 font-display font-bold text-base text-slate-900 hover:text-violet-700 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Cipher Studio Home</span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-2 font-medium text-slate-600">
              <a
                href="#workbench"
                className="px-3 py-1.5 rounded-lg hover:text-violet-700 hover:bg-violet-50/80 transition-colors"
              >
                Workbench
              </a>
              <a
                href="#guide"
                className="px-3 py-1.5 rounded-lg hover:text-violet-700 hover:bg-violet-50/80 transition-colors"
              >
                How It Works
              </a>
              <a
                href="#python-reference"
                className="px-3 py-1.5 rounded-lg hover:text-violet-700 hover:bg-violet-50/80 transition-colors"
              >
                Python Code
              </a>
              <a
                href="#theory-and-attacks"
                className="px-3 py-1.5 rounded-lg hover:text-violet-700 hover:bg-violet-50/80 transition-colors"
              >
                Theory &amp; Attacks
              </a>
              <a
                href="#challenges"
                className="px-3 py-1.5 rounded-lg hover:text-violet-700 hover:bg-violet-50/80 transition-colors"
              >
                Challenges
              </a>
            </div>

            <div className="text-center sm:text-right">
              Double Columnar Transposition Cipher · Spaces &amp; Padding Parity
            </div>
          </div>

          <GroupCreditsFooter />
        </div>
      </footer>
    </div>
  );
}
