import React from 'react';

export const OFFICE_PALETTE = {
  primary: '#1D4ED8',
  bright: '#2563EB',
  navy: '#1E3A8A',
  accent: '#93C5FD',
  slate: '#0F172A',
  canvas: '#F8FAFC',
};

export type BrandMarkVariant = 'logo' | 'icon' | 'favicon' | 'avatar' | 'mono-white';

interface BrandMarkProps {
  variant?: BrandMarkVariant;
  size?: number;
  className?: string;
}

/**
 * Single source-of-truth vector geometry for NétViệt (Office Blue edition).
 * Every asset (Logo, Wordmark, Avatar, App Icon, Favicon, Thumbnail) reuses
 * these exact same folded-document + V + acute accent paths.
 */
export function buildBrandSvgString(variant: BrandMarkVariant, px = 512): string {
  // Shared exact V + acute diacritic accent inside document safe area
  const docV = `<path d="M49.5 28H59L51 40H42.5L49.5 28Z" fill="#FFFFFF"/>
  <path d="M26 44H37.2L48 67.5L58.8 44H70L53.2 78H42.8L26 44Z" fill="#FFFFFF"/>`;

  if (variant === 'logo') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 100 100" fill="none">
  <defs>
    <linearGradient id="nv-g" x1="12" y1="10" x2="84" y2="90" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#2563EB"/>
      <stop offset="100%" stop-color="#1E3A8A"/>
    </linearGradient>
  </defs>
  <path d="M22 10H64L84 30V80C84 85.5228 79.5228 90 74 90H22C16.4772 90 12 85.5228 12 80V20C12 14.4772 16.4772 10 22 10Z" fill="url(#nv-g)"/>
  <path d="M64 10V24C64 27.3137 66.6863 30 70 30H84L64 10Z" fill="#93C5FD"/>
  ${docV}
</svg>`;
  }

  if (variant === 'avatar') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 100 100" fill="none">
  <defs>
    <linearGradient id="nv-av" x1="8" y1="6" x2="92" y2="94" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#2563EB"/>
      <stop offset="100%" stop-color="#1E3A8A"/>
    </linearGradient>
  </defs>
  <circle cx="50" cy="50" r="50" fill="url(#nv-av)"/>
  <g transform="translate(22 20) scale(0.58)">
    <path d="M22 10H64L84 30V80C84 85.5228 79.5228 90 74 90H22C16.4772 90 12 85.5228 12 80V20C12 14.4772 16.4772 10 22 10Z" fill="#FFFFFF" fill-opacity="0.16" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round"/>
    <path d="M64 10V24C64 27.3137 66.6863 30 70 30H84L64 10Z" fill="#93C5FD"/>
    <path d="M49.5 28H59L51 40H42.5L49.5 28Z" fill="#FFFFFF"/>
    <path d="M26 44H37.2L48 67.5L58.8 44H70L53.2 78H42.8L26 44Z" fill="#FFFFFF"/>
  </g>
</svg>`;
  }

  if (variant === 'icon') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 100 100" fill="none">
  <defs>
    <linearGradient id="nv-ic" x1="10" y1="6" x2="90" y2="96" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#2563EB"/>
      <stop offset="100%" stop-color="#1E3A8A"/>
    </linearGradient>
    <linearGradient id="nv-sheet" x1="20" y1="14" x2="80" y2="86" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#EFF6FF"/>
    </linearGradient>
  </defs>
  <rect width="100" height="100" rx="22" fill="url(#nv-ic)"/>
  <g transform="translate(13 10) scale(0.76)">
    <path d="M22 10H64L84 30V80C84 85.5228 79.5228 90 74 90H22C16.4772 90 12 85.5228 12 80V20C12 14.4772 16.4772 10 22 10Z" fill="url(#nv-sheet)"/>
    <path d="M64 10V24C64 27.3137 66.6863 30 70 30H84L64 10Z" fill="#BFDBFE"/>
    <path d="M49.5 28H59L51 40H42.5L49.5 28Z" fill="#1D4ED8"/>
    <path d="M26 44H37.2L48 67.5L58.8 44H70L53.2 78H42.8L26 44Z" fill="#1E3A8A"/>
  </g>
