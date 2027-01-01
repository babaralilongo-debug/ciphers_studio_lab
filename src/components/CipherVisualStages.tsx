import React, { useState } from 'react';
import { ArrowDown, ArrowRight, Eye, RotateCcw } from 'lucide-react';
import type { ColumnarPassTrace } from '../utils/doubleColumnarCipher';
import type {
  CaesarTrace,
  HillTrace,
  OtpTrace,
  RailFenceTrace,
  XorTrace,
} from '../utils/otherCiphers';
import type { PlaybackState } from './MatrixVisualizer';

// Shared Playback Bar
function PlaybackToolbar({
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

// ============================================================================
// 1. CAESAR CIPHER VISUALIZER
// ============================================================================

export function CaesarVisualizer({
  trace,
  playback,
  onPlayToggle,
  onStepForward,
  onStepBack,
  onResetPlayback,
  onSpeedChange,
}: {
  trace: CaesarTrace;
  playback: PlaybackState;
  onPlayToggle: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onResetPlayback: () => void;
  onSpeedChange: (ms: number) => void;
}) {
  const totalSteps = trace.steps.length;
  const activeIdx =
    playback.stepIndex >= 0 && playback.stepIndex < totalSteps
      ? playback.stepIndex
      : -1;
  const activeStep = activeIdx >= 0 ? trace.steps[activeIdx] : null;

  const stageTitle =
    totalSteps === 0
      ? 'Enter text to visualize alphabet shift'
      : activeIdx < 0
        ? `Full Alphabet Shift View (Shift = ${trace.normalizedShift})`
        : `Character ${activeIdx + 1} of ${totalSteps} · '${activeStep?.inputChar}' → '${activeStep?.outputChar}'`;

  return (
    <div className="space-y-5">
      <PlaybackToolbar
        stageTitle={stageTitle}
        isValid={totalSteps > 0}
        totalSteps={totalSteps}
        playback={playback}
        onPlayToggle={onPlayToggle}
        onStepForward={onStepForward}
        onStepBack={onStepBack}
        onResetPlayback={onResetPlayback}
        onSpeedChange={onSpeedChange}
      />

      {/* 26-Letter Shift Mapping Strip */}
      <div className="rounded-2xl border border-[#E2E5F0] bg-[#F9FAFD] p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950">
            26-Letter Shift Mapping ({trace.mode === 'encrypt' ? `+${trace.normalizedShift}` : `-${trace.normalizedShift}`} mod 26)
          </h3>
          <span className="text-sm font-mono text-violet-700 font-semibold">
            {trace.mode === 'encrypt' ? 'C = (P + k) mod 26' : 'P = (C - k) mod 26'}
          </span>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="grid grid-cols-13 gap-1.5 min-w-[540px] font-mono text-center">
            {trace.alphabetMap.map((pair, idx) => {
              const isHighlighted =
                activeStep?.isAlpha && activeStep.inputCode === idx;
              return (
                <div
                  key={pair.plain}
                  className={`rounded-xl border py-2 px-1 transition-all ${
                    isHighlighted
                      ? 'border-violet-500 bg-violet-100 shadow-xs'
                      : 'border-[#E2E6F2] bg-white'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-500">{pair.plain}</div>
                  <div className="text-[10px] text-slate-400 leading-none my-0.5">↓</div>
                  <div
                    className={`text-sm font-bold ${
                      isHighlighted ? 'text-violet-800' : 'text-emerald-700'
                    }`}
                  >
                    {pair.cipher}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Character-by-Character Transformation Cards */}
      <div className="rounded-2xl border border-[#E2E5F0] bg-[#F9FAFD] p-4 sm:p-6">
        <h3 className="font-display text-lg font-semibold text-slate-950 mb-4">
          Character-by-Character Trace
        </h3>
        {trace.steps.length === 0 ? (
          <p className="text-base text-slate-500">Enter message text on the left to trace each shift.</p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {trace.steps.map((step, idx) => {
              const isCurrent = activeIdx === idx;
              const isDimmed = activeIdx >= 0 && idx > activeIdx;
              return (
                <div
                  key={idx}
                  className={`rounded-xl border px-3 py-2.5 min-w-[72px] text-center font-mono transition-all ${
                    isCurrent
                      ? 'border-violet-500 bg-violet-50 shadow-xs'
                      : isDimmed
                        ? 'border-[#EAEDF6] bg-white opacity-45'
                        : 'border-[#E2E6F2] bg-white'
                  }`}
                >
                  <div className="text-base font-bold text-slate-900">
                    {step.inputChar === ' ' ? '⎵' : step.inputChar}
                  </div>
                  <div className="text-xs text-slate-500 my-0.5">
                    {step.isAlpha ? `${step.inputCode} → ${step.outputCode}` : 'keep'}
                  </div>
                  <div className="text-base font-bold text-violet-700">
                    {step.outputChar === ' ' ? '⎵' : step.outputChar}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 2. HILL CIPHER VISUALIZER (2x2 & 3x3 MOD 26)
// ============================================================================

export function HillVisualizer({
  trace,
  playback,
  onPlayToggle,
  onStepForward,
  onStepBack,
  onResetPlayback,
  onSpeedChange,
}: {
  trace: HillTrace;
  playback: PlaybackState;
  onPlayToggle: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onResetPlayback: () => void;
  onSpeedChange: (ms: number) => void;
}) {
  const n = trace.matrixSize;
  const blockLabel = n === 3 ? 'Trigraph' : 'Digraph';
  const totalSteps = trace.blocks.length;
  const activeIdx =
    playback.stepIndex >= 0 && playback.stepIndex < totalSteps
      ? playback.stepIndex
      : -1;

  const activeMatrix =
    trace.mode === 'encrypt'
      ? trace.keyMatrix.map((v) => ((v % 26) + 26) % 26)
      : trace.inverseMatrix ?? trace.keyMatrix;

  const stageTitle = !trace.isInvertible
    ? `${n}×${n} key matrix is not invertible mod 26`
    : totalSteps === 0
      ? `Enter text to compute ${n}×${n} ${blockLabel.toLowerCase()} vectors`
      : activeIdx < 0
        ? `All ${totalSteps} ${blockLabel} Vector Blocks (${n}×${n})`
        : `Block ${activeIdx + 1} of ${totalSteps} · "${trace.blocks[activeIdx].inChars.join('')}" → "${trace.blocks[activeIdx].outChars.join('')}"`;

  const matrixGridClass =
    n === 3
      ? 'grid grid-cols-3 gap-2 max-w-[208px] font-mono text-base sm:text-lg font-bold text-center'
      : 'grid grid-cols-2 gap-2 max-w-[140px] font-mono text-lg font-bold text-center';

  return (
    <div className="space-y-5">
      <PlaybackToolbar
        stageTitle={stageTitle}
        isValid={trace.isInvertible && totalSteps > 0}
        totalSteps={totalSteps}
        playback={playback}
        onPlayToggle={onPlayToggle}
        onStepForward={onStepForward}
        onStepBack={onStepBack}
        onResetPlayback={onResetPlayback}
        onSpeedChange={onSpeedChange}
      />

      {/* Key & Inverse Key Matrices */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
          <div className="text-sm font-semibold text-amber-800 mb-3">
            Encryption Key Matrix K ({n}×{n})
          </div>
          <div className={matrixGridClass}>
            {trace.keyMatrix.map((val, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-amber-300 bg-white py-2 text-slate-950 tabular-nums"
              >
                {val}
              </div>
            ))}
          </div>
          <div className="mt-3 text-sm font-mono text-slate-700 tabular-nums">
            det(K) = {trace.determinant} ≡ {trace.determinantMod26} (mod 26)
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
          <div className="text-sm font-semibold text-emerald-800 mb-3">
            Inverse Matrix K⁻¹ ({n}×{n} mod 26)
          </div>
          {trace.inverseMatrix ? (
            <>
              <div className={matrixGridClass}>
                {trace.inverseMatrix.map((val, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-emerald-300 bg-white py-2 text-slate-950 tabular-nums"
                  >
                    {val}
                  </div>
                ))}
              </div>
              <div className="mt-3 text-sm font-mono text-slate-700 tabular-nums">
                det⁻¹ ≡ {trace.detInverseMod26} (mod 26)
              </div>
            </>
          ) : (
            <p className="text-sm text-rose-700 font-medium">
              Not invertible mod 26 (gcd({trace.determinantMod26}, 26) ≠ 1).
            </p>
          )}
        </div>
      </div>

      {/* Vector Multiplication Blocks */}
      <div className="rounded-2xl border border-[#E2E5F0] bg-[#F9FAFD] p-4 sm:p-6">
        <h3 className="font-display text-lg font-semibold text-slate-950 mb-4">
          {n}×{n} Vector Multiplication Trace (mod 26)
        </h3>
        {trace.blocks.length === 0 ? (
          <p className="text-base text-slate-500">
            {trace.validationMessage || 'Enter alphabetic characters to compute matrix blocks.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {trace.blocks.map((blk, idx) => {
              const isCurrent = activeIdx === idx;
              const isDimmed = activeIdx >= 0 && idx > activeIdx;
              return (
                <div
                  key={blk.blockIndex}
                  className={`rounded-2xl border p-4 font-mono text-sm transition-all min-w-0 ${
                    isCurrent
                      ? 'border-violet-500 bg-violet-50 shadow-xs'
                      : isDimmed
                        ? 'border-[#EAEDF6] bg-white opacity-45'
                        : 'border-[#E2E6F2] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-xs font-semibold text-slate-500">
                      {blockLabel} #{blk.blockIndex + 1}
                      {blk.paddedCount > 0 ? ` · +${blk.paddedCount}X pad` : ''}
                    </span>
                    <span className="text-base font-bold text-violet-700">
                      {blk.inChars.join('')} → {blk.outChars.join('')}
                    </span>
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-500 mb-2 tabular-nums">
                    Input vector: [{blk.inNums.join(', ')}]ᵀ
                  </div>
                  <div className="text-xs sm:text-sm text-slate-700 space-y-1 tabular-nums overflow-x-auto">
                    {Array.from({ length: n }, (_, r) => {
                      const rowVals = activeMatrix.slice(r * n, r * n + n);
                      return (
                        <div key={r} className="whitespace-nowrap">
                          [{rowVals.join(' ')}] · [{blk.inNums.join(', ')}] ={' '}
                          <span className="text-slate-500">{blk.rawSums[r]}</span> ≡{' '}
                          <span className="font-bold text-slate-950">
                            {blk.outNums[r]}
                          </span>{' '}
                          (<span className="font-bold text-violet-700">{blk.outChars[r]}</span>)
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 3. SINGLE COLUMNAR TRANSPOSITION VISUALIZER
// ============================================================================

export function SingleColumnarVisualizer({
  trace,
  mode,
  playback,
  onPlayToggle,
  onStepForward,
  onStepBack,
  onResetPlayback,
  onSpeedChange,
}: {
  trace: ColumnarPassTrace;
  mode: 'encrypt' | 'decrypt';
  playback: PlaybackState;
  onPlayToggle: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onResetPlayback: () => void;
  onSpeedChange: (ms: number) => void;
}) {
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);
  const [pinnedCol, setPinnedCol] = useState<number | null>(null);

  const totalSteps = trace.cols;
  const activeRankStep =
    playback.stepIndex >= 0 && playback.stepIndex < totalSteps
      ? playback.stepIndex
      : -1;

  const activePlaybackCol =
    activeRankStep >= 0 ? trace.readSequence[activeRankStep] : null;
  const focusedCol = pinnedCol ?? hoveredCol ?? activePlaybackCol;

  const visibleSlices =
    activeRankStep < 0 ? trace.columnSlices.length : activeRankStep + 1;

  const stageTitle =
    trace.cols === 0 || trace.rows === 0
      ? 'Enter text and key to build grid'
      : activeRankStep < 0
        ? `Full Single Columnar Grid (${trace.rows} rows × ${trace.cols} cols)`
        : `Column ${activeRankStep + 1} of ${trace.cols} · Key '${trace.columnSlices[activeRankStep]?.keyChar}'`;

  return (
    <div className="space-y-5">
      <PlaybackToolbar
        stageTitle={stageTitle}
        isValid={trace.cols > 0 && trace.rows > 0}
        totalSteps={totalSteps}
        playback={playback}
        onPlayToggle={onPlayToggle}
        onStepForward={onStepForward}
        onStepBack={onStepBack}
        onResetPlayback={onResetPlayback}
        onSpeedChange={onSpeedChange}
      />

      <div className="rounded-2xl border border-[#E2E5F0] bg-[#F9FAFD] p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5">
          <div>
            <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950">
              {mode === 'encrypt'
                ? 'Single Columnar Transposition Grid'
                : 'Reverse Columnar Fill & Row Read'}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600 font-mono tabular-nums">
              <span className="font-semibold text-amber-700">
                Key: &ldquo;{trace.keyDisplay || '—'}&rdquo;
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {trace.rows} rows × {trace.cols} cols
              </span>
              {mode === 'encrypt' && trace.padCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-violet-700 font-medium">
                    +{trace.padCount} pad (&lsquo;{trace.padChar}&rsquo;)
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm text-slate-500">
            {pinnedCol !== null && (
              <button
                type="button"
                onClick={() => setPinnedCol(null)}
                className="inline-flex items-center gap-1.5 text-slate-700 hover:text-slate-950 font-medium cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Unpin col {pinnedCol + 1}</span>
              </button>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Eye className="w-4 h-4" />
              <span>Tap column to inspect</span>
            </span>
          </div>
        </div>

        {trace.cols === 0 || trace.rows === 0 ? (
          <p className="text-base text-slate-500">
            Enter text and a non-empty key to construct the columnar matrix.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto pb-2">
              <div className="inline-block min-w-full align-middle">
                <table className="border-separate border-spacing-1.5 sm:border-spacing-2 mx-auto">
                  <thead>
                    <tr>
                      <th className="w-10 text-right pr-2 text-xs sm:text-sm font-mono text-slate-400 font-medium pb-1.5">
                        Key
                      </th>
                      {trace.keyColumns.map((colMeta) => {
                        const isFocused = focusedCol === colMeta.colIndex;
                        return (
                          <th key={colMeta.colIndex} className="p-0">
                            <button
                              type="button"
                              onMouseEnter={() => setHoveredCol(colMeta.colIndex)}
                              onMouseLeave={() => setHoveredCol(null)}
                              onClick={() =>
                                setPinnedCol((p) =>
                                  p === colMeta.colIndex ? null : colMeta.colIndex
                                )
                              }
                              className={`w-10 sm:w-14 rounded-xl border px-1 sm:px-1.5 py-1.5 sm:py-2 text-center transition-all cursor-pointer ${
                                isFocused
                                  ? 'bg-amber-100 border-amber-500 text-amber-950 shadow-xs'
                                  : 'bg-white border-[#DDE2EE] text-slate-900 hover:border-violet-300'
                              }`}
                            >
                              <div className="font-mono text-sm sm:text-lg font-bold leading-none">
                                {colMeta.char === ' ' ? '⎵' : colMeta.char}
                              </div>
                              <div className="mt-1 sm:mt-1.5 text-[11px] sm:text-xs font-mono text-violet-700 font-semibold">
                                ({colMeta.readOrderRank})
                              </div>
                            </button>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {trace.grid.map((rowCells, rIdx) => (
                      <tr key={rIdx}>
                        <td className="w-8 sm:w-10 text-right pr-1.5 sm:pr-2 text-[11px] sm:text-sm font-mono tabular-nums text-slate-400 font-medium">
                          r{rIdx + 1}
                        </td>
                        {rowCells.map((cell) => {
                          const isColFocused = focusedCol === cell.col;
                          if (cell.isEmptyRagged) {
                            return (
                              <td key={cell.col} className="p-0">
                                <div className="w-10 sm:w-14 h-10 sm:h-12 rounded-xl border border-dashed border-slate-300 bg-slate-100/80 flex items-center justify-center text-xs font-mono text-slate-400">
                                  —
                                </div>
                              </td>
                            );
                          }
                          const isSpaceChar = cell.char === ' ';
                          return (
                            <td key={cell.col} className="p-0">
                              <div
                                onMouseEnter={() => setHoveredCol(cell.col)}
                                onMouseLeave={() => setHoveredCol(null)}
                                className={`w-10 sm:w-14 h-10 sm:h-12 rounded-xl flex flex-col items-center justify-center font-mono text-sm sm:text-lg font-bold transition-all ${
                                  cell.isPadding
                                    ? 'border border-dashed border-violet-300 bg-violet-50/70 text-violet-700'
                                    : isColFocused
                                      ? 'border border-amber-400 bg-amber-50 text-slate-950'
                                      : 'border border-[#E2E6F2] bg-white text-slate-900'
                                }`}
                              >
                                <span className={isSpaceChar ? 'text-amber-600' : ''}>
                                  {isSpaceChar ? '⎵' : cell.char}
                                </span>
                                {cell.isPadding && (
                                  <span className="text-[10px] leading-none text-violet-600 font-medium">
                                    pad
                                  </span>
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#E6E9F4]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-sm font-semibold text-slate-800">
                  {mode === 'encrypt'
                    ? `Read Columns in Rank Order 1..${trace.cols}`
                    : `Fill Columns in Rank Order 1..${trace.cols}`}
                </span>
                <span className="text-sm font-mono text-slate-600">
                  get_order(&ldquo;{trace.keyDisplay}&rdquo;) = [{trace.orderRanks.join(', ')}]
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {trace.columnSlices.slice(0, visibleSlices).map((slice) => (
                  <button
                    key={slice.colIndex}
                    type="button"
                    onMouseEnter={() => setHoveredCol(slice.colIndex)}
                    onMouseLeave={() => setHoveredCol(null)}
                    onClick={() =>
                      setPinnedCol((p) => (p === slice.colIndex ? null : slice.colIndex))
                    }
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-mono transition-colors cursor-pointer ${
                      focusedCol === slice.colIndex
                        ? 'border-amber-400 bg-amber-50 text-amber-950'
                        : 'border-[#DFE3EF] bg-white text-slate-700 hover:border-violet-300'
                    }`}
                  >
                    <span className="text-slate-500">
                      Col {slice.rank} ({slice.keyChar}):
                    </span>
                    <span className="font-semibold text-slate-950">
                      {slice.text.replace(/ /g, '⎵')}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 4. ONE-TIME PAD (OTP) VISUALIZER
// ============================================================================

export function OtpVisualizer({
  trace,
  playback,
  onPlayToggle,
  onStepForward,
  onStepBack,
  onResetPlayback,
  onSpeedChange,
}: {
  trace: OtpTrace;
  playback: PlaybackState;
  onPlayToggle: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onResetPlayback: () => void;
  onSpeedChange: (ms: number) => void;
}) {
  const totalSteps = trace.steps.length;
  const activeIdx =
    playback.stepIndex >= 0 && playback.stepIndex < totalSteps
      ? playback.stepIndex
      : -1;

  const stageTitle = !trace.isValid
    ? 'Provide a key at least as long as the message letters'
    : activeIdx < 0
      ? `Full One-Time Pad Alignment (${trace.alphaCount} letters paired)`
      : `Position ${activeIdx + 1} of ${totalSteps}`;

  return (
    <div className="space-y-5">
      <PlaybackToolbar
        stageTitle={stageTitle}
        isValid={trace.isValid && totalSteps > 0}
        totalSteps={totalSteps}
        playback={playback}
        onPlayToggle={onPlayToggle}
        onStepForward={onStepForward}
        onStepBack={onStepBack}
        onResetPlayback={onResetPlayback}
        onSpeedChange={onSpeedChange}
      />

      <div className="rounded-2xl border border-[#E2E5F0] bg-[#F9FAFD] p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950">
            Modular Addition / Subtraction Alignment (mod 26)
          </h3>
          <span className="text-sm font-mono text-violet-700 font-semibold">
            {trace.mode === 'encrypt' ? 'C = (P + K) mod 26' : 'P = (C - K + 26) mod 26'}
          </span>
        </div>

        {!trace.isValid ? (
          <p className="text-base text-slate-600">{trace.validationMessage}</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {trace.steps.map((step, idx) => {
              const isCurrent = activeIdx === idx;
              const isDimmed = activeIdx >= 0 && idx > activeIdx;
              return (
                <div
                  key={idx}
                  className={`rounded-2xl border p-3 min-w-[84px] text-center font-mono transition-all ${
                    isCurrent
                      ? 'border-violet-500 bg-violet-50 shadow-xs'
                      : isDimmed
                        ? 'border-[#EAEDF6] bg-white opacity-45'
                        : 'border-[#E2E6F2] bg-white'
                  }`}
                >
                  <div className="text-base font-bold text-slate-950">
                    {step.textChar === ' ' ? '⎵' : step.textChar}
                    {step.isAlpha && (
                      <span className="text-xs font-normal text-slate-500 ml-1">
                        ({step.textNum})
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-amber-700 my-1">
                    {step.isAlpha ? (
                      <>
                        {trace.mode === 'encrypt' ? '+' : '−'} {step.keyChar} ({step.keyNum})
                      </>
                    ) : (
                      <span className="text-slate-400">pass</span>
                    )}
                  </div>
                  <div className="pt-1 border-t border-[#EAEDF6] text-base font-bold text-emerald-700">
                    {step.outputChar === ' ' ? '⎵' : step.outputChar}
                    {step.isAlpha && (
                      <span className="text-xs font-normal text-slate-500 ml-1">
                        ({step.outputNum})
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 5. XOR CIPHER VISUALIZER (8-BIT BINARY GATE TRACE)
// ============================================================================

export function XorVisualizer({
  trace,
  playback,
  onPlayToggle,
  onStepForward,
  onStepBack,
  onResetPlayback,
  onSpeedChange,
}: {
  trace: XorTrace;
  playback: PlaybackState;
  onPlayToggle: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onResetPlayback: () => void;
  onSpeedChange: (ms: number) => void;
}) {
  const totalSteps = trace.steps.length;
  const activeIdx =
    playback.stepIndex >= 0 && playback.stepIndex < totalSteps
      ? playback.stepIndex
      : -1;

  const stageTitle = !trace.isValid
    ? 'Enter valid input and XOR key'
    : activeIdx < 0
      ? `All ${totalSteps} Bytes · 8-Bit XOR Gate Alignment`
      : `Byte ${activeIdx + 1} of ${totalSteps} · ${trace.steps[activeIdx].inBin} ⊕ ${trace.steps[activeIdx].keyBin}`;

  return (
    <div className="space-y-5">
      <PlaybackToolbar
        stageTitle={stageTitle}
        isValid={trace.isValid && totalSteps > 0}
        totalSteps={totalSteps}
        playback={playback}
        onPlayToggle={onPlayToggle}
        onStepForward={onStepForward}
        onStepBack={onStepBack}
        onResetPlayback={onResetPlayback}
        onSpeedChange={onSpeedChange}
      />

      <div className="rounded-2xl border border-[#E2E5F0] bg-[#F9FAFD] p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950">
            Bitwise 8-Bit XOR Inspector (Byte ⊕ Key)
          </h3>
          <span className="text-sm font-mono text-violet-700 font-semibold">
            0⊕0=0 · 1⊕1=0 · 0⊕1=1
          </span>
        </div>

        {!trace.isValid ? (
          <p className="text-base text-slate-600">{trace.validationMessage}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {trace.steps.map((step, idx) => {
              const isCurrent = activeIdx === idx;
              const isDimmed = activeIdx >= 0 && idx > activeIdx;
              return (
                <div
                  key={idx}
                  className={`rounded-2xl border p-4 font-mono text-sm transition-all ${
                    isCurrent
                      ? 'border-violet-500 bg-violet-50 shadow-xs'
                      : isDimmed
                        ? 'border-[#EAEDF6] bg-white opacity-45'
                        : 'border-[#E2E6F2] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span>Byte #{idx + 1}</span>
                    <span className="font-semibold text-violet-700">
                      0x{step.outHex} (ASCII: &lsquo;{step.outChar}&rsquo;)
                    </span>
                  </div>
                  <div className="space-y-1.5 tabular-nums">
                    <div className="flex items-center justify-between text-slate-800">
                      <span>In ({step.inLabel}):</span>
                      <span className="font-semibold">{step.inBin}</span>
                    </div>
                    <div className="flex items-center justify-between text-amber-700">
                      <span>Key ({step.keyChar}):</span>
                      <span className="font-semibold">{step.keyBin}</span>
                    </div>
                    <div className="pt-1.5 border-t border-[#EAEDF6] flex items-center justify-between text-emerald-700 font-bold">
                      <span>XOR (⊕):</span>
                      <span>{step.outBin}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Summary connector */}
      <div className="rounded-2xl border border-violet-200 bg-violet-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="inline-flex items-center gap-2 font-semibold text-slate-800">
          <ArrowDown className="w-4 h-4 text-violet-600" />
          <span>Self-Inverse Rule: (P ⊕ K) ⊕ K = P</span>
        </span>
        <span className="inline-flex items-center gap-2 font-mono text-violet-800 font-semibold">
          <span>{trace.steps.length} bytes</span>
          <ArrowRight className="w-4 h-4 text-violet-400" />
          <span>{trace.outputHex || '—'}</span>
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// 6. RAIL FENCE CIPHER VISUALIZER (ZIGZAG FENCE GRID)
// ============================================================================

const RAIL_COLORS = [
  { badge: 'bg-teal-100 text-teal-800 border-teal-200', cell: 'border-teal-300 bg-teal-50/90 text-teal-950', active: 'border-teal-600 bg-teal-200 ring-2 ring-teal-500/30 text-slate-950' },
  { badge: 'bg-violet-100 text-violet-800 border-violet-200', cell: 'border-violet-300 bg-violet-50/90 text-violet-950', active: 'border-violet-600 bg-violet-200 ring-2 ring-violet-500/30 text-slate-950' },
  { badge: 'bg-amber-100 text-amber-800 border-amber-200', cell: 'border-amber-300 bg-amber-50/90 text-amber-950', active: 'border-amber-600 bg-amber-200 ring-2 ring-amber-500/30 text-slate-950' },
  { badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', cell: 'border-emerald-300 bg-emerald-50/90 text-emerald-950', active: 'border-emerald-600 bg-emerald-200 ring-2 ring-emerald-500/30 text-slate-950' },
  { badge: 'bg-sky-100 text-sky-800 border-sky-200', cell: 'border-sky-300 bg-sky-50/90 text-sky-950', active: 'border-sky-600 bg-sky-200 ring-2 ring-sky-500/30 text-slate-950' },
  { badge: 'bg-rose-100 text-rose-800 border-rose-200', cell: 'border-rose-300 bg-rose-50/90 text-rose-950', active: 'border-rose-600 bg-rose-200 ring-2 ring-rose-500/30 text-slate-950' },
];

export function RailFenceVisualizer({
  trace,
  playback,
  onPlayToggle,
  onStepForward,
  onStepBack,
  onResetPlayback,
  onSpeedChange,
}: {
  trace: RailFenceTrace;
  playback: PlaybackState;
  onPlayToggle: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onResetPlayback: () => void;
  onSpeedChange: (ms: number) => void;
}) {
  const totalSteps = trace.steps.length;
  const activeIdx =
    playback.stepIndex >= 0 && playback.stepIndex < totalSteps
      ? playback.stepIndex
      : -1;
  const activeStep = activeIdx >= 0 ? trace.steps[activeIdx] : null;

  const stageTitle = !trace.isValid
    ? 'Enter text and a rail count of at least 2'
    : activeIdx < 0
      ? `Full Zigzag Pattern (${trace.rails} rails · ${totalSteps} chars)`
      : `Step ${activeIdx + 1} of ${totalSteps} · Rail ${(activeStep?.rail ?? 0) + 1} · '${activeStep?.displayChar}'`;

  return (
    <div className="space-y-5">
      <PlaybackToolbar
        stageTitle={stageTitle}
        isValid={trace.isValid && totalSteps > 0}
        totalSteps={totalSteps}
        playback={playback}
        onPlayToggle={onPlayToggle}
        onStepForward={onStepForward}
        onStepBack={onStepBack}
        onResetPlayback={onResetPlayback}
        onSpeedChange={onSpeedChange}
      />

      {/* Zigzag Fence Grid */}
      <div className="rounded-2xl border border-[#E2E5F0] bg-[#F9FAFD] p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950">
            Zigzag Rail Matrix ({trace.rails} Rails)
          </h3>
          <span className="text-xs sm:text-sm font-mono text-teal-700 font-semibold">
            {trace.mode === 'encrypt'
              ? 'Write zigzag ↓↑ · Read rows →'
              : 'Fill rows → · Read zigzag ↓↑'}
          </span>
        </div>

        {!trace.isValid ? (
          <p className="text-base text-slate-600">{trace.validationMessage}</p>
        ) : (
          <div className="overflow-x-auto pb-2 -mx-1 px-1">
            <div className="inline-flex flex-col gap-2 min-w-max">
              {/* Column Index Ruler */}
              <div className="flex items-center gap-1.5">
                <div className="w-14 sm:w-16 shrink-0 text-[10px] sm:text-xs font-mono font-semibold text-slate-400">
                  Col →
                </div>
                {trace.pattern.map((_, colIdx) => (
                  <div
                    key={`col-${colIdx}`}
                    className={`w-8 sm:w-10 text-center text-[10px] sm:text-xs font-mono tabular-nums ${
                      activeIdx === colIdx
                        ? 'text-teal-700 font-bold'
                        : 'text-slate-400'
                    }`}
                  >
                    {colIdx + 1}
                  </div>
                ))}
              </div>

              {/* Rail Rows */}
              {trace.grid.map((rowCells, railIdx) => {
                const palette = RAIL_COLORS[railIdx % RAIL_COLORS.length];
                return (
                  <div key={`rail-${railIdx}`} className="flex items-center gap-1.5">
                    <div
                      className={`w-14 sm:w-16 shrink-0 rounded-lg border px-1.5 sm:px-2 py-1 text-center text-[11px] sm:text-xs font-mono font-bold ${palette.badge}`}
                    >
                      R{railIdx + 1}
                    </div>
                    {rowCells.map((cell, colIdx) => {
                      if (cell === null) {
                        return (
                          <div
                            key={`cell-${railIdx}-${colIdx}`}
                            className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg border border-dashed border-[#E2E6F2] bg-white/50 flex items-center justify-center text-[10px] text-slate-300 font-mono"
                          >
                            ·
                          </div>
                        );
                      }

                      const isCurrent = activeIdx === colIdx && activeStep?.rail === railIdx;
                      const isDimmed = activeIdx >= 0 && colIdx > activeIdx;
                      const display = cell === ' ' ? '⎵' : cell;

                      return (
                        <div
                          key={`cell-${railIdx}-${colIdx}`}
                          className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg border flex items-center justify-center font-mono text-xs sm:text-sm font-bold transition-all ${
                            isCurrent
                              ? palette.active
                              : isDimmed
                                ? 'border-[#E2E6F2] bg-white text-slate-300 opacity-50'
                                : palette.cell
                          }`}
                          title={`Col ${colIdx + 1}, Rail ${railIdx + 1}: ${cell === ' ' ? 'Space' : cell}`}
                        >
                          <span className={cell === ' ' ? 'text-amber-600' : ''}>
                            {display}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Per-Rail Readout Cards */}
      {trace.isValid && (
        <div className="rounded-2xl border border-[#E2E5F0] bg-[#F9FAFD] p-4 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-base sm:text-lg font-semibold text-slate-950">
              {trace.mode === 'encrypt'
                ? 'Rail-by-Rail Ciphertext Readout'
                : 'Rail-by-Rail Ciphertext Slices'}
            </h3>
            <span className="text-xs font-mono text-slate-500">
              Spaces shown as ⎵
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {trace.rowSummaries.map((summary) => {
              const palette = RAIL_COLORS[summary.railIndex % RAIL_COLORS.length];
              return (
                <div
                  key={`summary-${summary.railIndex}`}
                  className="rounded-xl border border-[#E2E6F2] bg-white px-3.5 py-2.5 flex items-center gap-3 min-w-0"
                >
                  <span
                    className={`rounded-lg border px-2 py-1 text-xs font-mono font-bold shrink-0 ${palette.badge}`}
                  >
                    Rail {summary.railIndex + 1}
                  </span>
                  <span className="font-mono text-sm font-semibold text-slate-900 truncate flex-1 min-w-0">
                    {summary.displayText || '—'}
                  </span>
                  <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                    {summary.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Output Connector */}
      {trace.isValid && (
        <div className="rounded-2xl border border-teal-200 bg-teal-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="inline-flex items-center gap-2 font-semibold text-slate-800">
            <ArrowDown className="w-4 h-4 text-teal-600" />
            <span>
              {trace.mode === 'encrypt'
                ? 'Concatenated Rails (R1 + R2 + ...)'
                : 'Zigzag Path Recovery'}
            </span>
          </span>
          <span className="font-mono text-teal-800 font-semibold break-all">
            {trace.outputText.replace(/ /g, '⎵')}
          </span>
        </div>
      )}
    </div>
  );
}

