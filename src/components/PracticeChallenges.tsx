import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import {
  doubleColumnarDecrypt,
  doubleColumnarEncrypt,
  type CipherMode,
} from '../utils/doubleColumnarCipher';

interface ChallengeItem {
  id: string;
  title: string;
  mode: CipherMode;
  prompt: string;
  inputText: string;
  key1: string;
  key2: string;
  padChar: string;
  hint: string;
}

const CHALLENGES: ChallengeItem[] = [
  {
    id: 'encrypt-geeks',
    title: '01. Geeks Dispatch (With Spaces)',
    mode: 'encrypt',
    prompt:
      'Encrypt "GEEKS FOR GEEKSGEEKS FOR WORDS" (30 chars, spaces included) using Key 1 = HACK, Key 2 = ZIP, and pad "_".',
    inputText: 'GEEKS FOR GEEKSGEEKS FOR WORDS',
    key1: 'HACK',
    key2: 'ZIP',
    padChar: '_',
    hint: 'Round 1 (HACK, order [3, 1, 2, 4]) outputs "E  KEFWSEFGSKOO_GSREE  DKOEGSRR_". Round 2 (ZIP, order [3, 1, 2]) outputs " ESGOGE OS_ FESOSEDER_EKWFK_R KGR".',
  },
  {
    id: 'decrypt-reverse',
    title: '02. Reverse Key Decryption',
    mode: 'decrypt',
    prompt: 'Decrypt " ESGOGE OS_ FESOSEDER_EKWFK_R KGR" knowing Key 1 = HACK, Key 2 = ZIP, and pad "_".',
    inputText: ' ESGOGE OS_ FESOSEDER_EKWFK_R KGR',
    key1: 'HACK',
    key2: 'ZIP',
    padChar: '_',
    hint: 'Undo Key 2 (ZIP) first and remove its 1 extra "_" to restore the 32-char Round 1 text, then undo Key 1 (HACK) and trim "__".',
  },
  {
    id: 'duplicate-letters',
    title: '03. Duplicate-Letter Tie Breaking',
    mode: 'encrypt',
    prompt: 'Encrypt "HELLO WORLD" (11 chars) with Key 1 = APPLE, Key 2 = BALL, and pad "_".',
    inputText: 'HELLO WORLD',
    key1: 'APPLE',
    key2: 'BALL',
    padChar: '_',
    hint: 'In APPLE, alphabetical order gives ranks [1, 4, 5, 3, 2] (A=1, E=2, L=3, first P=4, second P=5).',
  },
];

interface PracticeChallengesProps {
  onLoadIntoWorkbench: (payload: {
    mode: CipherMode;
    inputText: string;
    key1: string;
    key2: string;
    padChar: string;
  }) => void;
}

export function PracticeChallenges({ onLoadIntoWorkbench }: PracticeChallengesProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  return (
    <section id="challenges" className="scroll-mt-24">
      <div className="mb-7">
        <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight">
          Student Practice Challenges
        </h2>
        <p className="mt-2 text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
          Solve each Double Columnar transposition by hand (include exact spaces!), verify your answer, or load it straight into the workbench.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {CHALLENGES.map((challenge) => {
          const expected =
            challenge.mode === 'encrypt'
              ? doubleColumnarEncrypt(
                  challenge.inputText,
                  challenge.key1,
                  challenge.key2,
                  challenge.padChar
                )
              : doubleColumnarDecrypt(
                  challenge.inputText,
                  challenge.key1,
                  challenge.key2,
                  challenge.padChar
                );

          const userAnswer = answers[challenge.id] || '';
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
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="font-semibold text-violet-700">
                    {challenge.key1} / {challenge.key2}
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-slate-950 mb-2.5">
                  {challenge.title}
                </h3>
                <p className="text-base text-slate-600 leading-relaxed mb-5">
                  {challenge.prompt}
                </p>

                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Your Answer (include exact spaces and &lsquo;_&rsquo;)
                </label>
                <input
                  type="text"
                  value={userAnswer}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [challenge.id]: e.target.value }))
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
                        <span>Not quite — check spaces and trailing &lsquo;_&rsquo;.</span>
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
                    onLoadIntoWorkbench({
                      mode: challenge.mode,
                      inputText: challenge.inputText,
                      key1: challenge.key1,
                      key2: challenge.key2,
                      padChar: challenge.padChar,
                    });
                    const el = document.getElementById('workbench');
                    el?.scrollIntoView({ behavior: 'smooth' });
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
  );
}
