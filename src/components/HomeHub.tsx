import React, { useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Binary,
  Cpu,
  FileSignature,
  Grid2x2,
  Grid3x3,
  KeyRound,
  Layers,
  Lock,
  Menu,
  Radio,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { ALL_CIPHERS_METADATA } from '../data/cipherContent';
import type { CipherId, CipherMetadata } from '../types/cipher';
import { GroupCreditsFooter } from './GroupCreditsFooter';
import { OfflineDownloadButton } from './OfflineDownloadButton';

interface HomeHubProps {
  onSelectCipher: (id: CipherId) => void;
}

function getCipherIcon(id: CipherId) {
  switch (id) {
    case 'caesar':
      return RefreshCw;
    case 'hill':
      return Grid2x2;
    case 'playfair':
      return Grid3x3;
    case 'rail-fence':
      return Activity;
    case 'single-columnar':
      return Layers;
    case 'double-columnar':
      return Lock;
    case 'otp':
      return Sparkles;
    case 'vernam':
      return Radio;
    case 'xor':
      return Binary;
    case 'des':
      return Cpu;
    case 'rsa-signature':
      return FileSignature;
  }
}

function getAccentBoxClasses(accent: CipherMetadata['accentColor']): string {
  switch (accent) {
    case 'sky':
      return 'bg-sky-50 border-sky-200 text-sky-700';
    case 'amber':
      return 'bg-amber-50 border-amber-200 text-amber-700';
    case 'teal':
      return 'bg-teal-50 border-teal-200 text-teal-700';
    case 'emerald':
      return 'bg-emerald-50 border-emerald-200 text-emerald-700';
    case 'violet':
      return 'bg-violet-50 border-violet-200 text-violet-700';
    case 'indigo':
      return 'bg-indigo-50 border-indigo-200 text-indigo-700';
    case 'rose':
      return 'bg-rose-50 border-rose-200 text-rose-700';
    case 'cyan':
      return 'bg-cyan-50 border-cyan-200 text-cyan-700';
    case 'orange':
      return 'bg-orange-50 border-orange-200 text-orange-700';
    case 'fuchsia':
      return 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-700';
    case 'slate':
      return 'bg-slate-100 border-slate-300 text-slate-700';
  }
}

function getSecurityIcon(id: CipherId) {
  if (id === 'otp' || id === 'vernam' || id === 'rsa-signature') {
    return <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />;
  }
  if (id === 'double-columnar') {
    return <Shield className="w-4 h-4 text-amber-600 shrink-0" />;
  }
  return <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />;
}

export function HomeHub({ onSelectCipher }: HomeHubProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const featuredQuickLaunch: CipherMetadata[] = [
    ALL_CIPHERS_METADATA.find((c) => c.id === 'double-columnar')!,
    ALL_CIPHERS_METADATA.find((c) => c.id === 'caesar')!,
    ALL_CIPHERS_METADATA.find((c) => c.id === 'otp')!,
  ];

  return (
    <div className="min-h-screen bg-[#F4F5F9] text-slate-900 flex flex-col text-base">
      {/* Responsive Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E2E5F0] bg-white/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3 sm:gap-8">
          <a
            href="#top"
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-950 whitespace-nowrap truncate min-w-0"
          >
            Cipher Studio Lab
          </a>

          <nav className="hidden md:flex items-center gap-2 text-[15px] font-medium text-slate-600">
            <a
              href="#directory"
              className="px-3.5 py-2 rounded-xl hover:text-violet-700 hover:bg-violet-50/80 transition-colors whitespace-nowrap shrink-0"
            >
              All 11 Ciphers
            </a>
            <a
              href="#compare"
              className="px-3.5 py-2 rounded-xl hover:text-violet-700 hover:bg-violet-50/80 transition-colors whitespace-nowrap shrink-0"
            >
              Compare Security
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline-flex">
              <OfflineDownloadButton variant="header" />
            </span>

            <button
              type="button"
              onClick={() => onSelectCipher('double-columnar')}
              className="hidden sm:inline-flex px-4 sm:px-5 py-2.5 rounded-full bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
            >
              Open Double Columnar
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E2E5F0] bg-[#F8F9FC] text-slate-700 hover:text-slate-950 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2E5F0] bg-white px-4 py-3 space-y-1.5">
            <a
              href="#directory"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3.5 py-2.5 text-base font-medium text-slate-700 hover:bg-[#F4F5F9] hover:text-slate-950"
            >
              All 11 Ciphers
            </a>
            <a
              href="#compare"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3.5 py-2.5 text-base font-medium text-slate-700 hover:bg-[#F4F5F9] hover:text-slate-950"
            >
              Compare Security
            </a>
            <OfflineDownloadButton variant="menu" />
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onSelectCipher('double-columnar');
              }}
              className="w-full rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 transition-colors cursor-pointer"
            >
              Open Double Columnar
            </button>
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
              <p className="text-sm font-medium text-violet-700 tracking-wide">
                Interactive Cryptography Learning Hub · 11 Complete Playgrounds
              </p>

              <h1 className="font-display text-[32px] sm:text-5xl lg:text-[56px] font-bold text-slate-950 tracking-tight leading-[1.12] [text-wrap:balance]">
                Choose Your{' '}
                <span className="inline-flex items-center align-middle mx-0.5 text-violet-600">
                  <Lock className="w-7 h-7 sm:w-10 sm:h-10" />
                </span>{' '}
                <span className="text-violet-700">Cryptography</span>{' '}
                Playground{' '}
                <span className="inline-flex items-center align-middle mx-0.5 text-emerald-600">
                  <KeyRound className="w-7 h-7 sm:w-10 sm:h-10" />
                </span>
              </h1>

              <p className="text-base sm:text-xl text-slate-600 leading-relaxed max-w-2xl">
                Which cipher playground would you like to explore today? Every lab includes a live encrypt/decrypt workbench, step-by-step animation, colorful Python code, cryptanalysis attacks, and practice challenges.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <a
                  href="#directory"
                  className="inline-flex items-center gap-2 rounded-full bg-violet-600 px-5 sm:px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-violet-700 shadow-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Select a Cipher Playground</span>
                  <ArrowDownRight className="w-4 h-4" />
                </a>

                <a
                  href="#compare"
                  className="inline-flex items-center gap-2 rounded-full border border-[#DCE0ED] bg-white px-5 sm:px-6 py-3 text-sm sm:text-base font-semibold text-slate-800 hover:border-violet-300 hover:bg-violet-50/40 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Compare All 11 Ciphers</span>
                  <ArrowRight className="w-4 h-4 text-slate-500" />
                </a>

                <OfflineDownloadButton variant="hero" />
              </div>
            </div>

            {/* Hero Right: Quick Launch Selector Card */}
            <div className="lg:col-span-5 min-w-0">
              <div className="rounded-3xl border border-[#E2E5F0] bg-white p-5 sm:p-6 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.12)] space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EAEDF6]">
                  <div className="min-w-0">
                    <div className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tabular-nums">
                      11 Interactive Labs
                    </div>
                    <div className="text-sm font-medium text-slate-500 mt-1">
                      Unified light UI · Instant switching
                    </div>
                  </div>
                  <div className="text-left sm:text-right font-mono text-sm">
                    <div className="text-violet-700 font-semibold">Python 3</div>
                    <div className="text-emerald-700 font-semibold mt-0.5">Live Trace</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-medium text-slate-600">
                    Popular Quick Launch
                  </div>
                  {featuredQuickLaunch.map((cipher, idx) => {
                    const isFeatured = idx === 0;
                    return (
                      <button
                        key={cipher.id}
                        type="button"
                        onClick={() => onSelectCipher(cipher.id)}
                        className={`w-full flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all cursor-pointer ${
                          isFeatured
                            ? 'border-lime-400 bg-lime-200/75 text-slate-950 shadow-2xs hover:bg-lime-200'
                            : 'border-[#E6E9F4] bg-[#F8F9FC] text-slate-800 hover:border-violet-300 hover:bg-white'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-base font-semibold truncate">{cipher.name}</div>
                          <div className="text-sm font-mono text-slate-600 truncate">
                            {cipher.keySummary}
                          </div>
                        </div>
                        <span
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            isFeatured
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
        {/* 11-Cipher Interactive Directory */}
        <section id="directory" className="scroll-mt-24">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight [text-wrap:balance]">
              Select a Cipher Playground
            </h2>
            <p className="mt-2.5 text-base sm:text-lg text-slate-600 leading-relaxed">
              Click any cipher below to launch its dedicated interactive lab. You can return to this Home page at any time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {ALL_CIPHERS_METADATA.map((cipher) => {
              const Icon = getCipherIcon(cipher.id);
              const isHighlighted = cipher.id === 'double-columnar';
              return (
                <article
                  key={cipher.id}
                  className={
                    isHighlighted
                      ? 'rounded-3xl border border-lime-300 bg-gradient-to-br from-[#F7FEE7] via-[#ECFCCB]/60 to-white p-5 sm:p-7 shadow-[0_14px_34px_-16px_rgba(101,163,13,0.18)] flex flex-col justify-between gap-6'
                      : 'rounded-3xl border border-[#E2E5F0] bg-white p-5 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-6 hover:border-violet-300 transition-colors'
                  }
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div
                        className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${getAccentBoxClasses(
                          cipher.accentColor
                        )}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono font-semibold text-slate-500 text-right">
                        {cipher.category}
                      </span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 mb-2.5">
                      {cipher.name}
                    </h3>

                    <p className="text-base text-slate-600 leading-relaxed mb-5">
                      {cipher.description}
                    </p>

                    <div className="pt-4 border-t border-[#EAEDF6] space-y-2.5 text-sm">
                      <div className="flex items-start gap-2 text-slate-700">
                        <KeyRound className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>
                          <span className="font-semibold text-slate-900">Key:</span>{' '}
                          <span className="font-mono break-words">{cipher.keySummary}</span>
                        </span>
                      </div>
                      <div className="flex items-start gap-2 text-slate-700">
                        {getSecurityIcon(cipher.id)}
                        <span>
                          <span className="font-semibold text-slate-900">Security:</span>{' '}
                          {cipher.securityBadge}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectCipher(cipher.id)}
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 sm:px-5 py-3 text-sm sm:text-base font-semibold transition-colors cursor-pointer ${
                      isHighlighted
                        ? 'bg-slate-950 text-lime-300 hover:bg-slate-800'
                        : 'bg-violet-600 text-white hover:bg-violet-700'
                    }`}
                  >
                    <span>Open {cipher.shortName} Playground</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* Side-by-Side Comparison Matrix */}
        <section id="compare" className="scroll-mt-24">
          <div className="max-w-3xl mb-7">
            <p className="text-sm font-mono font-semibold text-violet-700 mb-2">
              Quick Reference
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight [text-wrap:balance]">
              Compare All 11 Cipher Playgrounds
            </h2>
            <p className="mt-2.5 text-base sm:text-lg text-slate-600 leading-relaxed">
              Review how substitution, linear algebra, transposition, bitwise stream, Feistel block, and asymmetric signature schemes differ in key structure and security.
            </p>
          </div>

          <div className="rounded-3xl border border-[#E2E5F0] bg-white shadow-[0_14px_34px_-16px_rgba(15,23,42,0.08)] overflow-hidden">
            {/* Mobile Stacked Cards */}
            <div className="md:hidden divide-y divide-[#EAEDF6]">
              {ALL_CIPHERS_METADATA.map((cipher) => (
                <div key={cipher.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-950">
                        {cipher.name}
                      </h3>
                      <p className="text-sm text-slate-600">{cipher.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectCipher(cipher.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-violet-50 border border-violet-200 px-3 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Launch</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-xs font-mono text-slate-700">
                    <span className="font-sans font-semibold text-slate-500">Key: </span>
                    {cipher.keySummary}
                  </div>
                  <div className="flex items-start gap-2 text-sm text-slate-700">
                    {getSecurityIcon(cipher.id)}
                    <span>{cipher.securityBadge}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Tablet & Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="border-b border-[#E5E8F2] bg-[#F8F9FC] text-sm font-semibold text-slate-700">
                    <th className="py-4 px-6 w-[24%]">Cipher</th>
                    <th className="py-4 px-6 w-[20%]">Mechanism</th>
                    <th className="py-4 px-6 w-[22%]">Key Type</th>
                    <th className="py-4 px-6 w-[22%]">Security Level</th>
                    <th className="py-4 px-6 w-[12%] text-right">Playground</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEDF6] text-base">
                  {ALL_CIPHERS_METADATA.map((cipher) => (
                    <tr
                      key={cipher.id}
                      className="hover:bg-[#FAFBFD] transition-colors align-middle"
                    >
                      <td className="py-4 px-6 font-display font-bold text-slate-950">
                        {cipher.name}
                      </td>
                      <td className="py-4 px-6 text-slate-600">{cipher.category}</td>
                      <td className="py-4 px-6 font-mono text-sm text-slate-700">
                        {cipher.keySummary}
                      </td>
                      <td className="py-4 px-6 text-sm text-slate-700">
                        <span className="inline-flex items-center gap-2">
                          {getSecurityIcon(cipher.id)}
                          <span>{cipher.securityBadge}</span>
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectCipher(cipher.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-violet-50 border border-violet-200 px-3.5 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>Launch</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Responsive Light Footer */}
      <footer className="border-t border-[#E2E5F0] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
            <div className="font-display font-bold text-base text-slate-900">
              Cipher Studio Lab
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 font-medium text-slate-600">
              {ALL_CIPHERS_METADATA.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectCipher(c.id)}
                  className="px-3 py-1.5 rounded-lg hover:text-violet-700 hover:bg-violet-50/80 transition-colors cursor-pointer"
                >
                  {c.shortName}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 text-center sm:text-right">
              <OfflineDownloadButton variant="footer" />
              <span>11 Interactive Cryptography Playgrounds</span>
            </div>
          </div>

          <GroupCreditsFooter />
        </div>
      </footer>
    </div>
  );
}
