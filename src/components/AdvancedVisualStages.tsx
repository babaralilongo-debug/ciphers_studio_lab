import React from 'react';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type {
  DesTrace,
  PlayfairTrace,
  RsaSignatureTrace,
  VernamTrace,
} from '../utils/advancedCiphers';
import type { PlaybackState } from './MatrixVisualizer';

// Shared Playback Bar matching CipherVisualStages.tsx
function StagePlaybackBar({
  stageTitle,
  isValid,
  totalSteps,
  playback,
  onPlayToggle,
  onStepForward,
  onStepBack,
  onResetPlayback,
  onSpeedChange,
}: {
  stageTitle: string;
  isValid: boolean;
  totalSteps: number;
  playback: PlaybackState;
  onPlayToggle: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onResetPlayback: () => void;
  onSpeedChange: (ms: number) => void;
}) {
  return (
    <div className="rounded-2xl border border-[#E2E5F0] bg-[#F8F9FC] px-3.5 sm:px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-xs font-medium text-slate-500">Step-by-Step Visualization</div>
        <div className="text-sm sm:text-base font-semibold text-slate-950 mt-0.5 tabular-nums">
          {stageTitle}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
        <div className="flex flex-wrap items-center justify-center gap-1 rounded-xl bg-white p-1 border border-[#E2E5F0] w-full sm:w-auto">
          <button
            type="button"
            onClick={onStepBack}
            disabled={!isValid || totalSteps === 0}
            className="px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-100 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={onPlayToggle}
            disabled={!isValid || totalSteps === 0}
            className="px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {playback.isPlaying ? 'Pause' : playback.stepIndex >= 0 ? 'Resume' : 'Animate Steps'}
          </button>
          <button
            type="button"
            onClick={onStepForward}
            disabled={!isValid || totalSteps === 0}
            className="px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-100 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Next
          </button>
          <button
            type="button"
            onClick={onResetPlayback}
            disabled={!isValid}
            className="px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Show All
          </button>
        </div>

        <div className="flex items-center justify-center gap-1 rounded-xl bg-white p-1 border border-[#E2E5F0] w-full sm:w-auto">
          {[
            { label: 'Slow', ms: 1100 },
            { label: 'Normal', ms: 650 },
            { label: 'Fast', ms: 320 },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => onSpeedChange(opt.ms)}
              className={`flex-1 sm:flex-initial px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                playback.speedMs === opt.ms
                  ? 'bg-violet-100 text-violet-800 font-semibold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface CommonStageProps {
  playback: PlaybackState;
  onPlayToggle: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onResetPlayback: () => void;
  onSpeedChange: (ms: number) => void;
}

// ============================================================================
// 1. PLAYFAIR 5x5 MATRIX VISUALIZER
// ============================================================================

export function PlayfairVisualizer({
  trace,
  playback,
  onPlayToggle,
  onStepForward,
  onStepBack,
  onResetPlayback,
  onSpeedChange,
}: CommonStageProps & { trace: PlayfairTrace }) {
  const activeIdx =
    playback.stepIndex >= 0 && playback.stepIndex < trace.steps.length
      ? playback.stepIndex
      : -1;
  const activeStep = activeIdx >= 0 ? trace.steps[activeIdx] : trace.steps[0] ?? null;

  const isCell = (pos: [number, number] | undefined, r: number, c: number) =>
    pos !== undefined && pos[0] === r && pos[1] === c;

  return (
    <div className="space-y-5">
      <StagePlaybackBar
        stageTitle={
          !trace.isValid
            ? 'Enter valid keyword & letters'
            : activeIdx >= 0 && activeStep
              ? `Pair ${activeIdx + 1} of ${trace.steps.length}: ${activeStep.inA}${activeStep.inB} → ${activeStep.outA}${activeStep.outB} (${activeStep.rule})`
              : `5×5 Playfair Grid · ${trace.steps.length} Digraph Pairs`
        }
        isValid={trace.isValid}
        totalSteps={trace.steps.length}
        playback={playback}
        onPlayToggle={onPlayToggle}
        onStepForward={onStepForward}
        onStepBack={onStepBack}
        onResetPlayback={onResetPlayback}
        onSpeedChange={onSpeedChange}
      />

      {!trace.isValid ? (
        <div className="rounded-2xl border border-[#E2E5F0] bg-[#F8F9FC] p-6 text-sm text-slate-600">
          {trace.validationMessage}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* 5x5 Matrix */}
            <div className="md:col-span-6 rounded-2xl border border-[#E2E5F0] bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-sm font-bold text-slate-900">5×5 Key Square (I/J Merged)</span>
                <span className="text-xs font-mono text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg">
                  {trace.keyword}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1.5 sm:gap-2 max-w-[300px] mx-auto">
                {trace.matrix.map((row, r) =>
                  row.map((cell, c) => {
                    const isIn =
                      activeStep &&
                      (isCell(activeStep.posInA, r, c) || isCell(activeStep.posInB, r, c));
                    const isOut =
                      activeStep &&
                      (isCell(activeStep.posOutA, r, c) || isCell(activeStep.posOutB, r, c));

                    let cls =
                      'bg-[#F8F9FC] border-[#E2E5F0] text-slate-800';
                    if (isIn && isOut) {
                      cls = 'bg-violet-600 border-violet-700 text-white ring-2 ring-emerald-400';
                    } else if (isIn) {
                      cls = 'bg-violet-600 border-violet-700 text-white shadow-sm';
                    } else if (isOut) {
                      cls = 'bg-emerald-500 border-emerald-600 text-white shadow-sm';
                    }

                    return (
                      <div
                        key={`${r}-${c}`}
                        className={`aspect-square rounded-xl border flex flex-col items-center justify-center font-mono font-bold text-base sm:text-lg transition-all ${cls}`}
                      >
                        <span>{cell === 'I' ? 'I/J' : cell}</span>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-violet-600 inline-block" /> Input Pair
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Output Pair
                </span>
              </div>
            </div>

            {/* Active Rule Details */}
            {activeStep && (
              <div className="md:col-span-6 rounded-2xl border border-[#E2E5F0] bg-[#F8F9FC] p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono uppercase font-bold text-slate-500">
                    Active Pair #{activeStep.index + 1}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold border ${
                      activeStep.rule === 'Same Row'
                        ? 'bg-sky-50 text-sky-700 border-sky-200'
                        : activeStep.rule === 'Same Column'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-violet-50 text-violet-700 border-violet-200'
                    }`}
                  >
                    {activeStep.rule}
                  </span>
                </div>

                <div className="flex items-center justify-center gap-3 py-3 rounded-xl bg-white border border-[#E2E5F0]">
                  <span className="font-mono text-2xl font-extrabold text-violet-700 bg-violet-50 border border-violet-200 px-3.5 py-1.5 rounded-xl">
                    {activeStep.inA}{activeStep.inB}
                  </span>
                  <ArrowRight className="w-5 h-5 text-slate-400" />
                  <span className="font-mono text-2xl font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-xl">
                    {activeStep.outA}{activeStep.outB}
                  </span>
                </div>

                <p className="text-sm text-slate-700 font-medium leading-relaxed">
                  {activeStep.detail}
                </p>

                <div className="text-xs font-mono text-slate-500 space-y-1 pt-2 border-t border-[#E2E5F0]">
                  <div>
                    Prepared Input: <span className="text-slate-800 font-semibold break-all">{trace.preparedInput}</span>
                  </div>
                  <div>
                    Pairs Rule: double letters split with <span className="text-amber-700 font-semibold">X</span>; odd length padded with <span className="text-amber-700 font-semibold">X</span>.
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* All Digraph Chips */}
          <div className="rounded-2xl border border-[#E2E5F0] bg-white p-4">
            <div className="text-xs font-semibold text-slate-500 mb-3">
              All Digraph Pair Transformations
            </div>
            <div className="flex flex-wrap gap-2">
              {trace.steps.map((st, idx) => {
                const isSelected = activeIdx === idx;
                return (
                  <div
                    key={idx}
                    className={`rounded-xl border px-3 py-2 font-mono text-xs sm:text-sm transition-all ${
                      isSelected
                        ? 'border-violet-500 bg-violet-50 ring-2 ring-violet-200'
                        : 'border-[#E2E5F0] bg-[#F8F9FC]'
                    }`}
                  >
                    <span className="font-bold text-violet-700">{st.inA}{st.inB}</span>
                    <span className="mx-1 text-slate-400">→</span>
                    <span className="font-bold text-emerald-700">{st.outA}{st.outB}</span>
                    <div className="text-[10px] text-slate-500 mt-0.5">{st.rule}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 2. VERNAM STREAM CIPHER VISUALIZER
// ============================================================================

export function VernamVisualizer({
  trace,
  playback,
  onPlayToggle,
  onStepForward,
  onStepBack,
  onResetPlayback,
  onSpeedChange,
}: CommonStageProps & { trace: VernamTrace }) {
  const activeIdx =
    playback.stepIndex >= 0 && playback.stepIndex < trace.steps.length
      ? playback.stepIndex
      : -1;
  const activeStep = activeIdx >= 0 ? trace.steps[activeIdx] : trace.steps[0] ?? null;

  return (
    <div className="space-y-5">
      <StagePlaybackBar
        stageTitle={
          !trace.isValid
            ? 'Provide matching-length Vernam key'
            : activeIdx >= 0 && activeStep
              ? `Byte ${activeIdx + 1} of ${trace.steps.length}: ${activeStep.inDisplay} ⊕ ${activeStep.keyChar} = 0x${activeStep.outHex}`
              : `Bitwise Vernam Stream · ${trace.steps.length} Bytes (One-Time Key)`
        }
        isValid={trace.isValid}
        totalSteps={trace.steps.length}
        playback={playback}
        onPlayToggle={onPlayToggle}
        onStepForward={onStepForward}
        onStepBack={onStepBack}
        onResetPlayback={onResetPlayback}
        onSpeedChange={onSpeedChange}
      />

      {!trace.isValid ? (
        <div className="rounded-2xl border border-[#E2E5F0] bg-[#F8F9FC] p-6 text-sm text-slate-600">
          {trace.validationMessage}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Active 8-bit XOR alignment */}
          {activeStep && (
            <div className="rounded-2xl border border-[#E2E5F0] bg-white p-4 sm:p-5 overflow-x-auto">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-sm font-bold text-slate-900">
                  8-Bit XOR Breakdown (Index {activeStep.index})
                </span>
                <span className="text-xs font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  Key Used Once Only
                </span>
              </div>

              <div className="min-w-[300px] space-y-2.5 font-mono text-sm">
                <div className="flex items-center justify-between gap-4 rounded-xl bg-violet-50 border border-violet-200 px-3.5 py-2">
                  <span className="text-violet-800 font-semibold">
                    Input ({activeStep.inDisplay})
                  </span>
                  <span className="tracking-widest font-bold text-violet-900">
                    {activeStep.inBin}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2">
                  <span className="text-amber-800 font-semibold">
                    ⊕ Key ({activeStep.keyChar})
                  </span>
                  <span className="tracking-widest font-bold text-amber-900">
                    {activeStep.keyBin}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2">
                  <span className="text-emerald-800 font-semibold">
                    = Output (0x{activeStep.outHex} / {activeStep.outChar})
                  </span>
                  <span className="tracking-widest font-bold text-emerald-900">
                    {activeStep.outBin}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Byte Stream Strip */}
          <div className="rounded-2xl border border-[#E2E5F0] bg-[#F8F9FC] p-4">
            <div className="text-xs font-semibold text-slate-500 mb-3">
              Byte-by-Byte Stream Trace (Never Reuse Key Bytes)
            </div>
            <div className="overflow-x-auto pb-1">
              <div className="flex gap-2 min-w-max">
                {trace.steps.map((st, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl border px-3 py-2 text-center font-mono text-xs transition-all min-w-[72px] ${
                      activeIdx === idx
                        ? 'border-violet-500 bg-violet-50 ring-2 ring-violet-200'
                        : 'border-[#E2E5F0] bg-white'
                    }`}
                  >
                    <div className="text-[10px] text-slate-400">#{idx}</div>
                    <div className="font-bold text-violet-700 mt-0.5">{st.inDisplay}</div>
                    <div className="text-amber-700">⊕ {st.keyChar}</div>
                    <div className="mt-1 pt-1 border-t border-slate-100 font-bold text-emerald-700">
                      {trace.mode === 'encrypt' ? st.outHex : st.outChar}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 3. DES 16-ROUND FEISTEL VISUALIZER
// ============================================================================

export function DesVisualizer({
  trace,
  playback,
  onPlayToggle,
  onStepForward,
  onStepBack,
  onResetPlayback,
  onSpeedChange,
}: CommonStageProps & { trace: DesTrace }) {
  const activeIdx =
    playback.stepIndex >= 0 && playback.stepIndex < trace.rounds.length
      ? playback.stepIndex
      : -1;
  const activeRound =
    activeIdx >= 0 ? trace.rounds[activeIdx] : trace.rounds[0] ?? null;

  return (
    <div className="space-y-5">
      <StagePlaybackBar
        stageTitle={
          !trace.isValid
            ? 'Enter valid 64-bit key & text'
            : activeIdx >= 0 && activeRound
              ? `Block 1 · Feistel Round ${activeRound.round} of 16 (${trace.mode === 'decrypt' ? 'Reversed Subkeys' : 'Forward Subkeys'})`
              : `DES 64-Bit Block Cipher · ${trace.blockCount} Block${trace.blockCount === 1 ? '' : 's'} · 16 Rounds`
        }
        isValid={trace.isValid}
        totalSteps={trace.rounds.length}
        playback={playback}
        onPlayToggle={onPlayToggle}
        onStepForward={onStepForward}
        onStepBack={onStepBack}
        onResetPlayback={onResetPlayback}
        onSpeedChange={onSpeedChange}
      />

      {!trace.isValid ? (
        <div className="rounded-2xl border border-[#E2E5F0] bg-[#F8F9FC] p-6 text-sm text-slate-600">
          {trace.validationMessage}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Block 1 Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#E2E5F0] bg-white px-3.5 py-2.5">
              <div className="text-[11px] font-mono text-slate-500">Initial Block (64-bit)</div>
              <div className="font-mono text-xs sm:text-sm font-bold text-slate-900 break-all mt-0.5">
                {trace.initialBlockHex}
              </div>
            </div>
            <div className="rounded-xl border border-violet-200 bg-violet-50/70 px-3.5 py-2.5">
              <div className="text-[11px] font-mono text-violet-700">After IP (64-bit)</div>
              <div className="font-mono text-xs sm:text-sm font-bold text-violet-900 break-all mt-0.5">
                {trace.ipHex}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
              <div className="text-[11px] font-mono text-emerald-700">After FP (IP⁻¹)</div>
              <div className="font-mono text-xs sm:text-sm font-bold text-emerald-900 break-all mt-0.5">
                {trace.finalBlockHex}
              </div>
            </div>
          </div>

          {/* Active Feistel Round Diagram */}
          {activeRound && (
            <div className="rounded-2xl border border-[#E2E5F0] bg-white p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-base font-bold text-slate-950">
                  Feistel Round {activeRound.round} Structure
                </span>
                <span className="font-mono text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
                  Subkey K{activeRound.round}: {activeRound.subkeyHex}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-[#F8F9FC] p-3">
                  <div className="text-[11px] font-mono text-slate-500">L[{activeRound.round - 1}] (32-bit)</div>
                  <div className="font-mono text-sm font-bold text-slate-900 mt-0.5">
                    {activeRound.leftInHex}
                  </div>
                </div>
                <div className="rounded-xl border border-violet-200 bg-violet-50 p-3">
                  <div className="text-[11px] font-mono text-violet-700">R[{activeRound.round - 1}] (32-bit)</div>
                  <div className="font-mono text-sm font-bold text-violet-900 mt-0.5">
                    {activeRound.rightInHex}
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <ArrowDown className="w-4 h-4 text-slate-400" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center font-mono text-xs">
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-2.5">
                  <div className="text-amber-700 font-semibold">E(R) ⊕ K{activeRound.round} (48b)</div>
                  <div className="font-bold text-amber-950 mt-1 break-all">
                    {activeRound.expandedXorHex}
                  </div>
                </div>
                <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-2.5">
                  <div className="text-sky-700 font-semibold">8× S-Boxes (32b)</div>
                  <div className="font-bold text-sky-950 mt-1">{activeRound.sBoxHex}</div>
                </div>
                <div className="rounded-xl border border-fuchsia-200 bg-fuchsia-50/70 p-2.5">
                  <div className="text-fuchsia-700 font-semibold">P-Perm F(R,K)</div>
                  <div className="font-bold text-fuchsia-950 mt-1">{activeRound.fOutHex}</div>
                </div>
              </div>

              <div className="flex justify-center">
                <ArrowDown className="w-4 h-4 text-slate-400" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                  <div className="text-[11px] font-mono text-emerald-700">L[{activeRound.round}] = R[{activeRound.round - 1}]</div>
                  <div className="font-mono text-sm font-bold text-emerald-900 mt-0.5">
                    {activeRound.leftOutHex}
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                  <div className="text-[11px] font-mono text-emerald-700">R[{activeRound.round}] = L[{activeRound.round - 1}] ⊕ F</div>
                  <div className="font-mono text-sm font-bold text-emerald-900 mt-0.5">
                    {activeRound.rightOutHex}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Compact 16-Round Table */}
          <div className="rounded-2xl border border-[#E2E5F0] bg-white overflow-hidden">
            <div className="px-4 py-2.5 bg-[#F8F9FC] border-b border-[#E2E5F0] text-xs font-semibold text-slate-600">
              All 16 Feistel Rounds (Block 1 Trace)
            </div>
            <div className="overflow-x-auto max-h-[260px]">
              <table className="w-full text-left border-collapse min-w-[520px] font-mono text-xs">
                <thead className="sticky top-0 bg-white border-b border-[#E2E5F0] text-slate-500">
                  <tr>
                    <th className="py-2 px-3">Rnd</th>
                    <th className="py-2 px-3">Subkey (48b)</th>
                    <th className="py-2 px-3">L_out</th>
                    <th className="py-2 px-3">R_out</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F3F9]">
                  {trace.rounds.map((r, idx) => (
                    <tr
                      key={r.round}
                      className={activeIdx === idx ? 'bg-violet-50 font-bold text-violet-950' : 'text-slate-700'}
                    >
                      <td className="py-1.5 px-3">#{r.round}</td>
                      <td className="py-1.5 px-3 text-amber-800">{r.subkeyHex}</td>
                      <td className="py-1.5 px-3">{r.leftOutHex}</td>
                      <td className="py-1.5 px-3 text-emerald-800">{r.rightOutHex}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. RSA DIGITAL SIGNATURE VISUALIZER
// ============================================================================

export function RsaSignatureVisualizer({
  trace,
  playback,
  onPlayToggle,
  onStepForward,
  onStepBack,
  onResetPlayback,
  onSpeedChange,
}: CommonStageProps & { trace: RsaSignatureTrace }) {
  const activeIdx =
    playback.stepIndex >= 0 && playback.stepIndex < trace.steps.length
      ? playback.stepIndex
      : -1;

  return (
    <div className="space-y-5">
      <StagePlaybackBar
        stageTitle={
          !trace.isValid
            ? 'Configure valid primes p, q, e & input'
            : activeIdx >= 0
              ? `Step ${activeIdx + 1} of ${trace.steps.length}: ${trace.steps[activeIdx].title}`
              : trace.mode === 'encrypt'
                ? `RSA Sign · Public (e=${trace.e}, n=${trace.n}) · Private d=${trace.d}`
                : `RSA Verify · Result: ${trace.isAuthentic ? 'VALID SIGNATURE' : 'INVALID / TAMPERED'}`
        }
        isValid={trace.isValid}
        totalSteps={trace.steps.length}
        playback={playback}
        onPlayToggle={onPlayToggle}
        onStepForward={onStepForward}
        onStepBack={onStepBack}
        onResetPlayback={onResetPlayback}
        onSpeedChange={onSpeedChange}
      />

      {!trace.isValid ? (
        <div className="rounded-2xl border border-[#E2E5F0] bg-[#F8F9FC] p-6 text-sm text-slate-600">
          {trace.validationMessage}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Key Pair Summary Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-800">
                <KeyRound className="w-3.5 h-3.5" /> Public Key (Verify)
              </div>
              <div className="font-mono text-sm font-bold text-slate-950 mt-1">
                (e={trace.e}, n={trace.n})
              </div>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                <Lock className="w-3.5 h-3.5" /> Private Key (Sign)
              </div>
              <div className="font-mono text-sm font-bold text-slate-950 mt-1">
                (d={trace.d}, n={trace.n})
              </div>
            </div>
            <div
              className={`rounded-xl border p-3.5 ${
                trace.mode === 'decrypt'
                  ? trace.isAuthentic
                    ? 'border-emerald-300 bg-emerald-50'
                    : 'border-rose-300 bg-rose-50'
                  : 'border-sky-200 bg-sky-50/70'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                {trace.mode === 'decrypt' ? (
                  trace.isAuthentic ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 text-rose-600" />
                  )
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-sky-600" />
                )}
                <span>{trace.mode === 'decrypt' ? 'Verification Verdict' : 'Digest h = H(m) mod n'}</span>
              </div>
              <div
                className={`font-mono text-sm font-extrabold mt-1 ${
                  trace.mode === 'decrypt'
                    ? trace.isAuthentic
                      ? 'text-emerald-700'
                      : 'text-rose-700'
                    : 'text-sky-900'
                }`}
              >
                {trace.mode === 'decrypt'
                  ? trace.isAuthentic
                    ? 'AUTHENTIC (VALID)'
                    : 'TAMPERED (INVALID)'
                  : `${trace.hashModN} (${trace.messageHashHex})`}
              </div>
            </div>
          </div>

          {/* 4-Step Flow Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trace.steps.map((step, idx) => {
              const isHighlighted = activeIdx === idx;
              const isFailStep = trace.mode === 'decrypt' && idx === 3 && !trace.isAuthentic;
              return (
                <div
                  key={step.title}
                  className={`rounded-2xl border p-4 transition-all ${
                    isFailStep
                      ? 'border-rose-300 bg-rose-50/70'
                      : isHighlighted
                        ? 'border-violet-500 bg-violet-50/80 ring-2 ring-violet-200'
                        : 'border-[#E2E5F0] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono font-bold text-violet-700">
                      Step {idx + 1}
                    </span>
                    {trace.mode === 'decrypt' && idx === 3 && (
                      trace.isAuthentic ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600" />
                      )
                    )}
                  </div>
                  <h4 className="font-display text-base font-bold text-slate-950 mb-1.5">
                    {step.title}
                  </h4>
                  <div className="font-mono text-xs bg-[#F8F9FC] border border-[#E2E5F0] rounded-lg px-2.5 py-1.5 text-slate-700 break-all mb-2">
                    {step.formula}
                  </div>
                  <div className="font-mono text-xs sm:text-sm font-bold text-slate-950 break-all mb-1">
                    {step.result}
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{step.note}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