</svg>`;
  }

  if (variant === 'mono-white') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 100 100" fill="none">
  <path d="M22 10H64L84 30V80C84 85.5228 79.5228 90 74 90H22C16.4772 90 12 85.5228 12 80V20C12 14.4772 16.4772 10 22 10Z" fill="#FFFFFF" fill-opacity="0.16" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round"/>
  <path d="M64 10V24C64 27.3137 66.6863 30 70 30H84L64 10Z" fill="#FFFFFF" fill-opacity="0.85"/>
  ${docV}
</svg>`;
  }

  // favicon (bold edge-to-edge contrast for 16px / 32px tabs)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 100 100" fill="none">
  <defs>
    <linearGradient id="nv-fav" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#2563EB"/>
      <stop offset="100%" stop-color="#1E3A8A"/>
    </linearGradient>
  </defs>
  <rect width="100" height="100" rx="22" fill="url(#nv-fav)"/>
  <path d="M72 0V20C72 24.4183 75.5817 28 80 28H100L72 0Z" fill="#93C5FD" fill-opacity="0.72"/>
  <path d="M51 19H62.5L52.5 34H42L51 19Z" fill="#FFFFFF"/>
  <path d="M23 39H36.5L50 67.5L63.5 39H77L56.5 81H43.5L23 39Z" fill="#FFFFFF"/>
