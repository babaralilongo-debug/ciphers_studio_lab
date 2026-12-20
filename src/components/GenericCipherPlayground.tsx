import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Eraser,
  HelpCircle,
  KeyRound,
  Lock,
  Menu,
  RefreshCw,
  ShieldCheck,
  Unlock,
  X,
  XCircle,
} from 'lucide-react';
import { GENERIC_CIPHER_CONFIGS } from '../data/cipherContent';
import type { CipherChallenge, CipherId, CipherMode, CipherPreset } from '../types/cipher';
import {
  columnarDecryptWithTrace,
  columnarEncryptWithTrace,
  getKeyOrderRanks,
} from '../utils/doubleColumnarCipher';
import {
  generateRandomOtpKey,
  runCaesarCipher,
  runHillCipher,
  runOtpCipher,
  runRailFenceCipher,
  runXorCipher,
} from '../utils/otherCiphers';
import {
  CaesarVisualizer,
  HillVisualizer,
  OtpVisualizer,
  RailFenceVisualizer,
  SingleColumnarVisualizer,
  XorVisualizer,
} from './CipherVisualStages';
import { GenericTheorySections } from './GenericTheorySections';
import { GroupCreditsFooter } from './GroupCreditsFooter';
import type { PlaybackState } from './MatrixVisualizer';
import {
  type LiveVariableRow,
  PythonSyntaxCodeBlock,
} from './PythonSyntaxCodeBlock';

interface GenericCipherPlaygroundProps {
  cipherId: Exclude<CipherId, 'double-columnar'>;
  onBackHome: () => void;
}

function computeChallengeExpected(
  cipherId: Exclude<CipherId, 'double-columnar'>,
  ch: CipherChallenge
): string {
  switch (cipherId) {
    case 'caesar':
      return runCaesarCipher(ch.mode, ch.inputText, ch.shift ?? 3).outputText;
    case 'hill':
      return runHillCipher(ch.mode, ch.inputText, ch.hillMatrix ?? [3, 3, 2, 5])
        .outputText;
    case 'rail-fence':
      return runRailFenceCipher(ch.mode, ch.inputText, ch.rails ?? 3).outputText;
    case 'single-columnar':
      return ch.mode === 'encrypt'
        ? columnarEncryptWithTrace(ch.inputText, ch.key1 ?? 'HACK', ch.padChar ?? '_', 1)
            .output
        : columnarDecryptWithTrace(ch.inputText, ch.key1 ?? 'HACK', ch.padChar ?? '_', 1)
            .output;
    case 'otp':
      return runOtpCipher(ch.mode, ch.inputText, ch.key1 ?? '').outputText;
    case 'xor':
      return runXorCipher(ch.mode, ch.inputText, ch.key1 ?? 'K').outputText;
  }
}

