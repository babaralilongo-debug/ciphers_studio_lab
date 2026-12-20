import React, { useState } from 'react';
import { ArrowDown, ArrowRight, Eye, RotateCcw } from 'lucide-react';
import type { CipherMode, ColumnarPassTrace, DoubleColumnarTrace } from '../utils/doubleColumnarCipher';

export interface PlaybackState {
  isPlaying: boolean;
  /** -1 means full overview (all steps visible); 0..totalSteps-1 animates column-by-column */
  stepIndex: number;
  speedMs: number;
}

function formatVisibleSpaces(text: string): string {
  return text.replace(/ /g, '⎵');
}

interface SinglePassMatrixProps {
  trace: ColumnarPassTrace;
  mode: CipherMode;
  keyIdentity: 1 | 2;
  activeRankStep: number;
  isPassCompleted: boolean;
  isPassPending: boolean;
}

function SinglePassMatrix({
  trace,
  mode,
  keyIdentity,
  activeRankStep,
  isPassCompleted,
  isPassPending,
}: SinglePassMatrixProps) {
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);
  const [pinnedCol, setPinnedCol] = useState<number | null>(null);

  const inspectedCol = pinnedCol ?? hoveredCol;

  const isKey1 = keyIdentity === 1;
  const accentText = isKey1 ? 'text-amber-700' : 'text-emerald-700';
  const accentBorder = isKey1 ? 'border-amber-400' : 'border-emerald-400';
  const accentCellBg = isKey1 ? 'bg-amber-50' : 'bg-emerald-50';
  const accentHeaderActive = isKey1
    ? 'bg-amber-100 border-amber-500 text-amber-950 shadow-xs'
    : 'bg-emerald-100 border-emerald-500 text-emerald-950 shadow-xs';
  const accentSliceActive = isKey1
    ? 'border-amber-400 bg-amber-50 text-amber-950'
    : 'border-emerald-400 bg-emerald-50 text-emerald-950';

  const passTitle =
    mode === 'encrypt'
      ? trace.passNumber === 1
        ? 'Round 1: Encrypt with Key 1'
        : 'Round 2: Encrypt with Key 2'
      : trace.passNumber === 1
        ? 'Round 1: Decrypt with Key 2 First'
        : 'Round 2: Decrypt with Key 1 Second';

  const keyLabel = isKey1 ? 'Key 1' : 'Key 2';

  if (trace.cols === 0 || trace.rows === 0) {
    return (
      <div className="rounded-2xl border border-[#E2E5F0] bg-[#F8F9FC] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h3 className="font-display text-lg font-semibold text-slate-900">{passTitle}</h3>
          <span className={`text-sm font-mono font-semibold ${accentText}`}>
            {keyLabel}: {trace.keyDisplay || '—'}
          </span>
        </div>
        <p className="text-base text-slate-500">
          Provide text and a non-empty key to generate the {trace.cols || 'N'}-column transposition grid.
        </p>
      </div>
    );
  }

  const activePlaybackCol =
    activeRankStep >= 0 && activeRankStep < trace.readSequence.length
      ? trace.readSequence[activeRankStep]
      : null;

  const focusedCol = inspectedCol ?? activePlaybackCol;

  const visibleSliceCount = isPassPending
    ? 0
    : isPassCompleted || activeRankStep < 0
      ? trace.columnSlices.length
      : activeRankStep + 1;

  return (
    <div
      className={`rounded-2xl border bg-[#F9FAFD] p-4 sm:p-6 transition-opacity duration-200 ${
        isPassPending ? 'border-[#E7EAF3] opacity-60' : 'border-[#E2E5F0]'
      }`}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950">{passTitle}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-slate-600 font-mono tabular-nums">
            <span className={`font-semibold ${accentText}`}>
              {keyLabel}: &ldquo;{trace.keyDisplay}&rdquo;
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
            {mode === 'decrypt' && trace.trimmedPadCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-violet-700 font-medium">
                  -{trace.trimmedPadCount} pad removed
                </span>
              </>
            )}
            {mode === 'decrypt' && trace.fullCols < trace.cols && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-rose-700 font-medium">
                  {trace.fullCols} full cols, {trace.cols - trace.fullCols} short cols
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
              className="inline-flex items-center gap-1.5 text-slate-700 hover:text-slate-950 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Unpin col {pinnedCol + 1}</span>
            </button>
          )}
          <span className="inline-flex items-center gap-1.5 text-slate-500 whitespace-nowrap shrink-0">
            <Eye className="w-4 h-4" />
            <span>Tap column to inspect</span>
          </span>
        </div>
      </div>

      {/* Interactive Transposition Grid */}
      <div className="overflow-x-auto pb-2 -mx-1 px-1">
        <div className="inline-block min-w-full align-middle">
          <table className="border-separate border-spacing-1.5 sm:border-spacing-2 mx-auto">
            <thead>
              <tr>
                <th className="w-9 sm:w-11 text-right pr-2 text-xs sm:text-sm font-mono text-slate-400 font-medium align-bottom pb-1.5">
                  Key
                </th>
                {trace.keyColumns.map((colMeta) => {
                  const isFocused = focusedCol === colMeta.colIndex;
                  const isProcessedInPlayback =
                    activeRankStep >= 0 && colMeta.readOrderRank - 1 <= activeRankStep;

                  return (
                    <th key={colMeta.colIndex} className="p-0 align-bottom">
                      <button
                        type="button"
                        onMouseEnter={() => setHoveredCol(colMeta.colIndex)}
                        onMouseLeave={() => setHoveredCol(null)}
                        onClick={() =>
                          setPinnedCol((prev) =>
                            prev === colMeta.colIndex ? null : colMeta.colIndex
                          )
                        }
                        title={`Key '${colMeta.char}' · Rank ${colMeta.readOrderRank}`}
                        className={`w-10 sm:w-14 rounded-xl border px-1 sm:px-1.5 py-1.5 sm:py-2 text-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                          isFocused
                            ? accentHeaderActive
                            : isProcessedInPlayback
                              ? 'bg-violet-50 border-violet-300 text-slate-900'
                              : 'bg-white border-[#DDE2EE] text-slate-900 hover:border-violet-300'
                        }`}
                      >
                        <div className="font-mono text-sm sm:text-lg font-bold leading-none">
                          {colMeta.char === ' ' ? '⎵' : colMeta.char}
                        </div>
                        <div className="mt-1 sm:mt-1.5 flex items-center justify-center text-[11px] sm:text-xs font-mono tabular-nums">
                          <span className={isFocused ? accentText : 'text-violet-700 font-semibold'}>
                            ({colMeta.readOrderRank})
                          </span>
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
                  <td className="w-8 sm:w-11 text-right pr-1.5 sm:pr-2 text-[11px] sm:text-sm font-mono tabular-nums text-slate-400 font-medium">
                    r{rIdx + 1}
                  </td>
                  {rowCells.map((cell) => {
                    const isColFocused = focusedCol === cell.col;
                    const rankZeroBased = trace.keyColumns[cell.col].readOrderRank - 1;

                    const isRevealedInDecrypt =
                      mode === 'decrypt' &&
                      activeRankStep >= 0 &&
                      !isPassPending &&
                      rankZeroBased <= activeRankStep;
                    const isReadInEncrypt =
                      mode === 'encrypt' &&
                      activeRankStep >= 0 &&
                      !isPassPending &&
                      rankZeroBased <= activeRankStep;

                    const showEmptyPlaceholder =
                      isPassPending ||
                      (mode === 'decrypt' && activeRankStep >= 0 && !isRevealedInDecrypt);

                    if (cell.isEmptyRagged) {
                      return (
                        <td key={cell.col} className="p-0">
                          <div
                            className="w-10 sm:w-14 h-10 sm:h-12 rounded-xl border border-dashed border-slate-300 bg-slate-100/80 flex items-center justify-center text-xs font-mono text-slate-400"
                            title="Short column slot (empty)"
                          >
                            —
                          </div>
                        </td>
                      );
                    }

                    const isSpaceChar = cell.char === ' ';
                    const displayChar = isSpaceChar ? '⎵' : cell.char;

                    return (
                      <td key={cell.col} className="p-0">
                        <div
                          onMouseEnter={() => setHoveredCol(cell.col)}
                          onMouseLeave={() => setHoveredCol(null)}
                          title={
                            cell.isPadding
                              ? `Padding character ('${cell.char}')`
                              : isSpaceChar
                                ? 'Space character'
                                : cell.char
                          }
                          className={`w-10 sm:w-14 h-10 sm:h-12 rounded-xl flex flex-col items-center justify-center font-mono text-sm sm:text-lg font-bold transition-all duration-150 ${
                            cell.isPadding
                              ? isColFocused
                                ? `border border-dashed ${accentBorder} ${accentCellBg} text-violet-900`
                                : 'border border-dashed border-violet-300 bg-violet-50/70 text-violet-700'
                              : isColFocused
                                ? `border ${accentBorder} ${accentCellBg} text-slate-950 shadow-2xs`
                                : isReadInEncrypt || isRevealedInDecrypt
                                  ? 'border border-violet-200 bg-violet-50/50 text-slate-900'
                                  : 'border border-[#E2E6F2] bg-white text-slate-900'
                          }`}
                        >
                          {showEmptyPlaceholder ? (
                            <span className="text-slate-300 text-sm">·</span>
                          ) : (
                            <span className={isSpaceChar ? 'text-amber-600' : ''}>
                              {displayChar}
                            </span>
                          )}
                          {cell.isPadding && !showEmptyPlaceholder && (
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

      {/* Column Read/Write Order Strip */}
      <div className="mt-5 pt-4 border-t border-[#E6E9F4]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-sm font-semibold text-slate-800">
            {mode === 'encrypt'
              ? `Read Columns Top-to-Bottom (Rank 1 to ${trace.cols})`
              : `Fill Columns (Rank 1 to ${trace.cols}), Then Read Rows`}
          </span>
          <span className="text-sm font-mono tabular-nums text-slate-600">
            get_order(&ldquo;{trace.keyDisplay}&rdquo;) = [{trace.orderRanks.join(', ')}]
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {trace.columnSlices.slice(0, visibleSliceCount).map((slice) => {
            const isFocused = focusedCol === slice.colIndex;
            return (
              <button
                key={slice.colIndex}
                type="button"
                onMouseEnter={() => setHoveredCol(slice.colIndex)}
                onMouseLeave={() => setHoveredCol(null)}
                onClick={() =>
                  setPinnedCol((prev) =>
                    prev === slice.colIndex ? null : slice.colIndex
                  )
                }
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-mono tabular-nums transition-colors cursor-pointer ${
                  isFocused
                    ? accentSliceActive
                    : 'border-[#DFE3EF] bg-white text-slate-700 hover:border-violet-300'
                }`}
              >
                <span className="text-slate-500">
                  Col {slice.rank} ({slice.keyChar}):
                </span>
                <span className="font-semibold tracking-wider text-slate-950">
                  {formatVisibleSpaces(slice.text)}
                </span>
              </button>
            );
          })}
          {visibleSliceCount === 0 && (
            <span className="text-sm text-slate-500 font-mono">
              Waiting for Round 1 to complete...
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

interface MatrixVisualizerProps {
  trace: DoubleColumnarTrace;
  playback: PlaybackState;
  onPlayToggle: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onResetPlayback: () => void;
  onSpeedChange: (speedMs: number) => void;
}

export function MatrixVisualizer({
  trace,
  playback,
  onPlayToggle,
  onStepForward,
  onStepBack,
  onResetPlayback,
  onSpeedChange,
}: MatrixVisualizerProps) {
  const cols1 = trace.pass1.cols;
  const cols2 = trace.pass2.cols;
  const totalSteps = cols1 + cols2;

  let pass1ActiveStep = -1;
  let pass1Completed = true;
  let pass1Pending = false;

  let pass2ActiveStep = -1;
  let pass2Completed = true;
  let pass2Pending = false;

  if (playback.stepIndex >= 0 && trace.isValid) {
    if (playback.stepIndex < cols1) {
      pass1ActiveStep = playback.stepIndex;
      pass1Completed = false;
      pass1Pending = false;

      pass2ActiveStep = -1;
      pass2Completed = false;
      pass2Pending = true;
    } else {
      pass1ActiveStep = cols1 - 1;
      pass1Completed = true;
      pass1Pending = false;

      pass2ActiveStep = Math.min(playback.stepIndex - cols1, cols2 - 1);
      pass2Completed = playback.stepIndex >= totalSteps - 1;
      pass2Pending = false;
    }
  }

  const pass1KeyIdentity: 1 | 2 = trace.mode === 'encrypt' ? 1 : 2;
  const pass2KeyIdentity: 1 | 2 = trace.mode === 'encrypt' ? 2 : 1;

  const currentStageLabel = !trace.isValid
    ? 'Awaiting valid input and keys'
    : playback.stepIndex < 0
      ? 'Full Pipeline View (Both Rounds Visible)'
      : playback.stepIndex < cols1
        ? `Animating Round 1 · Column ${playback.stepIndex + 1} of ${cols1}`
        : `Animating Round 2 · Column ${playback.stepIndex - cols1 + 1} of ${cols2}`;

  return (
    <div className="space-y-5">
      {/* Playback & Stage Toolbar */}
      <div className="rounded-2xl border border-[#E2E5F0] bg-[#F8F9FC] px-3.5 sm:px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-medium text-slate-500">Step-by-Step Transposition Stage</div>
          <div className="text-sm sm:text-base font-semibold text-slate-950 mt-0.5 tabular-nums">
            {currentStageLabel}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="flex flex-wrap items-center justify-center gap-1 rounded-xl bg-white p-1 border border-[#E2E5F0] w-full sm:w-auto">
            <button
              type="button"
              onClick={onStepBack}
              disabled={!trace.isValid || totalSteps === 0}
              className="px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-100 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={onPlayToggle}
              disabled={!trace.isValid || totalSteps === 0}
              className="px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {playback.isPlaying ? 'Pause' : playback.stepIndex >= 0 ? 'Resume' : 'Animate Steps'}
            </button>
            <button
              type="button"
              onClick={onStepForward}
              disabled={!trace.isValid || totalSteps === 0}
              className="px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-100 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Next
            </button>
            <button
              type="button"
              onClick={onResetPlayback}
              disabled={!trace.isValid}
              className="px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Show All
            </button>
          </div>

          {/* Speed Selector */}
          <div className="flex items-center justify-center gap-1 rounded-xl bg-white p-1 border border-[#E2E5F0] w-full sm:w-auto">
            {[
              { label: 'Slow', ms: 1100 },
              { label: 'Normal', ms: 650 },
              { label: 'Fast', ms: 320 },
            ].map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => onSpeedChange(option.ms)}
                className={`flex-1 sm:flex-initial px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  playback.speedMs === option.ms
                    ? 'bg-violet-100 text-violet-800 font-semibold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Round 1 Matrix */}
      <SinglePassMatrix
        trace={trace.pass1}
        mode={trace.mode}
        keyIdentity={pass1KeyIdentity}
        activeRankStep={pass1ActiveStep}
        isPassCompleted={pass1Completed}
        isPassPending={pass1Pending}
      />

      {/* Intermediate Transfer Connector */}
      <div className="rounded-2xl border border-violet-200 bg-violet-50/70 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-sm text-slate-800">
          <ArrowDown className="w-4 h-4 text-violet-600 shrink-0" />
          <span className="font-semibold">
            {trace.mode === 'encrypt'
              ? 'Intermediate Ciphertext (Round 1 → Round 2)'
              : 'Intermediate Text (After Key 2 Decrypt & Pad Trim)'}
          </span>
        </div>
        <div className="font-mono text-sm sm:text-base font-semibold tracking-wider text-violet-800 break-all">
          {trace.isValid ? (
            pass1Completed || playback.stepIndex < 0 ? (
              formatVisibleSpaces(trace.intermediateText)
            ) : (
              <span className="text-slate-400">Assembling Round 1...</span>
            )
          ) : (
            '—'
          )}
        </div>
      </div>

      {/* Round 2 Matrix */}
      <SinglePassMatrix
        trace={trace.pass2}
        mode={trace.mode}
        keyIdentity={pass2KeyIdentity}
        activeRankStep={pass2ActiveStep}
        isPassCompleted={pass2Completed}
        isPassPending={pass2Pending}
      />

      {/* Legend & Final Pipeline Summary */}
      <div className="rounded-2xl border border-[#E2E5F0] bg-[#F8F9FC] px-4 py-3.5 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-700">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-4 rounded border border-amber-400 bg-amber-100 inline-block" />
            <span>Key 1 ({trace.key1 || '—'})</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-4 rounded border border-emerald-400 bg-emerald-100 inline-block" />
            <span>Key 2 ({trace.key2 || '—'})</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="font-mono text-amber-600 font-bold text-base">⎵</span>
            <span>Space character</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-4 rounded border border-dashed border-violet-400 bg-violet-100 inline-block" />
            <span>Pad (&lsquo;{trace.padChar}&rsquo;)</span>
          </span>
        </div>

        <div className="inline-flex items-center gap-2 font-mono text-slate-700 tabular-nums font-medium">
          <span>{trace.mode === 'encrypt' ? 'Key 1' : 'Key 2'}</span>
          <ArrowRight className="w-4 h-4 text-slate-400" />
          <span>{trace.mode === 'encrypt' ? 'Key 2' : 'Key 1'}</span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-950 font-semibold">
            {trace.finalOutput ? `${trace.finalOutput.length} chars out` : '0 chars'}
          </span>
        </div>
      </div>
    </div>
  );
}
