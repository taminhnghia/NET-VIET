import React, { useState } from 'react';
import { Check, Copy, Download, Image as ImageIcon } from 'lucide-react';
import {
  BrandMark,
  OFFICE_PALETTE,
  buildBrandSvgString,
  buildWordmarkSvgString,
  type BrandMarkVariant,
} from './BrandMark';

interface BrandKitPanelProps {
  isVi: boolean;
}

const THUMBNAIL_BG = '/src/assets/images/netviet_office_thumbnail_1797867947713.jpg';

const HEAD_SNIPPET = `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="apple-touch-icon" href="/logo.svg" />
<meta property="og:title" content="NétViệt — Bộ gõ tiếng Việt cho vinaoffice.asia" />
<meta property="og:image" content="/assets/netviet-thumbnail.png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="/assets/netviet-thumbnail.png" />`;

function triggerDownload(href: string, filename: string) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function downloadSvg(svgMarkup: string, filename: string) {
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function svgToPngBlob(svgMarkup: string, width: number, height: number): Promise<Blob | null> {
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    img.src = url;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('SVG load failed'));
    });

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, width, height);

    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function downloadBrandPng(variant: BrandMarkVariant, filename: string, size = 1024) {
  const svg = buildBrandSvgString(variant, size);
  const blob = await svgToPngBlob(svg, size, size);
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function downloadWordmarkPng(filename: string) {
  const svg = buildWordmarkSvgString();
  const blob = await svgToPngBlob(svg, 1260, 330);
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function downloadThumbnailPng(filename: string) {
  const bgImg = new Image();
  bgImg.crossOrigin = 'anonymous';
  bgImg.src = THUMBNAIL_BG;
  await new Promise<void>((resolve, reject) => {
    bgImg.onload = () => resolve();
    bgImg.onerror = () => reject(new Error('Failed to load background'));
  });

  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Draw crisp 16:9 cover crop
  const bgRatio = bgImg.naturalWidth / bgImg.naturalHeight;
  const targetRatio = 1280 / 720;
  let sx = 0, sy = 0, sw = bgImg.naturalWidth, sh = bgImg.naturalHeight;
  if (bgRatio > targetRatio) {
    sw = bgImg.naturalHeight * targetRatio;
    sx = (bgImg.naturalWidth - sw) / 2;
  } else {
    sh = bgImg.naturalWidth / targetRatio;
    sy = (bgImg.naturalHeight - sh) / 2;
  }
  ctx.drawImage(bgImg, sx, sy, sw, sh, 0, 0, 1280, 720);

  // Soft white scrim on left side for crisp readability
  const scrim = ctx.createLinearGradient(0, 0, 760, 0);
  scrim.addColorStop(0, 'rgba(248, 250, 252, 0.94)');
  scrim.addColorStop(0.65, 'rgba(248, 250, 252, 0.72)');
  scrim.addColorStop(1, 'rgba(248, 250, 252, 0)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, 760, 720);

  // Draw exact same master logo SVG mark
  const logoSvg = buildBrandSvgString('logo', 120);
  const logoBlob = new Blob([logoSvg], { type: 'image/svg+xml;charset=utf-8' });
  const logoUrl = URL.createObjectURL(logoBlob);
  try {
    const logoImg = new Image();
    logoImg.src = logoUrl;
    await new Promise<void>((resolve, reject) => {
      logoImg.onload = () => resolve();
      logoImg.onerror = () => reject(new Error('Logo render failed'));
    });
    ctx.drawImage(logoImg, 78, 178, 86, 86);
  } finally {
    URL.revokeObjectURL(logoUrl);
  }

  ctx.fillStyle = OFFICE_PALETTE.primary;
  ctx.font = '600 21px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText('vinaoffice.asia', 82, 314);

  ctx.fillStyle = OFFICE_PALETTE.slate;
  ctx.font = '700 84px "Plus Jakarta Sans", "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText('NétViệt', 78, 396);

  ctx.fillStyle = '#334155';
  ctx.font = '500 27px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText('Bộ gõ tiếng Việt gọn nhẹ cho văn phòng', 82, 448);

  ctx.fillStyle = '#64748B';
  ctx.font = '500 20px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText('Telex · VNI · Chính tả · Gõ tắt tự thêm dấu', 82, 496);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return;
  const outUrl = URL.createObjectURL(blob);
  triggerDownload(outUrl, filename);
  window.setTimeout(() => URL.revokeObjectURL(outUrl), 1000);
}

export const BrandKitPanel: React.FC<BrandKitPanelProps> = ({ isVi }) => {
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [thumbError, setThumbError] = useState(false);
  const [exportingThumb, setExportingThumb] = useState(false);

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(HEAD_SNIPPET);
      setCopiedHtml(true);
      window.setTimeout(() => setCopiedHtml(false), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleExportThumb = async () => {
    try {
      setExportingThumb(true);
      await downloadThumbnailPng('netviet-thumbnail-1280x720.png');
    } catch {
      triggerDownload(THUMBNAIL_BG, 'netviet-thumbnail-bg.jpg');
    } finally {
      setExportingThumb(false);
    }
  };

  return (
    <div className="p-3.5 sm:p-4 space-y-4 overflow-y-auto">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
        <div>
          <h1 className="font-display text-sm font-semibold text-slate-900">
            {isVi
              ? `Hệ thống nhận diện NétViệt · v${__APP_VERSION__}`
              : `NétViệt Brand System · v${__APP_VERSION__}`}
          </h1>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {isVi
              ? 'Toàn bộ Logo, Avatar, Icon, Favicon, Thumbnail và giao diện dùng chung một biểu tượng gốc.'
              : 'All assets and UI share one exact master emblem and Office Blue color system.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 text-[11px] text-slate-600 tabular-nums">
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded-[3px] bg-[#1D4ED8]" />
            <span className="font-mono">#1D4ED8</span>
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded-[3px] bg-[#1E3A8A]" />
            <span className="font-mono">#1E3A8A</span>
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded-[3px] bg-[#93C5FD]" />
            <span className="font-mono">#93C5FD</span>
          </span>
        </div>
      </div>

      {/* Featured 16:9 Thumbnail Banner (uses exact same master BrandMark!) */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-900">Thumbnail / OG Banner</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-slate-500 tabular-nums">1280×720</span>
          </div>

          <button
            type="button"
            disabled={exportingThumb}
            onClick={handleExportThumb}
            className="h-7 px-3 rounded-lg bg-[#1D4ED8] text-white text-[11px] font-semibold hover:bg-[#1E40AF] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3 h-3" />
            <span>
              {exportingThumb
                ? isVi
                  ? 'Đang xuất PNG...'
                  : 'Exporting...'
                : isVi
                ? 'Tải Thumbnail PNG'
                : 'Download PNG'}
            </span>
          </button>
        </div>

        <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-slate-200 bg-[#F8FAFC]">
          {thumbError ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 gap-1">
              <ImageIcon className="w-5 h-5" />
              <span className="text-xs">Thumbnail 16:9</span>
            </div>
          ) : (
            <img
              src={THUMBNAIL_BG}
              alt="NétViệt Office background"
              referrerPolicy="no-referrer"
              onError={() => setThumbError(true)}
              className="w-full h-full object-cover"
            />
          )}

          {/* Soft left scrim + Exact unified master logo lockup */}
          <div
            className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10 pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, rgba(248,250,252,0.94) 0%, rgba(248,250,252,0.75) 42%, rgba(248,250,252,0) 68%)',
            }}
          >
            <BrandMark variant="logo" size={44} className="mb-2.5 drop-shadow-2xs" />
            <span className="font-display text-[11px] font-semibold text-[#1D4ED8] tracking-wide">
              vinaoffice.asia
            </span>
            <div className="font-display text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight leading-tight mt-0.5">
              NétViệt
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-700 mt-1 max-w-[300px] leading-snug">
              {isVi
                ? 'Bộ gõ tiếng Việt gọn nhẹ cho văn phòng'
                : 'Lightweight Vietnamese IME for office'}
            </p>
            <div className="text-[10px] sm:text-[11px] text-slate-500 mt-2">
              Telex · VNI · Chính tả · Gõ tắt tự thêm dấu
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Wordmark Lockup Preview (Light & Dark) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="border border-slate-200 rounded-xl bg-white p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark variant="logo" size={38} className="shrink-0" />
            <div className="leading-tight">
              <div className="font-display text-lg font-bold tracking-tight text-slate-950">
                NétViệt
              </div>
              <div className="text-[11px] font-semibold text-[#1D4ED8]">vinaoffice.asia</div>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => downloadSvg(buildWordmarkSvgString(), 'netviet-wordmark.svg')}
              className="h-7 px-2 rounded-md border border-slate-200 text-[10px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              SVG
            </button>
            <button
              type="button"
              onClick={() => downloadWordmarkPng('netviet-wordmark.png')}
              className="h-7 px-2 rounded-md bg-slate-900 text-[10px] font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              PNG
            </button>
          </div>
        </div>

        <div className="border border-slate-800 rounded-xl bg-[#0F172A] p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark variant="mono-white" size={38} className="shrink-0" />
            <div className="leading-tight">
              <div className="font-display text-lg font-bold tracking-tight text-white">
                NétViệt
              </div>
              <div className="text-[11px] font-medium text-blue-300">vinaoffice.asia</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => downloadSvg(buildBrandSvgString('mono-white', 512), 'netviet-mark-white.svg')}
            className="h-7 px-2.5 rounded-md border border-slate-700 text-[10px] font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer shrink-0"
          >
            SVG
          </button>
        </div>
      </div>

      {/* 4 Unified Square Identity Assets (all exact same master mark!) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <AssetCard
          title="Logo"
          meta="Vector · 1:1"
          onSvg={() => downloadSvg(buildBrandSvgString('logo', 512), 'netviet-logo.svg')}
          onPng={() => downloadBrandPng('logo', 'netviet-logo-1024.png', 1024)}
        >
          <div className="aspect-square w-full bg-white flex items-center justify-center p-4">
            <BrandMark variant="logo" size={88} />
          </div>
        </AssetCard>

        <AssetCard
          title="Avatar"
          meta="Tròn · 1:1"
          onSvg={() => downloadSvg(buildBrandSvgString('avatar', 512), 'netviet-avatar.svg')}
          onPng={() => downloadBrandPng('avatar', 'netviet-avatar-1024.png', 1024)}
        >
          <div className="aspect-square w-full bg-slate-50 flex items-center justify-center p-4">
            <BrandMark variant="avatar" size={88} />
          </div>
        </AssetCard>

        <AssetCard
          title="App Icon"
          meta="Desktop · 1:1"
          onSvg={() => downloadSvg(buildBrandSvgString('icon', 512), 'netviet-app-icon.svg')}
          onPng={() => downloadBrandPng('icon', 'netviet-app-icon-1024.png', 1024)}
        >
          <div className="aspect-square w-full bg-[#F8FAFC] flex items-center justify-center p-4">
            <BrandMark variant="icon" size={88} className="drop-shadow-sm" />
          </div>
        </AssetCard>

        <AssetCard
          title="Favicon"
          meta="16–512px"
          onSvg={() => downloadSvg(buildBrandSvgString('favicon', 64), 'favicon.svg')}
          onPng={() => downloadBrandPng('favicon', 'favicon-512.png', 512)}
        >
          <div className="aspect-square w-full bg-slate-50 flex flex-col items-center justify-center gap-2.5 p-3">
            <BrandMark variant="favicon" size={56} className="drop-shadow-2xs" />
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center gap-0.5">
                <BrandMark variant="favicon" size={24} />
                <span className="text-[9px] font-mono text-slate-400">24px</span>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <BrandMark variant="favicon" size={16} />
                <span className="text-[9px] font-mono text-slate-400">16px</span>
              </div>
            </div>
          </div>
        </AssetCard>
      </div>

      {/* Browser Tab Preview + HTML Head Snippet */}
      <div className="grid grid-cols-1 md:grid-cols-[210px_1fr] gap-3">
        <div className="p-3 rounded-xl border border-slate-200 bg-[#FAFBFC] flex flex-col justify-center gap-2">
          <span className="text-[11px] font-semibold text-slate-600">
            {isVi ? 'Xem trước tab trình duyệt' : 'Browser tab preview'}
          </span>
          <div className="h-8 px-2.5 rounded-lg bg-white border border-slate-200 flex items-center gap-2 shadow-2xs">
            <BrandMark variant="favicon" size={16} className="shrink-0" />
            <span className="text-[11px] font-medium text-slate-800 truncate">
              NétViệt — VinaOffice
            </span>
          </div>
        </div>

        <div className="p-3 rounded-xl border border-slate-200 bg-[#FAFBFC] space-y-1.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-700">
              {isVi ? 'Thẻ HTML gắn vào vinaoffice.asia' : 'HTML meta snippet'}
            </span>
            <button
              type="button"
              onClick={handleCopySnippet}
              className="text-[11px] font-medium text-[#1D4ED8] hover:text-[#1E40AF] flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              {copiedHtml ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedHtml ? (isVi ? 'Đã chép' : 'Copied') : isVi ? 'Sao chép' : 'Copy'}</span>
            </button>
          </div>
          <pre className="p-2 rounded-lg bg-white border border-slate-200 font-mono text-[10px] leading-relaxed text-slate-700 overflow-x-auto">
            {HEAD_SNIPPET}
          </pre>
        </div>
      </div>
    </div>
  );
};

interface AssetCardProps {
  title: string;
  meta: string;
  onSvg: () => void;
  onPng: () => void;
  children: React.ReactNode;
}

const AssetCard: React.FC<AssetCardProps> = ({ title, meta, onSvg, onPng, children }) => (
  <div className="border border-slate-200 rounded-xl overflow-hidden bg-white flex flex-col">
    {children}
    <div className="px-2.5 py-2 border-t border-slate-100 space-y-1.5">
      <div className="flex items-baseline justify-between gap-1">
        <span className="text-xs font-semibold text-slate-900 truncate">{title}</span>
        <span className="text-[10px] text-slate-400 tabular-nums shrink-0">{meta}</span>
      </div>
      <div className="grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={onSvg}
          className="h-6 rounded-md border border-slate-200 text-[10px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          SVG
        </button>
        <button
          type="button"
          onClick={onPng}
          className="h-6 rounded-md bg-[#1D4ED8] text-[10px] font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
        >
          PNG
        </button>
      </div>
    </div>
  </div>
);