export function GenericCipherPlayground({
  cipherId,
  onBackHome,
}: GenericCipherPlaygroundProps) {
  const config = GENERIC_CIPHER_CONFIGS[cipherId];
  const initialPreset = config.presets[0];

  const [mode, setMode] = useState<CipherMode>('encrypt');
  const [inputText, setInputText] = useState<string>(initialPreset.text);
  const [shift, setShift] = useState<number>(initialPreset.shift ?? 3);
  const [rails, setRails] = useState<number>(initialPreset.rails ?? 3);
  const [hillMatrix, setHillMatrix] = useState<[number, number, number, number]>(
    initialPreset.hillMatrix ?? [3, 3, 2, 5]
  );
  const [key1, setKey1] = useState<string>(initialPreset.key1 ?? 'HACK');
  const [padChar, setPadChar] = useState<string>(initialPreset.padChar ?? '_');

  const [copiedOutput, setCopiedOutput] = useState<boolean>(false);
  const [actionFlash, setActionFlash] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [challengeAnswers, setChallengeAnswers] = useState<Record<string, string>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  const [playback, setPlayback] = useState<PlaybackState>({
    isPlaying: false,
    stepIndex: -1,
    speedMs: 650,
  });

  // Compute cipher trace per active cipherId
  const caesarTrace = useMemo(
    () => (cipherId === 'caesar' ? runCaesarCipher(mode, inputText, shift) : null),
    [cipherId, mode, inputText, shift]
  );

  const hillTrace = useMemo(
    () => (cipherId === 'hill' ? runHillCipher(mode, inputText, hillMatrix) : null),
    [cipherId, mode, inputText, hillMatrix]
  );

  const railFenceTrace = useMemo(
    () => (cipherId === 'rail-fence' ? runRailFenceCipher(mode, inputText, rails) : null),
    [cipherId, mode, inputText, rails]
  );

  const singleColumnarTrace = useMemo(() => {
    if (cipherId !== 'single-columnar') return null;
    const normalizedPad = padChar.length > 0 ? padChar[0] : '_';
    return mode === 'encrypt'
      ? columnarEncryptWithTrace(inputText, key1, normalizedPad, 1)
      : columnarDecryptWithTrace(inputText, key1, normalizedPad, 1);
  }, [cipherId, mode, inputText, key1, padChar]);

  const otpTrace = useMemo(
    () => (cipherId === 'otp' ? runOtpCipher(mode, inputText, key1) : null),
    [cipherId, mode, inputText, key1]
  );

  const xorTrace = useMemo(
    () => (cipherId === 'xor' ? runXorCipher(mode, inputText, key1) : null),
    [cipherId, mode, inputText, key1]
  );

  const { isValid, validationMessage, finalOutput, totalSteps } = useMemo(() => {
    if (cipherId === 'caesar' && caesarTrace) {
      return {
        isValid: inputText.length > 0,
        validationMessage:
          inputText.length === 0 ? 'Enter text to apply the Caesar shift.' : null,
        finalOutput: caesarTrace.outputText,
        totalSteps: caesarTrace.steps.length,
      };
    }
    if (cipherId === 'hill' && hillTrace) {
      return {
        isValid: hillTrace.isInvertible && hillTrace.blocks.length > 0,
        validationMessage: hillTrace.validationMessage,
        finalOutput: hillTrace.outputText,
        totalSteps: hillTrace.blocks.length,
      };
    }
    if (cipherId === 'rail-fence' && railFenceTrace) {
      return {
        isValid: railFenceTrace.isValid,
        validationMessage: railFenceTrace.validationMessage,
        finalOutput: railFenceTrace.outputText,
        totalSteps: railFenceTrace.steps.length,
      };
    }
    if (cipherId === 'single-columnar' && singleColumnarTrace) {
      const valid = key1.length > 0 && inputText.length > 0;
      return {
        isValid: valid,
        validationMessage:
          key1.length === 0
            ? 'Enter a keyword to construct the transposition grid.'
            : inputText.length === 0
              ? 'Enter text to transpose.'
              : null,
        finalOutput: valid ? singleColumnarTrace.output : '',
        totalSteps: singleColumnarTrace.cols,
      };
    }
    if (cipherId === 'otp' && otpTrace) {
      return {
        isValid: otpTrace.isValid,
        validationMessage: otpTrace.validationMessage,
        finalOutput: otpTrace.outputText,
        totalSteps: otpTrace.steps.length,
      };
    }
    if (cipherId === 'xor' && xorTrace) {
      return {
        isValid: xorTrace.isValid,
        validationMessage: xorTrace.validationMessage,
        finalOutput: xorTrace.outputText,
        totalSteps: xorTrace.steps.length,
      };
    }
    return { isValid: false, validationMessage: null, finalOutput: '', totalSteps: 0 };
  }, [
    cipherId,
    caesarTrace,
    hillTrace,
    railFenceTrace,
    singleColumnarTrace,
    otpTrace,
    xorTrace,
    inputText.length,
    key1.length,
  ]);

  // Step playback timer
  useEffect(() => {
    if (!playback.isPlaying || !isValid || totalSteps === 0) {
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
  }, [playback.isPlaying, playback.speedMs, isValid, totalSteps]);

  const stopPlaybackToOverview = () => {
    setPlayback((prev) => ({ ...prev, isPlaying: false, stepIndex: -1 }));
  };

  const applyPreset = (preset: CipherPreset, scrollToBench = false) => {
    setMode('encrypt');
    setInputText(preset.text);
    if (preset.shift !== undefined) setShift(preset.shift);
    if (preset.rails !== undefined) setRails(preset.rails);
    if (preset.hillMatrix) setHillMatrix(preset.hillMatrix);
    if (preset.key1 !== undefined) setKey1(preset.key1);
    if (preset.padChar !== undefined) setPadChar(preset.padChar);
    stopPlaybackToOverview();
    if (scrollToBench) {
      document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLoadPrimaryExample = () => {
    applyPreset(config.presets[0], true);
    setMobileMenuOpen(false);
  };

  const handleModeSwitch = (nextMode: CipherMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    stopPlaybackToOverview();
  };

  const handleSwapOutputToInput = () => {
    if (!finalOutput) return;
    const nextMode: CipherMode = mode === 'encrypt' ? 'decrypt' : 'encrypt';
    setInputText(finalOutput);
    setMode(nextMode);
    stopPlaybackToOverview();
    setActionFlash(
      nextMode === 'decrypt'
        ? 'Loaded ciphertext into input for decryption'
        : 'Loaded plaintext into input for encryption'
    );
    window.setTimeout(() => setActionFlash(null), 2200);
  };

  const handlePrimaryExecute = () => {
    if (!isValid || totalSteps === 0) return;
    setPlayback((prev) => ({
      ...prev,
      isPlaying: true,
      stepIndex: 0,
    }));
  };

  const handleCopyOutput = async () => {
    if (!finalOutput) return;
    try {
      await navigator.clipboard.writeText(finalOutput);
      setCopiedOutput(true);
      window.setTimeout(() => setCopiedOutput(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const singleKeyRanks = useMemo(
    () => (cipherId === 'single-columnar' ? getKeyOrderRanks(key1) : []),
    [cipherId, key1]
  );

  const activePresetId =
    config.presets.find((p) => {
      if (p.text !== inputText) return false;
      if (cipherId === 'caesar') return p.shift === shift;
      if (cipherId === 'rail-fence') return p.rails === rails;
      if (cipherId === 'hill') {
        return (
          p.hillMatrix &&
          p.hillMatrix.every((v, idx) => v === hillMatrix[idx])
        );
      }
      return p.key1 === key1;
    })?.id ?? null;

  const liveVariables: LiveVariableRow[] = useMemo(() => {
    if (cipherId === 'caesar' && caesarTrace) {
      return [
        { label: 'mode', value: `"${mode}"`, tone: 'dark' },
        { label: 'shift (mod 26)', value: `${caesarTrace.normalizedShift}`, tone: 'amber' },
        {
          label: 'text',
          value: JSON.stringify(inputText.replace(/ /g, '⎵')),
          tone: 'dark',
        },
        {
          label: 'output',
          value: JSON.stringify(caesarTrace.outputText.replace(/ /g, '⎵')),
          tone: 'violet',
        },
      ];
    }
    if (cipherId === 'hill' && hillTrace) {
      return [
        { label: 'mode', value: `"${mode}"`, tone: 'dark' },
        {
          label: 'key_matrix',
          value: `[[${hillMatrix[0]}, ${hillMatrix[1]}], [${hillMatrix[2]}, ${hillMatrix[3]}]]`,
          tone: 'amber',
        },
        {
          label: 'det_mod_26 / inv_det',
          value: `${hillTrace.determinantMod26} / ${hillTrace.detInverseMod26 ?? 'None'}`,
          tone: 'emerald',
        },
        {
          label: 'inverse_matrix',
          value: hillTrace.inverseMatrix
            ? `[[${hillTrace.inverseMatrix[0]}, ${hillTrace.inverseMatrix[1]}], [${hillTrace.inverseMatrix[2]}, ${hillTrace.inverseMatrix[3]}]]`
            : 'Not invertible',
          tone: 'dark',
        },
        {
          label: 'output',
          value: JSON.stringify(hillTrace.outputText),
          tone: 'violet',
        },
      ];
    }
    if (cipherId === 'rail-fence' && railFenceTrace) {
      return [
        { label: 'mode', value: `"${mode}"`, tone: 'dark' },
        { label: 'rails', value: `${railFenceTrace.rails}`, tone: 'amber' },
        {
          label: 'text_length',
          value: `${inputText.length} chars`,
          tone: 'emerald',
        },
        {
          label: 'output',
          value: JSON.stringify(railFenceTrace.outputText.replace(/ /g, '⎵')),
          tone: 'violet',
        },
      ];
    }
    if (cipherId === 'single-columnar' && singleColumnarTrace) {
      return [
        { label: 'mode', value: `"${mode}"`, tone: 'dark' },
        {
          label: 'get_order(key)',
          value: `[${singleColumnarTrace.orderRanks.join(', ')}]`,
          tone: 'amber',
        },
        {
          label: 'grid_shape',
          value: `${singleColumnarTrace.rows} rows × ${singleColumnarTrace.cols} cols`,
          tone: 'emerald',
        },
        { label: 'pad_char', value: `"${singleColumnarTrace.padChar}"`, tone: 'dark' },
        {
          label: 'output',
          value: JSON.stringify(singleColumnarTrace.output.replace(/ /g, '⎵')),
          tone: 'violet',
        },
      ];
    }
    if (cipherId === 'otp' && otpTrace) {
      return [
        { label: 'mode', value: `"${mode}"`, tone: 'dark' },
        {
          label: 'alpha_chars / key_chars',
          value: `${otpTrace.alphaCount} / ${otpTrace.alphaKeyCount}`,
          tone: 'amber',
        },
        { label: 'key', value: JSON.stringify(key1), tone: 'emerald' },
        {
          label: 'output',
          value: JSON.stringify(otpTrace.outputText.replace(/ /g, '⎵')),
          tone: 'violet',
        },
      ];
    }
    if (cipherId === 'xor' && xorTrace) {
      return [
        { label: 'mode', value: `"${mode}"`, tone: 'dark' },
        { label: 'key', value: JSON.stringify(key1), tone: 'amber' },
        { label: 'byte_count', value: `${xorTrace.steps.length} bytes`, tone: 'emerald' },
        {
          label: mode === 'encrypt' ? 'hex_output' : 'decoded_text',
          value: JSON.stringify(xorTrace.outputText),
          tone: 'violet',
        },
      ];
    }
    return [];
  }, [
    cipherId,
    mode,
    inputText,
    hillMatrix,
    key1,
    caesarTrace,
    hillTrace,
    railFenceTrace,
    singleColumnarTrace,
    otpTrace,
    xorTrace,
  ]);

  const headerKeySummary = useMemo(() => {
    if (cipherId === 'caesar') return `Shift: ${((shift % 26) + 26) % 26}`;
    if (cipherId === 'rail-fence') return `Rails: ${rails}`;
    if (cipherId === 'hill') {
      return `Matrix: [[${hillMatrix[0]},${hillMatrix[1]}],[${hillMatrix[2]},${hillMatrix[3]}]]`;
    }
    if (cipherId === 'single-columnar') return `Key: ${key1 || '—'}`;
    if (cipherId === 'otp') return `Pad: ${key1 ? `${key1.slice(0, 8)}${key1.length > 8 ? '…' : ''}` : '—'}`;
    return `Key: ${key1 || '—'}`;
  }, [cipherId, shift, rails, hillMatrix, key1]);

  return (
    <div className="min-h-screen bg-[#F4F5F9] text-slate-900 flex flex-col text-base">
      {/* Responsive Three-Zone Top Bar with Always-Available Back to Home */}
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
              {config.name} Lab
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
              onClick={handleLoadPrimaryExample}
              className="hidden sm:inline-flex px-4 sm:px-5 py-2.5 rounded-full bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
            >
              Load Example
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

        {/* Mobile / Tablet Drawer Navigation */}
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
                onClick={handleLoadPrimaryExample}
                className="w-full px-4 py-2.5 rounded-full bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 transition-colors cursor-pointer"
              >
                Load Example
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
                {config.tagline}
              </p>

              <h1 className="font-display text-[30px] sm:text-5xl lg:text-[56px] font-bold text-slate-950 tracking-tight leading-[1.15] sm:leading-[1.12] [text-wrap:balance]">
                {config.heroTitleStart}{' '}
                <span className="inline-flex items-center align-middle mx-0.5 text-violet-600">
                  <Lock className="w-6 h-6 sm:w-10 sm:h-10" />
                </span>{' '}
                <span className="text-violet-700">{config.heroTitleHighlight}</span>{' '}
                {config.heroTitleEnd}{' '}
                <span className="inline-flex items-center align-middle mx-0.5 text-emerald-600">
                  <KeyRound className="w-6 h-6 sm:w-10 sm:h-10" />
                </span>{' '}
                Step by Step
              </h1>

              <p className="text-base sm:text-xl text-slate-600 leading-relaxed max-w-2xl">
                {config.heroDescription}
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
                  <div className="min-w-0">
                    <div className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tabular-nums">
                      {isValid ? `${inputText.length} → ${finalOutput.length}` : '0 chars'}
                    </div>
                    <div className="text-sm font-medium text-slate-500 mt-1">
                      Active character pipeline ·{' '}
                      <span className="font-mono text-slate-800">
                        {mode === 'encrypt' ? 'Encrypting' : 'Decrypting'}
                      </span>
                    </div>
                  </div>
                  <div className="text-left sm:text-right font-mono text-sm tabular-nums min-w-0 break-words">
                    <div className="text-amber-700 font-semibold break-words">{headerKeySummary}</div>
                    <div className="text-emerald-700 font-semibold mt-0.5">
                      {config.id}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-medium text-slate-600">
                    Quick Classroom Presets
                  </div>
                  {config.presets.map((preset) => {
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
              Interactive {config.name} Workbench
            </h2>
            <p className="mt-2 text-base sm:text-lg text-slate-600 leading-relaxed">
              Switch between encryption and decryption, adjust the key parameters, and step through every transformation live.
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
                <span>Encrypt</span>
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
                <span>Decrypt</span>
              </button>

              <button
                type="button"
                onClick={handleSwapOutputToInput}
                disabled={!finalOutput}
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
              {/* Left Zone: Input, Cipher-Specific Controls & Output */}
              <div className="lg:col-span-5 min-w-0 space-y-6">
                <div className="rounded-2xl border border-[#E6E9F4] bg-[#F8F9FC] p-4 sm:p-5 space-y-5">
                  {/* Unified Input Composer */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <label
                        htmlFor="generic-cipher-input"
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
                        id="generic-cipher-input"
                        rows={3}
                        spellCheck={false}
                        value={inputText}
                        onChange={(e) => {
                          setInputText(e.target.value);
                          stopPlaybackToOverview();
                        }}
                        placeholder={
                          cipherId === 'xor' && mode === 'decrypt'
                            ? 'Enter space-separated hex bytes (e.g. 03 02)...'
                            : mode === 'encrypt'
                              ? 'Type plaintext here...'
                              : 'Paste ciphertext here...'
                        }
                        className="w-full bg-transparent px-4 pt-3.5 pb-2 text-base font-mono text-slate-950 placeholder:font-sans placeholder:text-slate-400 focus:outline-none resize-none leading-relaxed"
                      />

                      <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[#FAFBFD] border-t border-[#ECEFF7]">
                        <span className="text-xs text-slate-500">
                          {cipherId === 'hill'
                            ? 'A–Z letters used (odd padded with X)'
                            : cipherId === 'xor' && mode === 'decrypt'
                              ? 'Accepts uppercase or lowercase hex bytes'
                              : 'Spaces & symbols preserved'}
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

                  {/* Cipher-Specific Key Controls */}
                  <div className="pt-4 border-t border-[#E6E9F4] space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                        <KeyRound className="w-4 h-4 text-amber-600" />
                        <span>
                          {cipherId === 'caesar'
                            ? 'Alphabet Shift Key'
                            : cipherId === 'hill'
                              ? '2×2 Invertible Key Matrix'
                              : cipherId === 'rail-fence'
                                ? 'Rail Depth Key'
                                : cipherId === 'single-columnar'
                                  ? 'Transposition Keyword & Pad'
                                  : cipherId === 'otp'
                                    ? 'One-Time Random Pad Key'
                                    : 'Repeating XOR Key'}
                        </span>
                      </span>

                      {cipherId === 'caesar' && (
                        <button
                          type="button"
                          onClick={() => {
                            setShift(13);
                            stopPlaybackToOverview();
                          }}
                          className="text-xs font-mono font-semibold text-violet-700 hover:text-violet-900 cursor-pointer"
                        >
                          Set ROT13 (13)
                        </button>
                      )}

                      {cipherId === 'hill' && (
                        <button
                          type="button"
                          onClick={() => {
                            setHillMatrix([3, 3, 2, 5]);
                            stopPlaybackToOverview();
                          }}
                          className="text-xs font-semibold text-violet-700 hover:text-violet-900 cursor-pointer"
                        >
                          Reset Valid [[3,3],[2,5]]
                        </button>
                      )}

                      {cipherId === 'otp' && (
                        <button
                          type="button"
                          onClick={() => {
                            const alphaLen = inputText.replace(/[^A-Za-z]/g, '').length;
                            setKey1(generateRandomOtpKey(Math.max(1, alphaLen)));
                            stopPlaybackToOverview();
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 hover:text-violet-900 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Generate Random Pad</span>
                        </button>
                      )}
                    </div>

                    {/* CAESAR CONTROLS */}
                    {cipherId === 'caesar' && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <input
                            type="range"
                            min={0}
                            max={25}
                            value={((shift % 26) + 26) % 26}
                            onChange={(e) => {
                              setShift(Number(e.target.value));
                              stopPlaybackToOverview();
                            }}
                            aria-label="Caesar shift slider"
                            className="flex-1 accent-violet-600 cursor-pointer"
                          />
                          <input
                            type="number"
                            min={0}
                            max={25}
                            value={shift}
                            onChange={(e) => {
                              setShift(Number(e.target.value));
                              stopPlaybackToOverview();
                            }}
                            aria-label="Caesar shift number"
                            className="w-18 text-center rounded-xl border-[1.5px] border-amber-300 bg-white px-2.5 py-2 text-base font-mono font-bold text-slate-950 focus:outline-none focus:border-amber-500"
                          />
                        </div>
                        <div className="text-xs font-mono text-slate-500">
                          Effective Shift mod 26: {((shift % 26) + 26) % 26}
                        </div>
                      </div>
                    )}

                    {/* RAIL FENCE CONTROLS */}
                    {cipherId === 'rail-fence' && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <input
                            type="range"
                            min={2}
                            max={10}
                            value={Math.min(10, Math.max(2, rails))}
                            onChange={(e) => {
                              setRails(Number(e.target.value));
                              stopPlaybackToOverview();
                            }}
                            aria-label="Rail count slider"
                            className="flex-1 accent-teal-600 cursor-pointer"
                          />
                          <input
                            type="number"
                            min={2}
                            max={10}
                            value={rails}
                            onChange={(e) => {
                              setRails(Number(e.target.value));
                              stopPlaybackToOverview();
                            }}
                            aria-label="Rail count number"
                            className="w-18 text-center rounded-xl border-[1.5px] border-teal-300 bg-white px-2.5 py-2 text-base font-mono font-bold text-slate-950 focus:outline-none focus:border-teal-500"
                          />
                        </div>
                        <div className="text-xs font-mono text-slate-500">
                          Wave cycle period: {rails >= 2 ? 2 * (rails - 1) : '—'} columns (spaces preserved)
                        </div>
                      </div>
                    )}

                    {/* HILL 2x2 MATRIX CONTROLS */}
                    {cipherId === 'hill' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3 max-w-[220px]">
                          {(['a (row 1, col 1)', 'b (row 1, col 2)', 'c (row 2, col 1)', 'd (row 2, col 2)'] as const).map(
                            (label, idx) => (
                              <div key={label}>
                                <label className="block text-[11px] font-mono text-slate-500 mb-1">
                                  {label}
                                </label>
                                <input
                                  type="number"
                                  value={hillMatrix[idx]}
                                  onChange={(e) => {
                                    const next = [...hillMatrix] as [
                                      number,
                                      number,
                                      number,
                                      number,
                                    ];
                                    next[idx] = Number(e.target.value);
                                    setHillMatrix(next);
                                    stopPlaybackToOverview();
                                  }}
                                  className="w-full text-center rounded-xl border-[1.5px] border-amber-300 bg-white px-3 py-2 text-base font-mono font-bold text-slate-950 focus:outline-none focus:border-amber-500"
                                />
                              </div>
                            )
                          )}
                        </div>

                        {hillTrace && (
                          <div
                            className={`rounded-xl px-3.5 py-2 text-xs font-mono ${
                              hillTrace.isInvertible
                                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                                : 'bg-rose-50 border border-rose-200 text-rose-700'
                            }`}
                          >
                            {hillTrace.isInvertible
                              ? `Valid Key · det(K) mod 26 = ${hillTrace.determinantMod26} · det⁻¹ = ${hillTrace.detInverseMod26}`
                              : `Invalid Key · det(K) mod 26 = ${hillTrace.determinantMod26} (not coprime to 26)`}
                          </div>
                        )}
                      </div>
                    )}

                    {/* SINGLE COLUMNAR CONTROLS */}
                    {cipherId === 'single-columnar' && (
                      <div className="space-y-4">
                        <div>
                          <label
                            htmlFor="single-key-input"
                            className="block text-sm font-semibold text-amber-700 mb-1.5"
                          >
                            Keyword
                          </label>
                          <input
                            id="single-key-input"
                            type="text"
                            value={key1}
                            onChange={(e) => {
                              setKey1(e.target.value.toUpperCase());
                              stopPlaybackToOverview();
                            }}
                            placeholder="e.g. HACK"
                            className="w-full rounded-xl border-[1.5px] border-amber-300 bg-white px-3.5 py-2.5 text-base font-mono uppercase font-semibold text-slate-950 focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
                          />
                          <div className="mt-1.5 text-xs sm:text-sm font-mono tabular-nums text-slate-600">
                            Order: [{singleKeyRanks.join(', ')}]
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <label
                              htmlFor="single-pad-input"
                              className="block text-sm font-semibold text-slate-800"
                            >
                              Padding Character (default &lsquo;_&rsquo;)
                            </label>
                            <p className="text-xs text-slate-500">
                              {mode === 'encrypt'
                                ? 'Fills empty tail cells in grid.'
                                : 'Stripped from trailing cells.'}
                            </p>
                          </div>
                          <input
                            id="single-pad-input"
                            type="text"
                            maxLength={1}
                            value={padChar}
                            onChange={(e) => {
                              setPadChar(e.target.value || '_');
                              stopPlaybackToOverview();
                            }}
                            className="w-14 text-center rounded-xl border-[1.5px] border-[#DCE1EE] bg-white px-2 py-2.5 text-base font-mono font-bold text-violet-700 focus:outline-none focus:border-violet-500"
                          />
                        </div>
                      </div>
                    )}

                    {/* OTP CONTROLS */}
                    {cipherId === 'otp' && (
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={key1}
                          onChange={(e) => {
                            setKey1(e.target.value.toUpperCase());
                            stopPlaybackToOverview();
                          }}
                          placeholder="Enter pad letters (length >= message letters)"
                          className="w-full rounded-xl border-[1.5px] border-amber-300 bg-white px-3.5 py-2.5 text-base font-mono uppercase font-semibold text-slate-950 focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
                        />
                        {otpTrace && (
                          <div className="flex items-center justify-between text-xs font-mono">
                            <span
                              className={
                                otpTrace.alphaKeyCount >= otpTrace.alphaCount
                                  ? 'text-emerald-700 font-semibold'
                                  : 'text-rose-600 font-semibold'
                              }
                            >
                              Key letters: {otpTrace.alphaKeyCount} / {otpTrace.alphaCount} required
                            </span>
                            <span className="text-slate-500">Never reuse pads</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* XOR CONTROLS */}
                    {cipherId === 'xor' && (
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={key1}
                          onChange={(e) => {
                            setKey1(e.target.value);
                            stopPlaybackToOverview();
                          }}
                          placeholder="Enter repeating ASCII key (e.g. KEY)"
                          className="w-full rounded-xl border-[1.5px] border-amber-300 bg-white px-3.5 py-2.5 text-base font-mono font-semibold text-slate-950 focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
                        />
                        <div className="text-xs font-mono text-slate-500">
                          Key length: {key1.length} byte{key1.length === 1 ? '' : 's'} (repeats cyclically)
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Primary Action CTA */}
                  <button
                    type="button"
                    onClick={handlePrimaryExecute}
                    disabled={!isValid || totalSteps === 0}
                    className={`w-full rounded-xl px-5 py-3 text-base font-semibold text-white transition-colors disabled:opacity-40 cursor-pointer ${
                      mode === 'encrypt'
                        ? 'bg-violet-600 hover:bg-violet-700'
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {mode === 'encrypt'
                      ? 'Encrypt & Animate Steps'
                      : 'Decrypt & Animate Steps'}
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
                        {cipherId === 'xor' && mode === 'encrypt'
                          ? 'Space-separated uppercase hexadecimal bytes'
                          : 'Exact computed result'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyOutput}
                      disabled={!finalOutput}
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

                  {validationMessage && !isValid ? (
                    <div className="rounded-xl border border-[#E2E5F0] bg-white px-4 py-3 text-sm text-slate-600">
                      {validationMessage}
                    </div>
                  ) : (
                    <>
                      <div className="rounded-xl border border-[#DCE0ED] bg-white p-4 space-y-2.5">
                        <div className="text-xs font-mono text-slate-500">
                          Exact Output ({finalOutput.length} chars)
                        </div>
                        <div className="font-mono text-lg sm:text-xl font-semibold text-slate-950 whitespace-pre-wrap break-all select-all leading-relaxed">
                          {finalOutput}
                        </div>
                        {cipherId !== 'xor' && (
                          <div className="pt-2.5 border-t border-[#EAEDF6] text-sm font-mono text-slate-600 break-all">
                            Spaces shown (⎵):{' '}
                            <span className="text-violet-700 font-semibold">
                              {finalOutput.replace(/ /g, '⎵')}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
                        <button
                          type="button"
                          onClick={handleSwapOutputToInput}
                          disabled={!finalOutput}
                          className="inline-flex items-center gap-1.5 font-semibold text-amber-700 hover:text-amber-900 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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

              {/* Right Zone: Cipher-Specific Interactive Stage */}
              <div className="lg:col-span-7 min-w-0">
                {cipherId === 'rail-fence' && railFenceTrace && (
                  <RailFenceVisualizer
                    trace={railFenceTrace}
                    playback={playback}
                    onPlayToggle={() => {
                      if (!isValid || totalSteps === 0) return;
                      setPlayback((prev) => {
                        if (prev.isPlaying) return { ...prev, isPlaying: false };
                        const startStep =
                          prev.stepIndex < 0 || prev.stepIndex >= totalSteps - 1
                            ? 0
                            : prev.stepIndex;
                        return { ...prev, isPlaying: true, stepIndex: startStep };
                      });
                    }}
                    onStepForward={() => {
                      if (!isValid || totalSteps === 0) return;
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
                      if (!isValid || totalSteps === 0) return;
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
                )}

                {cipherId === 'caesar' && caesarTrace && (
                  <CaesarVisualizer
                    trace={caesarTrace}
                    playback={playback}
                    onPlayToggle={() => {
                      if (!isValid || totalSteps === 0) return;
                      setPlayback((prev) => {
                        if (prev.isPlaying) return { ...prev, isPlaying: false };
                        const startStep =
                          prev.stepIndex < 0 || prev.stepIndex >= totalSteps - 1
                            ? 0
                            : prev.stepIndex;
                        return { ...prev, isPlaying: true, stepIndex: startStep };
                      });
                    }}
                    onStepForward={() => {
                      if (!isValid || totalSteps === 0) return;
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
                      if (!isValid || totalSteps === 0) return;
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
                )}

                {cipherId === 'hill' && hillTrace && (
                  <HillVisualizer
                    trace={hillTrace}
                    playback={playback}
                    onPlayToggle={() => {
                      if (!isValid || totalSteps === 0) return;
                      setPlayback((prev) => {
                        if (prev.isPlaying) return { ...prev, isPlaying: false };
                        const startStep =
                          prev.stepIndex < 0 || prev.stepIndex >= totalSteps - 1
                            ? 0
                            : prev.stepIndex;
                        return { ...prev, isPlaying: true, stepIndex: startStep };
                      });
                    }}
                    onStepForward={() => {
                      if (!isValid || totalSteps === 0) return;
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
                      if (!isValid || totalSteps === 0) return;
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
                )}

                {cipherId === 'single-columnar' && singleColumnarTrace && (
                  <SingleColumnarVisualizer
                    trace={singleColumnarTrace}
                    mode={mode}
                    playback={playback}
                    onPlayToggle={() => {
                      if (!isValid || totalSteps === 0) return;
                      setPlayback((prev) => {
                        if (prev.isPlaying) return { ...prev, isPlaying: false };
                        const startStep =
                          prev.stepIndex < 0 || prev.stepIndex >= totalSteps - 1
                            ? 0
                            : prev.stepIndex;
                        return { ...prev, isPlaying: true, stepIndex: startStep };
                      });
                    }}
                    onStepForward={() => {
                      if (!isValid || totalSteps === 0) return;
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
                      if (!isValid || totalSteps === 0) return;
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
                )}

                {cipherId === 'otp' && otpTrace && (
                  <OtpVisualizer
                    trace={otpTrace}
                    playback={playback}
                    onPlayToggle={() => {
                      if (!isValid || totalSteps === 0) return;
                      setPlayback((prev) => {
                        if (prev.isPlaying) return { ...prev, isPlaying: false };
                        const startStep =
                          prev.stepIndex < 0 || prev.stepIndex >= totalSteps - 1
                            ? 0
                            : prev.stepIndex;
                        return { ...prev, isPlaying: true, stepIndex: startStep };
                      });
                    }}
                    onStepForward={() => {
                      if (!isValid || totalSteps === 0) return;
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
                      if (!isValid || totalSteps === 0) return;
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
                )}

                {cipherId === 'xor' && xorTrace && (
                  <XorVisualizer
                    trace={xorTrace}
                    playback={playback}
                    onPlayToggle={() => {
                      if (!isValid || totalSteps === 0) return;
                      setPlayback((prev) => {
                        if (prev.isPlaying) return { ...prev, isPlaying: false };
                        const startStep =
                          prev.stepIndex < 0 || prev.stepIndex >= totalSteps - 1
                            ? 0
                            : prev.stepIndex;
                        return { ...prev, isPlaying: true, stepIndex: startStep };
                      });
                    }}
                    onStepForward={() => {
                      if (!isValid || totalSteps === 0) return;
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
                      if (!isValid || totalSteps === 0) return;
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
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Bento Grid: How It Works */}
        <section id="guide" className="scroll-mt-24">
          <div className="text-center max-w-2xl mx-auto mb-9">
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight [text-wrap:balance]">
              How {config.name} Works
            </h2>
            <p className="mt-2 text-base sm:text-lg text-slate-600 leading-relaxed">
              {config.tagline}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {config.guideSteps.map((step) => (
              <div
                key={step.kicker}
                className={
                  step.highlight
                    ? 'rounded-3xl border border-lime-300 bg-gradient-to-br from-[#F7FEE7] via-[#ECFCCB] to-[#ECFDF5] p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(101,163,13,0.18)] flex flex-col justify-between gap-4'
                    : 'rounded-3xl border border-[#E2E5F0] bg-white p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-4'
                }
              >
                <div>
                  <div
                    className={`text-sm font-mono font-semibold mb-1.5 ${
                      step.highlight ? 'text-emerald-800' : 'text-violet-700'
                    }`}
                  >
                    {step.kicker}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 mb-2.5">
                    {step.title}
                  </h3>
                  <p
                    className={`text-base leading-relaxed ${
                      step.highlight ? 'text-slate-700' : 'text-slate-600'
                    }`}
                  >
                    {step.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* VS Code-Style Python Reference Section */}
        <PythonSyntaxCodeBlock
          fileName={config.pythonFileName}
          code={config.pythonCode}
          tabs={config.pythonTabs}
          subtitle={config.pythonSubtitle}
          liveVariables={liveVariables}
          footerNote={config.pythonFooterNote}
        />

        {/* Uses, Limitations, Attacks & Algorithms Knowledge Sections */}
        <GenericTheorySections
          cipherId={cipherId}
          cipherName={config.name}
          theory={config.theory}
        />

        {/* Student Practice Challenges */}
        <section id="challenges" className="scroll-mt-24">
          <div className="mb-7">
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight">
              Student Practice Challenges
            </h2>
            <p className="mt-2 text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Solve each {config.name} exercise step by step, verify your exact answer, or load it straight into the workbench.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {config.challenges.map((challenge) => {
              const expected = computeChallengeExpected(cipherId, challenge);
              const userAnswer = challengeAnswers[challenge.id] || '';
              const hasInput = userAnswer.length > 0;
              const isCorrect = hasInput && userAnswer === expected;

              return (
                <div
                  key={challenge.id}
                  className="rounded-2xl border border-[#E2E5F0] bg-white p-6 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.07)] flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="text-sm font-mono text-slate-500 mb-2">
                      {challenge.mode === 'encrypt' ? 'Encryption Drill' : 'Decryption Drill'}
                    </div>
                    <h3 className="font-display text-xl font-semibold text-slate-950 mb-2.5">
                      {challenge.title}
                    </h3>
                    <p className="text-base text-slate-600 leading-relaxed mb-5">
                      {challenge.prompt}
                    </p>

                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Your Answer
                    </label>
                    <input
                      type="text"
                      value={userAnswer}
                      onChange={(e) =>
                        setChallengeAnswers((prev) => ({
                          ...prev,
                          [challenge.id]: e.target.value,
                        }))
                      }
                      placeholder="Type exact output..."
                      className="w-full rounded-xl border-[1.5px] border-[#DCE1EE] bg-[#F8F9FC] px-4 py-3 text-base font-mono text-slate-950 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10 transition-all"
                    />

                    {hasInput && (
                      <div
                        className={`mt-3 flex items-center gap-2 text-sm font-semibold ${
                          isCorrect ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>Exact match!</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 shrink-0" />
                            <span>Not quite — verify spacing, case, and key math.</span>
                          </>
                        )}
                      </div>
                    )}

                    {revealedHints[challenge.id] && (
                      <p className="mt-3 text-sm font-mono text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3.5 leading-relaxed break-all">
                        {challenge.hint}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#EAEDF6] flex flex-wrap items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedHints((prev) => ({
                          ...prev,
                          [challenge.id]: !prev[challenge.id],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span>{revealedHints[challenge.id] ? 'Hide Hint' : 'Show Hint'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMode(challenge.mode);
                        setInputText(challenge.inputText);
                        if (challenge.shift !== undefined) setShift(challenge.shift);
                        if (challenge.rails !== undefined) setRails(challenge.rails);
                        if (challenge.hillMatrix) setHillMatrix(challenge.hillMatrix);
                        if (challenge.key1 !== undefined) setKey1(challenge.key1);
                        if (challenge.padChar !== undefined) setPadChar(challenge.padChar);
                        stopPlaybackToOverview();
                        document
                          .getElementById('workbench')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-violet-50 border border-violet-200 px-3.5 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Load in Workbench</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Callout */}
        <section className="rounded-3xl border border-[#E2E5F0] bg-white px-5 py-7 sm:px-10 sm:py-10 shadow-[0_18px_45px_-22px_rgba(15,23,42,0.08)] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight inline-flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span>Explore Another</span>
              <ShieldCheck className="w-7 h-7 text-violet-600 inline-block" />
              <span>Cryptography Lab?</span>
            </h2>
            <p className="mt-2 text-base text-slate-600 max-w-xl leading-relaxed">
              Jump back to the live workbench or return to the Home Hub to compare Caesar, Hill, Rail Fence, Single Columnar, Double Columnar, OTP, and XOR ciphers.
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
              {config.name} · Interactive Learning Lab
            </div>
          </div>

          <GroupCreditsFooter />
        </div>
      </footer>
    </div>
  );
}
