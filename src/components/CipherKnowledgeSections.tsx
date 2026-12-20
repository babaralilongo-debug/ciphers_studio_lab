import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Cpu,
  History,
  Lock,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { CipherSecurityRiskSection } from './CipherSecurityRiskSection';

interface AttackRow {
  method: string;
  category: 'statistical' | 'search';
  howItWorks: string;
  mitigation: string;
}

const ATTACK_ROWS: AttackRow[] = [
  {
    method: 'Multiple Anagramming',
    category: 'statistical',
    howItWorks:
      'Intercepting two or more messages of the exact same length encrypted with the same keys allows an attacker to align them and rearrange columns until readable words emerge simultaneously.',
    mitigation:
      'Use One-Time Keys & Varying Lengths: Never reuse key pairs for messages of the same length, and pad messages to random lengths.',
  },
  {
    method: 'Known-Plaintext (Crib) Attack',
    category: 'statistical',
    howItWorks:
      'Attackers guess common headers, dates, or standard phrases ("cribs") and test column permutations to align those exact letters in the ciphertext.',
    mitigation:
      'Avoid Predictable Templates: Strip standard greetings, headers, and repetitive phrasing; insert random null characters at the start and end.',
  },
  {
    method: 'Heuristic & Hill-Climbing Attacks',
    category: 'search',
    howItWorks:
      'Modern computers test thousands of key combinations per second, scoring outputs using n-gram (digraph/trigraph) statistics until high-probability English text appears.',
    mitigation:
      'Combine with Substitution (Product Cipher): Pair double transposition with a polyalphabetic cipher or modern block cipher (like AES) to mask letter frequencies.',
  },
  {
    method: 'Brute-Force Key Search',
    category: 'search',
    howItWorks:
      'Short keywords (e.g., 5–7 letters) create a small keyspace (5! × 5! = 14,400 combinations) that computers can exhaustively check in milliseconds.',
    mitigation:
      'Use Long, Unrelated Keys: Use long, non-dictionary passphrases (15+ characters) with different lengths so the second grid disrupts the first grid’s alignment.',
  },
  {
    method: 'Incomplete Grid Exploitation',
    category: 'search',
    howItWorks:
      'When the message length is not a multiple of the key length, the bottom row has empty cells, creating uneven column lengths that leak key-length clues.',
    mitigation:
      'Pad with Random Nulls: Add random, plausible letters at the end of the message to fill the grid completely or disguise exact grid dimensions.',
  },
];

type AlgorithmTier = 'all' | 'manual' | 'hybrid' | 'modern';

interface AlgorithmRow {
  name: string;
  tier: Exclude<AlgorithmTier, 'all'>;
  usage: string;
  securityLevel: string;
  securityTone: 'low' | 'moderate' | 'high' | 'very-high';
}

const ALGORITHM_ROWS: AlgorithmRow[] = [
  {
    name: 'Standalone Double Transposition (Doppelwürfel)',
    tier: 'manual',
    usage:
      'Applies columnar transposition twice sequentially using two separate keywords (historically used in WWI, WWII, and the Cold War).',
    securityLevel:
      'Low (Modern) / High (Manual): Broken in seconds to minutes by modern heuristic algorithms (like George Lasry’s 2013 divide-and-conquer attack), though still tough for pencil-and-paper cryptanalysis.',
    securityTone: 'moderate',
  },
  {
    name: 'VIC Cipher (Soviet Cold War Cipher)',
    tier: 'manual',
    usage:
      'Used by Soviet agent Reino Häyhänen; combines straddling checkerboard substitution with both a regular double columnar transposition and a disrupted (irregular) transposition.',
    securityLevel:
      'Very High (for hand ciphers): Considered one of the most secure manual ciphers ever deployed; remained unbroken by the NSA until Häyhänen defected and revealed the key structure.',
    securityTone: 'high',
  },
  {
    name: 'Übchi (WWI German Cipher)',
    tier: 'manual',
    usage:
      'Combines a double columnar transposition with the insertion of random "null" characters between the first and second transpositions to break up column alignment.',
    securityLevel:
      'Low: Quickly broken by French cryptanalysts during WWI once they discovered the null-character rule and exploited reused keys.',
    securityTone: 'low',
  },
  {
    name: 'AMSCO / Myszkowski Double Variants',
    tier: 'manual',
    usage:
      'Advanced classical variants that apply double transposition rules using alternating single/digraph letter groupings (AMSCO) or identical-letter column ties (Myszkowski).',
    securityLevel:
      'Low: Resistant to basic frequency analysis of digraphs, but easily solved by modern simulated annealing and hill-climbing software.',
    securityTone: 'low',
  },
  {
    name: 'Hybrid / Academic Product Ciphers',
    tier: 'hybrid',
    usage:
      'Research algorithms (e.g., for IoT or image encryption) that pair double columnar transposition with XOR operations, chaotic maps, or Caesar/Vigenère substitutions.',
    securityLevel:
      'Low to Moderate: Stronger than pure transposition because substitution masks letter frequencies, but lacks formal cryptographic proofs and side-channel resistance.',
    securityTone: 'moderate',
  },
  {
    name: 'Modern Block Ciphers (AES, DES, Serpent)',
    tier: 'modern',
    usage:
      'Does not use literal character grids, but relies on the exact mathematical descendant—multi-round permutation (diffusion)—via operations like ShiftRows and P-boxes across 10–16 rounds.',
    securityLevel:
      'Cryptographically Secure (Very High): Provides 128-bit to 256-bit security, making brute-force or structural attacks computationally infeasible today.',
    securityTone: 'very-high',
  },
];

