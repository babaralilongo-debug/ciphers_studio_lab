import React from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Eye,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { CipherId } from '../types/cipher';
import { CIPHER_SECURITY_DATA } from '../data/cipherSecurityData';

function severityBadgeClass(severity: 'Critical' | 'High' | 'Medium') {
  if (severity === 'Critical') {
    return 'bg-rose-50 text-rose-700 border-rose-200';
  }
  if (severity === 'High') {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  return 'bg-sky-50 text-sky-700 border-sky-200';
}

function modernStatusStyle(tone: 'none' | 'indirect' | 'conditional' | 'active') {
  if (tone === 'active') {
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (tone === 'conditional') {
    return 'bg-violet-50 text-violet-800 border-violet-200';
  }
  if (tone === 'indirect') {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  return 'bg-rose-50 text-rose-700 border-rose-200';
}

function safetyBannerStyle(tone: 'unsafe' | 'caution' | 'conditional') {
  if (tone === 'conditional') {
    return {
      card: 'border-violet-200 bg-gradient-to-br from-violet-50/80 via-white to-emerald-50/60',
      badge: 'bg-violet-100 text-violet-800 border-violet-200',
      icon: <ShieldCheck className="w-6 h-6 text-violet-600 shrink-0" />,
    };
  }
  if (tone === 'caution') {
    return {
      card: 'border-amber-200 bg-gradient-to-br from-amber-50/80 via-white to-rose-50/40',
      badge: 'bg-amber-100 text-amber-900 border-amber-300',
      icon: <Shield className="w-6 h-6 text-amber-600 shrink-0" />,
    };
  }
  return {
    card: 'border-rose-200 bg-gradient-to-br from-rose-50/80 via-white to-amber-50/40',
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    icon: <ShieldOff className="w-6 h-6 text-rose-600 shrink-0" />,
  };
}

export function CipherSecurityRiskSection({
  cipherId,
  cipherName,
}: {
  cipherId: CipherId;
  cipherName: string;
}) {
  const profile = CIPHER_SECURITY_DATA[cipherId];
  const safetyStyle = safetyBannerStyle(profile.safety.tone);

  return (
    <section id="risks-idps-safety" className="scroll-mt-24 space-y-6 sm:space-y-7">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-sm font-mono font-semibold text-violet-700 mb-2">
            05. Security Governance, IDPS &amp; Modern Safety
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight [text-wrap:balance]">
            Risks, Risk Management, IDPS &amp; Safety of {cipherName}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
            {profile.risksIntro}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-semibold ${safetyStyle.badge}`}
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{profile.riskRating}</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-semibold ${modernStatusStyle(
              profile.modernStatus.statusTone
            )}`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{profile.modernStatus.statusLabel}</span>
          </span>
        </div>
      </div>

      {/* 1. Risks & Risk Management (2-column) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risks Card */}
        <article className="min-w-0 rounded-3xl border border-[#E2E5F0] bg-white p-5 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-[#EAEDF6]">
            <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-slate-950">
                Key Security Risks
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Primary threats and failure modes
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#EAEDF6]">
            {profile.risks.map((item) => (
              <div key={item.title} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <h4 className="text-sm sm:text-base font-semibold text-slate-950">
                    {item.title}
                  </h4>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide shrink-0 ${severityBadgeClass(
                      item.severity
                    )}`}
                  >
                    {item.severity}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </article>

        {/* Risk Management Card */}
        <article className="min-w-0 rounded-3xl border border-[#E2E5F0] bg-white p-5 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-[#EAEDF6]">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-slate-950">
                Risk Management &amp; Controls
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Mitigations, key governance &amp; migration
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#EAEDF6]">
            {profile.riskManagement.map((item) => (
              <div key={item.control} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <h4 className="text-sm sm:text-base font-semibold text-slate-950">
                    {item.control}
                  </h4>
                  {item.standard && (
                    <span className="rounded-lg bg-[#F4F5F9] border border-[#E2E5F0] px-2 py-0.5 text-[11px] font-mono font-semibold text-slate-600 shrink-0">
                      {item.standard}
                    </span>
                  )}
                </div>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </article>
      </div>

      {/* 2. Intrusion Detection & Prevention System (IDPS) */}
      <article className="min-w-0 rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50/60 via-white to-violet-50/35 p-5 sm:p-7 shadow-[0_12px_32px_-16px_rgba(2,132,199,0.12)]">
        <div className="flex items-start gap-3.5 pb-4 mb-5 border-b border-sky-100">
          <div className="w-11 h-11 rounded-2xl bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-700 shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-lg sm:text-2xl font-bold text-slate-950">
              Intrusion Detection &amp; Prevention System (IDPS)
            </h3>
            <p className="mt-1 text-sm sm:text-base text-slate-600 leading-relaxed">
              {profile.idps.overview}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="min-w-0 rounded-2xl border border-[#E2E5F0] bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-sky-800 mb-3">
              <Eye className="w-4 h-4 text-sky-600 shrink-0" />
              <span>IDS Detection Signals</span>
            </div>
            <ul className="space-y-2.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed list-disc pl-5">
              {profile.idps.detection.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 rounded-2xl border border-[#E2E5F0] bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-emerald-800 mb-3">
              <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>IPS Prevention Actions</span>
            </div>
            <ul className="space-y-2.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed list-disc pl-5">
              {profile.idps.prevention.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-[#F8F9FC] px-4 py-3 overflow-x-auto">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-sky-700 mb-1">
            Sample Policy / Alert Trigger
          </div>
          <code className="text-xs sm:text-sm font-mono text-slate-800 whitespace-pre-wrap break-words">
            {profile.idps.alertPattern}
          </code>
        </div>
      </article>

      {/* 3. Usage, Applications & Limitations Snapshot */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="min-w-0 rounded-2xl border border-[#E2E5F0] bg-white p-5 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.06)]">
          <h4 className="font-display text-base sm:text-lg font-bold text-slate-950 mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-violet-500 shrink-0" />
            <span>Usage</span>
          </h4>
          <ul className="space-y-2 text-sm sm:text-[15px] text-slate-600 leading-relaxed list-disc pl-5">
            {profile.usageSummary.usage.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 rounded-2xl border border-[#E2E5F0] bg-white p-5 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.06)]">
          <h4 className="font-display text-base sm:text-lg font-bold text-slate-950 mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
            <span>Applications</span>
          </h4>
          <ul className="space-y-2 text-sm sm:text-[15px] text-slate-600 leading-relaxed list-disc pl-5">
            {profile.usageSummary.applications.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 rounded-2xl border border-[#E2E5F0] bg-white p-5 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.06)]">
          <h4 className="font-display text-base sm:text-lg font-bold text-slate-950 mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
            <span>Limitations</span>
          </h4>
          <ul className="space-y-2 text-sm sm:text-[15px] text-slate-600 leading-relaxed list-disc pl-5">
            {profile.usageSummary.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* 4. Still in Use / Part of Any Modern Algorithm? */}
      <article className="min-w-0 rounded-3xl border border-[#E2E5F0] bg-white p-5 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)]">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-violet-50 border border-violet-200 flex items-center justify-center text-violet-700 shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-lg sm:text-xl font-bold text-slate-950">
                Still in Use or Part of Any Modern Algorithm?
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Relevance in contemporary cryptography and standards
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold shrink-0 ${modernStatusStyle(
              profile.modernStatus.statusTone
            )}`}
          >
            {profile.modernStatus.statusLabel}
          </span>
        </div>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed mb-5">
          {profile.modernStatus.verdict}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {profile.modernStatus.descendants.map((d) => (
            <div
              key={d.name}
              className="min-w-0 rounded-2xl border border-[#E2E5F0] bg-[#F8F9FC] p-4"
            >
              <div className="font-display text-sm sm:text-base font-bold text-slate-950 mb-1.5">
                {d.name}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {d.relation}
              </p>
            </div>
          ))}
        </div>
      </article>

      {/* 5. Safety Assessment of the Cipher */}
      <article
        className={`min-w-0 rounded-3xl border p-5 sm:p-7 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)] ${safetyStyle.card}`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="mt-0.5">{safetyStyle.icon}</div>
            <div className="min-w-0">
              <h3 className="font-display text-lg sm:text-2xl font-bold text-slate-950">
                Safety Assessment: {profile.safety.verdict}
              </h3>
              <p className="mt-1.5 text-sm sm:text-base text-slate-700 leading-relaxed max-w-3xl">
                {profile.safety.summary}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
          <div className="min-w-0 rounded-2xl border border-emerald-200 bg-white/90 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-emerald-800 mb-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Appropriate / Safe For</span>
            </div>
            <ul className="space-y-2 text-sm sm:text-[15px] text-slate-700 leading-relaxed list-disc pl-5">
              {profile.safety.safeFor.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 rounded-2xl border border-rose-200 bg-white/90 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-rose-800 mb-3">
              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Unsafe / Not Recommended For</span>
            </div>
            <ul className="space-y-2 text-sm sm:text-[15px] text-slate-700 leading-relaxed list-disc pl-5">
              {profile.safety.unsafeFor.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </article>
    </section>
  );
}
