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
import type { CipherId, CipherTheoryData } from '../types/cipher';
import { CipherSecurityRiskSection } from './CipherSecurityRiskSection';

function SecurityToneIndicator({
  tone,
}: {
  tone: CipherTheoryData['algorithms'][number]['securityTone'];
}) {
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

export function GenericTheorySections({
  cipherId,
  cipherName,
  theory,
}: {
  cipherId: CipherId;
  cipherName: string;
  theory: CipherTheoryData;
}) {
  const [attackFilter, setAttackFilter] = useState<'all' | 'statistical' | 'search'>('all');
  const [algorithmFilter, setAlgorithmFilter] = useState<
    'all' | 'manual' | 'hybrid' | 'modern'
  >('all');

  const visibleAttacks =
    attackFilter === 'all'
      ? theory.attacks
      : theory.attacks.filter((row) => row.category === attackFilter);

  const visibleAlgorithms =
    algorithmFilter === 'all'
      ? theory.algorithms
      : theory.algorithms.filter((row) => row.tier === algorithmFilter);

  const groupIcons = [History, Cpu, BookOpen];

  return (
    <div id="theory-and-attacks" className="scroll-mt-24 space-y-18 sm:space-y-22">
      {/* Quick Topic Sub-Navigation Strip */}
      <div className="rounded-2xl border border-[#E2E5F0] bg-white px-4 py-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-semibold text-slate-800">Deep Dive Topics</span>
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
            Uses and Applications of {cipherName}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
            {theory.usesIntro}
          </p>
        </div>

        <div
          className={`grid grid-cols-1 ${
            theory.usesGroups.length >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
          } gap-6`}
        >
          {theory.usesGroups.map((group, idx) => {
            const Icon = groupIcons[idx % groupIcons.length];
            const isHighlighted = idx === theory.usesGroups.length - 1;
            return (
              <article
                key={group.title}
                className={
                  isHighlighted
                    ? 'rounded-3xl border border-lime-300 bg-gradient-to-br from-[#F7FEE7] via-[#ECFCCB]/60 to-white p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(101,163,13,0.14)] flex flex-col justify-between gap-6'
                    : 'rounded-3xl border border-[#E2E5F0] bg-white p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-6'
                }
              >
                <div>
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${
                      idx === 0
                        ? 'bg-amber-50 border border-amber-200 text-amber-700'
                        : isHighlighted
                          ? 'bg-white border border-lime-300 text-emerald-700'
                          : 'bg-violet-50 border border-violet-200 text-violet-700'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-950 mb-4">
                    {group.title}
                  </h3>
                  <ul className="space-y-4 text-base text-slate-600 leading-relaxed">
                    {group.items.map((item) => (
                      <li key={item.heading}>
                        <span className="font-semibold text-slate-950">{item.heading}</span>{' '}
                        {item.text}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 2: Limitations */}
      <section id="limitations" className="scroll-mt-24">
        <div className="max-w-3xl mb-8">
          <p className="text-sm font-mono font-semibold text-rose-600 mb-2">
            02. Boundary Conditions
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight [text-wrap:balance]">
            Limitations of {cipherName}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
            {theory.limitationsIntro}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
              {theory.weaknesses.map((item) => (
                <div key={item.title} className="py-4 first:pt-0 last:pb-0">
                  <h4 className="text-base font-semibold text-slate-950 mb-1">
                    {item.title}
                  </h4>
                  <p className="text-base text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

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
              {theory.drawbacks.map((item) => (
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

      {/* Section 3: Attacks & Their Solutions */}
      <section id="attacks-solutions" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div className="max-w-3xl">
            <p className="text-sm font-mono font-semibold text-amber-700 mb-2">
              03. Cryptanalysis &amp; Defenses
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight [text-wrap:balance]">
              Attacks on {cipherName} &amp; Their Solutions
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
              {theory.attacksIntro}
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#E2E5F0] bg-white p-1 w-full sm:w-auto">
            {[
              { id: 'all' as const, label: 'All Attacks' },
              { id: 'statistical' as const, label: 'Statistical / Crib' },
              { id: 'search' as const, label: 'Search / Structural' },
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

      {/* Section 4: Related Algorithms & Security Levels */}
      <section id="algorithms-security" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div className="max-w-3xl">
            <p className="text-sm font-mono font-semibold text-emerald-700 mb-2">
              04. Cryptographic Lineage
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight [text-wrap:balance]">
              Related Algorithms &amp; Security Levels
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
              {theory.algorithmsIntro}
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#E2E5F0] bg-white p-1 w-full sm:w-auto">
            {[
              { id: 'all' as const, label: 'All Systems' },
              { id: 'manual' as const, label: 'Classical / Manual' },
              { id: 'hybrid' as const, label: 'Hybrid' },
              { id: 'modern' as const, label: 'Modern' },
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
                  <th className="py-4 px-6 w-[25%]">Algorithm / System</th>
                  <th className="py-4 px-6 w-[38%]">Design &amp; Mechanism</th>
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
                <span>Against Manual / Classical Analysis</span>
              </div>
              <p className="text-base text-slate-700 leading-relaxed">
                {theory.securitySummary.manual}
              </p>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-rose-900 mb-1.5">
                <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
                <span>Against Modern Computing</span>
              </div>
              <p className="text-base text-slate-700 leading-relaxed">
                {theory.securitySummary.modern}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Security Risks, Risk Management, IDPS & Modern Safety */}
      <CipherSecurityRiskSection cipherId={cipherId} cipherName={cipherName} />
    </div>
  );
}