</svg>`;
}

export function buildWordmarkSvgString(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="110" viewBox="0 0 420 110" fill="none">
  <defs>
    <linearGradient id="nv-wm" x1="12" y1="10" x2="84" y2="90" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#2563EB"/>
      <stop offset="100%" stop-color="#1E3A8A"/>
    </linearGradient>
  </defs>
  <g transform="translate(8 5)">
    <path d="M22 10H64L84 30V80C84 85.5228 79.5228 90 74 90H22C16.4772 90 12 85.5228 12 80V20C12 14.4772 16.4772 10 22 10Z" fill="url(#nv-wm)"/>
    <path d="M64 10V24C64 27.3137 66.6863 30 70 30H84L64 10Z" fill="#93C5FD"/>
    <path d="M49.5 28H59L51 40H42.5L49.5 28Z" fill="#FFFFFF"/>
    <path d="M26 44H37.2L48 67.5L58.8 44H70L53.2 78H42.8L26 44Z" fill="#FFFFFF"/>
  </g>
  <text x="112" y="61" fill="#0F172A" font-family="Plus Jakarta Sans, Be Vietnam Pro, system-ui, sans-serif" font-size="48" font-weight="700" letter-spacing="-1.5">NétViệt</text>
  <text x="114" y="85" fill="#1D4ED8" font-family="Be Vietnam Pro, system-ui, sans-serif" font-size="16" font-weight="600" letter-spacing="0.4">vinaoffice.asia</text>
</svg>`;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  variant = 'logo',
  size = 32,
  className = '',
}) => {
  const uid = React.useId().replace(/:/g, '');

  if (variant === 'avatar') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        className={className}
        aria-label="NétViệt Avatar"
      >
        <defs>
          <linearGradient id={`nv-av-${uid}`} x1="8" y1="6" x2="92" y2="94" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill={`url(#nv-av-${uid})`} />
        <g transform="translate(22 20) scale(0.58)">
          <path
            d="M22 10H64L84 30V80C84 85.5228 79.5228 90 74 90H22C16.4772 90 12 85.5228 12 80V20C12 14.4772 16.4772 10 22 10Z"
            fill="#FFFFFF"
            fillOpacity="0.16"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path d="M64 10V24C64 27.3137 66.6863 30 70 30H84L64 10Z" fill="#93C5FD" />
          <path d="M49.5 28H59L51 40H42.5L49.5 28Z" fill="#FFFFFF" />
          <path d="M26 44H37.2L48 67.5L58.8 44H70L53.2 78H42.8L26 44Z" fill="#FFFFFF" />
        </g>
      </svg>
    );
  }

  if (variant === 'icon') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        className={className}
        aria-label="NétViệt App Icon"
      >
        <defs>
          <linearGradient id={`nv-ic-${uid}`} x1="10" y1="6" x2="90" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
          <linearGradient id={`nv-sh-${uid}`} x1="20" y1="14" x2="80" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EFF6FF" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" rx="22" fill={`url(#nv-ic-${uid})`} />
        <g transform="translate(13 10) scale(0.76)">
          <path
            d="M22 10H64L84 30V80C84 85.5228 79.5228 90 74 90H22C16.4772 90 12 85.5228 12 80V20C12 14.4772 16.4772 10 22 10Z"
            fill={`url(#nv-sh-${uid})`}
          />
          <path d="M64 10V24C64 27.3137 66.6863 30 70 30H84L64 10Z" fill="#BFDBFE" />
          <path d="M49.5 28H59L51 40H42.5L49.5 28Z" fill="#1D4ED8" />
          <path d="M26 44H37.2L48 67.5L58.8 44H70L53.2 78H42.8L26 44Z" fill="#1E3A8A" />
        </g>
      </svg>
    );
  }

  if (variant === 'favicon') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        className={className}
        aria-label="NétViệt Favicon"
      >
        <defs>
          <linearGradient id={`nv-fav-${uid}`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" rx="22" fill={`url(#nv-fav-${uid})`} />
        <path d="M72 0V20C72 24.4183 75.5817 28 80 28H100L72 0Z" fill="#93C5FD" fillOpacity="0.72" />
        <path d="M51 19H62.5L52.5 34H42L51 19Z" fill="#FFFFFF" />
        <path d="M23 39H36.5L50 67.5L63.5 39H77L56.5 81H43.5L23 39Z" fill="#FFFFFF" />
      </svg>
    );
  }

  if (variant === 'mono-white') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        className={className}
        aria-label="NétViệt Mark"
      >
        <path
          d="M22 10H64L84 30V80C84 85.5228 79.5228 90 74 90H22C16.4772 90 12 85.5228 12 80V20C12 14.4772 16.4772 10 22 10Z"
          fill="#FFFFFF"
          fillOpacity="0.16"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M64 10V24C64 27.3137 66.6863 30 70 30H84L64 10Z" fill="#FFFFFF" fillOpacity="0.85" />
        <path d="M49.5 28H59L51 40H42.5L49.5 28Z" fill="#FFFFFF" />
        <path d="M26 44H37.2L48 67.5L58.8 44H70L53.2 78H42.8L26 44Z" fill="#FFFFFF" />
      </svg>
    );
  }

  // Default: logo (folded document sheet + V + acute accent)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-label="NétViệt Logo"
    >
      <defs>
        <linearGradient id={`nv-lg-${uid}`} x1="12" y1="10" x2="84" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
      </defs>
      <path
        d="M22 10H64L84 30V80C84 85.5228 79.5228 90 74 90H22C16.4772 90 12 85.5228 12 80V20C12 14.4772 16.4772 10 22 10Z"
        fill={`url(#nv-lg-${uid})`}
      />
      <path d="M64 10V24C64 27.3137 66.6863 30 70 30H84L64 10Z" fill="#93C5FD" />
      <path d="M49.5 28H59L51 40H42.5L49.5 28Z" fill="#FFFFFF" />
      <path d="M26 44H37.2L48 67.5L58.8 44H70L53.2 78H42.8L26 44Z" fill="#FFFFFF" />
    </svg>
  );
};
