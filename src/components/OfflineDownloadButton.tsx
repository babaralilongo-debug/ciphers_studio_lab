import { useEffect, useRef, useState } from 'react';
import { Check, Download, HardDrive, Loader2, AlertCircle } from 'lucide-react';

export type OfflineDownloadVariant = 'header' | 'hero' | 'menu' | 'footer';

interface OfflineDownloadButtonProps {
  variant?: OfflineDownloadVariant;
  className?: string;
  onAfterAction?: () => void;
}

const OFFLINE_FILENAME = 'Ciphers-Studio-Lab-Offline.html';
const OFFLINE_ASSET_URL = `./${OFFLINE_FILENAME}`;
const MIN_VALID_BYTES = 50_000;

type DownloadState = 'idle' | 'loading' | 'success' | 'error';

export function OfflineDownloadButton({
  variant = 'hero',
  className = '',
  onAfterAction,
}: OfflineDownloadButtonProps) {
  const [state, setState] = useState<DownloadState>('idle');
  const [detailText, setDetailText] = useState<string>('');
  const [isOfflineFile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.protocol === 'file:';
  });
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const scheduleReset = (delayMs: number) => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setState('idle');
      setDetailText('');
    }, delayMs);
  };

  const handleDownload = async () => {
    if (state === 'loading') return;

    if (isOfflineFile) {
      setState('success');
      setDetailText('Offline copy open');
      scheduleReset(3000);
      return;
    }

    setState('loading');
    setDetailText('');

    try {
      const response = await fetch(OFFLINE_ASSET_URL, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const rawHtmlText = await response.text();
      const htmlText = rawHtmlText.replace(
        /<script[^>]*src=["']\/@vite\/client["'][^>]*><\/script>\s*/gi,
        ''
      );
      const trimmed = htmlText.trim();
      const looksComplete =
        htmlText.length >= MIN_VALID_BYTES &&
        /^<!doctype html>/i.test(trimmed) &&
        /<\/html>$/i.test(trimmed) &&
        trimmed.includes('Ciphers Studio Lab');

      if (!looksComplete) {
        throw new Error('Offline HTML file failed integrity check');
      }

      const blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
      const sizeKb = Math.round(blob.size / 1024);
      const objectUrl = URL.createObjectURL(blob);

      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = OFFLINE_FILENAME;
      anchor.rel = 'noopener';
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 1500);

      setState('success');
      setDetailText(`${sizeKb} KB saved`);
      scheduleReset(4000);
      onAfterAction?.();
    } catch {
      setState('error');
      setDetailText('Download failed — try again');
      scheduleReset(5000);
    }
  };

  const getLabel = () => {
    if (isOfflineFile) {
      return state === 'success' ? 'Already offline' : 'Offline Copy Active';
    }
    switch (state) {
      case 'loading':
        return 'Preparing file…';
      case 'success':
        return detailText ? `Downloaded (${detailText})` : 'Downloaded!';
      case 'error':
        return detailText || 'Download failed';
      default:
        return variant === 'header' ? 'Offline HTML' : 'Download Offline HTML';
    }
  };

  const renderIcon = () => {
    if (isOfflineFile) {
      return <HardDrive className="w-4 h-4 shrink-0" />;
    }
    switch (state) {
      case 'loading':
        return <Loader2 className="w-4 h-4 shrink-0 animate-spin" />;
      case 'success':
        return <Check className="w-4 h-4 shrink-0" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 shrink-0" />;
      default:
        return <Download className="w-4 h-4 shrink-0" />;
    }
  };

  const baseClassesByVariant: Record<OfflineDownloadVariant, string> = {
    header:
      'inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500',
    hero:
      'inline-flex items-center gap-2 rounded-full border px-5 sm:px-6 py-3 text-sm sm:text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500',
    menu:
      'w-full inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500',
    footer:
      'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500',
  };

  const stateColorClasses = () => {
    if (isOfflineFile) {
      return 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100/80';
    }
    if (state === 'success') {
      return 'border-emerald-300 bg-emerald-600 text-white hover:bg-emerald-700';
    }
    if (state === 'error') {
      return 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100';
    }
    return variant === 'hero'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 hover:border-emerald-300'
      : 'border-[#DCE0ED] bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800';
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={state === 'loading'}
      aria-live="polite"
      title={
        isOfflineFile
          ? 'You are already viewing the standalone offline HTML file'
          : `Download self-contained ${OFFLINE_FILENAME}`
      }
      data-testid={`download-offline-${variant}`}
      className={`${baseClassesByVariant[variant]} ${stateColorClasses()} ${
        state === 'loading' ? 'opacity-80 cursor-wait' : ''
      } ${className}`}
    >
      {renderIcon()}
      <span>{getLabel()}</span>
    </button>
  );
}