function SecurityToneIndicator({ tone }: { tone: AlgorithmRow['securityTone'] }) {
  if (tone === 'very-high') {
    return <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />;
  }
  if (tone === 'high') {
    return <ShieldCheck className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />;
  }
  if (tone === 'moderate') {
    return <Shield className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />;
  }
  return <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />;
}

export function CipherKnowledgeSections() {
  const [attackFilter, setAttackFilter] = useState<'all' | 'statistical' | 'search'>('all');
  const [algorithmFilter, setAlgorithmFilter] = useState<AlgorithmTier>('all');

  const visibleAttacks =
    attackFilter === 'all'
      ? ATTACK_ROWS
      : ATTACK_ROWS.filter((row) => row.category === attackFilter);

  const visibleAlgorithms =
    algorithmFilter === 'all'
      ? ALGORITHM_ROWS
      : ALGORITHM_ROWS.filter((row) => row.tier === algorithmFilter);

  return (
    <div id="theory-and-attacks" className="scroll-mt-24 space-y-18 sm:space-y-22">
      {/* Quick Topic Sub-Navigation Strip */}
      <div className="rounded-2xl border border-[#E2E5F0] bg-white px-4 py-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-semibold text-slate-800">
          Deep Dive Topics
        </span>
        <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
          <a
            href="#uses-applications"
            className="px-3 py-1.5 rounded-xl bg-[#F8F9FC] text-slate-700 hover:text-violet-700 hover:bg-violet-50 transition-colors"
          >
            1. Uses &amp; Applications
          </a>
          <a
            href="#limitations"
            className="px-3 py-1.5 rounded-xl bg-[#F8F9FC] text-slate-700 hover:text-violet-700 hover:bg-violet-50 transition-colors"
          >
            2. Limitations
          </a>
          <a
            href="#attacks-solutions"
            className="px-3 py-1.5 rounded-xl bg-[#F8F9FC] text-slate-700 hover:text-violet-700 hover:bg-violet-50 transition-colors"
          >
            3. Attacks &amp; Solutions
          </a>
          <a
            href="#algorithms-security"
            className="px-3 py-1.5 rounded-xl bg-[#F8F9FC] text-slate-700 hover:text-violet-700 hover:bg-violet-50 transition-colors"
          >
            4. Related Algorithms
          </a>
          <a
            href="#risks-idps-safety"
            className="px-3 py-1.5 rounded-xl bg-violet-50 text-violet-700 hover:bg-violet-100 transition-colors"
          >
            5. Risks, IDPS &amp; Safety
          </a>
        </div>
      </div>

      {/* Section 1: Uses and Applications */}
      <section id="uses-applications" className="scroll-mt-24">
        <div className="max-w-3xl mb-8">
          <p className="text-sm font-mono font-semibold text-violet-700 mb-2">
            01. Real-World Context
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight [text-wrap:balance]">
            Uses and Applications of Double Columnar Transposition
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
            The Double Columnar Transposition Cipher is primarily used for historical military communications, cryptography education, and modern security concepts like multi-round permutation. Because it scrambles letter positions twice using two separate keys, it offers much stronger resistance to cryptanalysis than a single transposition cipher without requiring complex machinery.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Historical Military */}
          <article className="rounded-3xl border border-[#E2E5F0] bg-white p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-6">
            <div>
              <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 mb-4">
                <History className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-950 mb-4">
                1. Historical Military &amp; Intelligence Communications
              </h3>
              <ul className="space-y-4 text-base text-slate-600 leading-relaxed">
                <li>
                  <span className="font-semibold text-slate-950">Wartime Field Ciphers.</span>{' '}
                  During World War I and World War II, both Allied and Axis forces used Double Transposition as one of their most secure manual hand ciphers.
                </li>
                <li>
                  <span className="font-semibold text-slate-950">Agent &amp; Resistance Networks.</span>{' '}
                  Spies and resistance fighters relied on it because it required only pencil, paper, and two memorized keywords—leaving no physical cipher machines behind if captured.
                </li>
                <li>
                  <span className="font-semibold text-slate-950">One-Time Key Tactical Messages.</span>{' '}
                  It was ideal for sending short, urgent tactical messages where each key was used only once to prevent attackers from comparing multiple ciphertexts of the same length.
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-[#EAEDF6] text-xs sm:text-sm text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
              <span>Sources:</span>
              <a
                href="https://www.scribd.com/doc/29146660/The-Double-Transposition-Cipher"
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-700 hover:text-violet-900 font-medium"
              >
                Scribd [1]
              </a>
              <a
                href="https://www.cipherdecipher.com/tools/double-transposition"
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-700 hover:text-violet-900 font-medium"
              >
                CipherDecipher [2]
              </a>
              <a
                href="https://www.boxentriq.com/ciphers/double-transposition-cipher"
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-700 hover:text-violet-900 font-medium"
              >
                Boxentriq [3]
              </a>
            </div>
          </article>

          {/* Card 2: Modern Cryptography */}
          <article className="rounded-3xl border border-[#E2E5F0] bg-white p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-6">
            <div>
              <div className="w-11 h-11 rounded-2xl bg-violet-50 border border-violet-200 flex items-center justify-center text-violet-700 mb-4">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-950 mb-4">
                2. Modern Cryptography &amp; Theoretical Foundations
              </h3>
              <ul className="space-y-4 text-base text-slate-600 leading-relaxed">
                <li>
                  <span className="font-semibold text-slate-950">Building Block for Modern Block Ciphers.</span>{' '}
                  The core principle of applying simple transformations repeatedly—known as product ciphers—directly influenced modern algorithms like AES and DES, which use multiple rounds of substitution and permutation (diffusion).
                </li>
                <li>
                  <span className="font-semibold text-slate-950">Lightweight &amp; Hybrid Encryption.</span>{' '}
                  Academic research and niche network security protocols occasionally combine double transposition with substitution or modern lightweight ciphers to add diffusion layers in low-power or resource-constrained environments.
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-[#EAEDF6] text-xs sm:text-sm text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
              <span>Sources:</span>
              <a
                href="https://www.cipherdecipher.com/tools/double-transposition"
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-700 hover:text-violet-900 font-medium"
              >
                CipherDecipher [1]
              </a>
              <a
                href="https://journal.ijresm.com/index.php/ijresm/article/download/1556/1499/2088"
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-700 hover:text-violet-900 font-medium"
              >
                IJRESM Journal [2]
              </a>
            </div>
          </article>

          {/* Card 3: Education, Puzzles & Privacy */}
          <article className="rounded-3xl border border-lime-300 bg-gradient-to-br from-[#F7FEE7] via-[#ECFCCB]/60 to-white p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(101,163,13,0.14)] flex flex-col justify-between gap-6">
            <div>
              <div className="w-11 h-11 rounded-2xl bg-white border border-lime-300 flex items-center justify-center text-emerald-700 mb-4">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-950 mb-4">
                3. Education, Puzzles &amp; Personal Privacy
              </h3>
              <ul className="space-y-4 text-base text-slate-700 leading-relaxed">
                <li>
                  <span className="font-semibold text-slate-950">Cryptography Training.</span>{' '}
                  Computer science courses and platforms like GeeksforGeeks use it to teach students how permutation destroys digraph/trigraph patterns while keeping single-letter frequencies intact.
                </li>
                <li>
                  <span className="font-semibold text-slate-950">CTF Challenges &amp; Puzzle Hunts.</span>{' '}
                  Cybersecurity Capture The Flag (CTF) competitions and recreational cryptography puzzles frequently feature double transposition to test code-breaking and anagramming skills.
                </li>
                <li>
                  <span className="font-semibold text-slate-950">Offline Personal Notes.</span>{' '}
                  Hobbyists and privacy enthusiasts sometimes use Double Columnar Transposition as a manual method to obfuscate short, sensitive notes or password hints using two personal passphrases.
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-lime-200 text-xs sm:text-sm text-slate-600 flex flex-wrap gap-x-3 gap-y-1">
              <span>Sources:</span>
              <a
                href="https://www.geeksforgeeks.org/computer-networks/transposition-cipher-techniques-in-cryptography/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-800 hover:text-emerald-950 font-medium"
              >
                GeeksforGeeks [1]
              </a>
              <a
                href="https://rijmenants.blogspot.com/2005/08/double-columnar-transposition.html"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-800 hover:text-emerald-950 font-medium"
              >
                Cipher Machines [2]
              </a>
              <a
                href="https://www.boxentriq.com/ciphers/double-transposition-cipher"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-800 hover:text-emerald-950 font-medium"
              >
                Boxentriq [3]
              </a>
            </div>
          </article>
        </div>
      </section>

      {/* Section 2: Limitations */}
      <section id="limitations" className="scroll-mt-24">
        <div className="max-w-3xl mb-8">
          <p className="text-sm font-mono font-semibold text-rose-600 mb-2">
            02. Boundary Conditions
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight [text-wrap:balance]">
            Limitations of Double Columnar Transposition
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
            The Double Columnar Transposition Cipher is fundamentally limited by its preservation of letter frequencies, vulnerability to multiple anagramming, and high sensitivity to human transcription errors. While significantly stronger than a single transposition, it is completely insecure against modern computing and automated cryptanalysis.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Cryptographic Weaknesses */}
          <div className="rounded-3xl border border-[#E2E5F0] bg-white p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)]">
            <div className="flex items-center gap-3 pb-4 mb-5 border-b border-[#EAEDF6]">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-950">
                1. Cryptographic Weaknesses
              </h3>
            </div>

            <div className="divide-y divide-[#EAEDF6]">
              {[
                {
                  title: 'Unchanged Letter Frequencies',
                  desc: 'Because it only rearranges letter positions without changing the letters themselves, a simple frequency analysis immediately reveals that a transposition cipher was used (the letter counts match standard plaintext language distributions).',
                },
                {
                  title: 'Vulnerable to Multiple Anagramming',
                  desc: 'If an attacker intercepts two or more messages of the exact same length encrypted with the same two keys, they can align the ciphertexts and rearrange columns simultaneously to recover the plaintext—a classic attack famously used against German wartime ciphers.',
                },
                {
                  title: 'Susceptible to Known-Plaintext Attacks',
                  desc: 'If an attacker guesses or knows even a short common word or header (a "crib") inside the message, modern algorithms like hill climbing or simulated annealing can rapidly deduce both transposition keys.',
                },
                {
                  title: 'No Protection Against Modern Computers',
                  desc: 'Even on a single encrypted message without cribs, modern brute-force and heuristic search tools can break standard double columnar transposition within seconds or minutes.',
                },
              ].map((item) => (
                <div key={item.title} className="py-4 first:pt-0 last:pb-0">
                  <h4 className="text-base font-semibold text-slate-950 mb-1">
                    {item.title}
                  </h4>
                  <p className="text-base text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Operational & Practical Drawbacks */}
          <div className="rounded-3xl border border-[#E2E5F0] bg-white p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)]">
            <div className="flex items-center gap-3 pb-4 mb-5 border-b border-[#EAEDF6]">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                <Wrench className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-950">
                2. Operational &amp; Practical Drawbacks
              </h3>
            </div>

            <div className="divide-y divide-[#EAEDF6]">
              {[
                {
                  title: 'Zero Error Tolerance',
                  desc: 'If the sender accidentally drops, adds, or misplaces a single letter during encryption, the grid alignment shifts completely, making the entire message garbled and nearly impossible for the recipient to decrypt.',
                },
                {
                  title: 'Slow and Tedious by Hand',
                  desc: 'Drawing two separate grids, sorting columns alphabetically twice, and transcribing letters manually takes considerable time and mental effort—making it impractical for long messages or real-time communication.',
                },
                {
                  title: 'Strict Key Management',
                  desc: 'To avoid multiple anagramming attacks, keys must never be reused for messages of similar lengths, requiring frequent, secure distribution of new passphrases.',
                },
                {
                  title: 'No Authentication or Integrity',
                  desc: 'Anyone who knows or guesses the grid dimensions can alter the ciphertext without the recipient detecting tampering until decryption fails.',
                },
              ].map((item) => (
                <div key={item.title} className="py-4 first:pt-0 last:pb-0">
                  <h4 className="text-base font-semibold text-slate-950 mb-1">
                    {item.title}
                  </h4>
                  <p className="text-base text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Attacks and Their Solutions */}
      <section id="attacks-solutions" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div className="max-w-3xl">
            <p className="text-sm font-mono font-semibold text-amber-700 mb-2">
              03. Cryptanalysis &amp; Defenses
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight [text-wrap:balance]">
              Attacks on Double Columnar Cipher &amp; Their Solutions
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
              The Double Columnar Transposition Cipher is primarily vulnerable to multiple anagramming, known-plaintext attacks, and automated heuristic search algorithms, which can be mitigated using one-time keys, irregular padding, and combining transposition with substitution.
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#E2E5F0] bg-white p-1 w-full sm:w-auto">
            {[
              { id: 'all' as const, label: 'All Attacks' },
              { id: 'statistical' as const, label: 'Anagram & Crib' },
              { id: 'search' as const, label: 'Search & Grid' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAttackFilter(tab.id)}
                className={`flex-1 sm:flex-initial px-3 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  attackFilter === tab.id
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-[#F4F5F9]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#E2E5F0] bg-white shadow-[0_14px_34px_-16px_rgba(15,23,42,0.08)] overflow-hidden">
          {/* Mobile Stacked Cards */}
          <div className="md:hidden divide-y divide-[#EAEDF6]">
            {visibleAttacks.map((row) => (
              <div key={row.method} className="p-5 space-y-3">
                <h3 className="font-display text-lg font-bold text-slate-950">{row.method}</h3>
                <div>
                  <div className="text-xs font-semibold text-slate-500 mb-1">How It Works</div>
                  <p className="text-sm text-slate-600 leading-relaxed">{row.howItWorks}</p>
                </div>
                <div className="pt-2 border-t border-[#F1F3F9]">
                  <div className="text-xs font-semibold text-emerald-700 mb-1">
                    Mitigation / Solution
                  </div>
                  <div className="flex items-start gap-2 text-sm text-slate-700 leading-relaxed">
                    <Lock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{row.mitigation}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-[#E5E8F2] bg-[#F8F9FC] text-sm font-semibold text-slate-700">
                  <th className="py-4 px-6 w-[24%]">Attack Method</th>
                  <th className="py-4 px-6 w-[38%]">How It Works</th>
                  <th className="py-4 px-6 w-[38%]">Mitigation / Solution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEDF6] text-base">
                {visibleAttacks.map((row) => (
                  <tr key={row.method} className="hover:bg-[#FAFBFD] transition-colors align-top">
                    <td className="py-5 px-6 font-display font-bold text-slate-950">
                      {row.method}
                    </td>
                    <td className="py-5 px-6 text-slate-600 leading-relaxed">
                      {row.howItWorks}
                    </td>
                    <td className="py-5 px-6 text-slate-700 leading-relaxed">
                      <span className="inline-flex items-start gap-2">
                        <Lock className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                        <span>{row.mitigation}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 4: Algorithms Using Double Columnar Transposition & Security Levels */}
      <section id="algorithms-security" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div className="max-w-3xl">
            <p className="text-sm font-mono font-semibold text-emerald-700 mb-2">
              04. Cryptographic Lineage
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight [text-wrap:balance]">
              Algorithms Using Double Columnar Transposition &amp; Security Levels
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
              The Double Columnar Transposition Cipher is used directly as a standalone manual cipher (known historically as <span className="font-semibold text-slate-900">Doppelwürfel</span>) and serves as a core building block or conceptual foundation for several classical, Cold War, and modern cryptographic algorithms. In modern security terms, standalone double columnar transposition has a low / broken security level against automated attacks, though combining it with substitution or non-linear functions dramatically increases its strength.
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#E2E5F0] bg-white p-1 w-full sm:w-auto">
            {[
              { id: 'all' as const, label: 'All Systems' },
              { id: 'manual' as const, label: 'Classical / Manual' },
              { id: 'hybrid' as const, label: 'Hybrid' },
              { id: 'modern' as const, label: 'Modern Block' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAlgorithmFilter(tab.id)}
                className={`flex-1 sm:flex-initial px-3 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  algorithmFilter === tab.id
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-[#F4F5F9]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#E2E5F0] bg-white shadow-[0_14px_34px_-16px_rgba(15,23,42,0.08)] overflow-hidden mb-6">
          {/* Mobile Stacked Cards */}
          <div className="md:hidden divide-y divide-[#EAEDF6]">
            {visibleAlgorithms.map((row) => (
              <div key={row.name} className="p-5 space-y-3">
                <h3 className="font-display text-lg font-bold text-slate-950">{row.name}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{row.usage}</p>
                <div className="pt-2 border-t border-[#F1F3F9] flex items-start gap-2 text-sm text-slate-700 leading-relaxed">
                  <SecurityToneIndicator tone={row.securityTone} />
                  <span>{row.securityLevel}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#E5E8F2] bg-[#F8F9FC] text-sm font-semibold text-slate-700">
                  <th className="py-4 px-6 w-[25%]">Algorithm / Cipher System</th>
                  <th className="py-4 px-6 w-[38%]">How It Uses Double Transposition</th>
                  <th className="py-4 px-6 w-[37%]">Security Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEDF6] text-base">
                {visibleAlgorithms.map((row) => (
                  <tr key={row.name} className="hover:bg-[#FAFBFD] transition-colors align-top">
                    <td className="py-5 px-6 font-display font-bold text-slate-950">
                      {row.name}
                    </td>
                    <td className="py-5 px-6 text-slate-600 leading-relaxed">
                      {row.usage}
                    </td>
                    <td className="py-5 px-6 text-slate-700 leading-relaxed">
                      <div className="flex items-start gap-2.5">
                        <SecurityToneIndicator tone={row.securityTone} />
                        <span>{row.securityLevel}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary of Security Levels */}
        <div className="rounded-3xl border border-[#E2E5F0] bg-white p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)]">
          <h3 className="font-display text-xl font-bold text-slate-950 mb-4">
            Summary of Security Levels
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-emerald-900 mb-1.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Against Human / Manual Analysis: High</span>
              </div>
              <p className="text-base text-slate-700 leading-relaxed">
                High (if keys are long, unrelated, and never reused on messages of the same length).
              </p>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-rose-900 mb-1.5">
                <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
                <span>Against Modern Computers: Broken / Obsolete</span>
              </div>
              <p className="text-base text-slate-700 leading-relaxed">
                Broken / Obsolete for sensitive data. Because it preserves plaintext letter frequencies and has a small effective keyspace compared to 128-bit binary keys, it should only be used for education, puzzles, or lightweight obfuscation.
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#EAEDF6] text-xs sm:text-sm text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
            <span>References:</span>
            <a
              href="https://ciphermuseum.com/ciphers/double-transposition.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-700 hover:text-violet-900 font-medium"
            >
              Cipher Museum [1]
            </a>
            <a
              href="https://en.wikipedia.org/wiki/Transposition_cipher"
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-700 hover:text-violet-900 font-medium"
            >
              Wikipedia [2]
            </a>
            <a
              href="https://www.scribd.com/doc/29146660/The-Double-Transposition-Cipher"
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-700 hover:text-violet-900 font-medium"
            >
              Scribd [3]
            </a>
            <a
              href="https://www.boxentriq.com/ciphers/double-transposition-cipher"
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-700 hover:text-violet-900 font-medium"
            >
              Boxentriq [4]
            </a>
            <a
              href="https://atbashcipher.com/blog/columnar-transposition-cipher-guide-with-worked-examples"
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-700 hover:text-violet-900 font-medium"
            >
              Atbash Cipher Guide [5]
            </a>
          </div>
        </div>
      </section>

      {/* Section 5: Security Risks, Risk Management, IDPS & Modern Safety */}
      <CipherSecurityRiskSection
        cipherId="double-columnar"
        cipherName="Double Columnar Transposition"
      />
    </div>
  );
}
