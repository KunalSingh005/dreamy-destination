interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
}

/**
 * Vector monogram faithfully inspired by the uploaded Dreamy Destination card
 * (stylized letter D ribbon soaring upward into a jet silhouette),
 * crafted in the brand's Navy Blue, Golden, and White palette.
 */
export function BrandLogo({ variant = 'light', size = 'md' }: BrandLogoProps) {
  const iconDim = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textColor = variant === 'dark' ? 'text-white' : 'text-[#0B192C]';
  const stemColor = variant === 'dark' ? '#FFFFFF' : '#0B192C';
  const goldColor = '#C89B3C';
  const goldHighlight = '#E5C158';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDim} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`dd-gold-${variant}`} x1="16" y1="54" x2="54" y2="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={goldColor} />
            <stop offset="65%" stopColor={goldHighlight} />
            <stop offset="100%" stopColor={goldColor} />
          </linearGradient>
        </defs>
        {/* Stylized 'D' vertical pillar */}
        <path
          d="M18.5 27.2C18.5 26.0954 19.3954 25.2 20.5 25.2H26.5C27.6046 25.2 28.5 26.0954 28.5 27.2V51.2C28.5 52.3046 27.6046 53.2 26.5 53.2H20.5C19.3954 53.2 18.5 52.3046 18.5 51.2V27.2Z"
          fill={stemColor}
        />
        {/* Sweeping 'D' arc curving into soaring golden flight contrail */}
        <path
          d="M25 53.2C41 53.9 52.2 45.6 52.4 33.8C52.6 23.2 44.6 16.8 31.6 15.5C38.8 19.6 43 25.2 42.8 33.8C42.6 43.2 35.6 49.4 25 50V53.2Z"
          fill={`url(#dd-gold-${variant})`}
        />
        {/* Crisp commercial airplane silhouette soaring off the golden arc */}
        <g transform="translate(20.5 13.8) rotate(-66) scale(0.86)">
          <path
            d="M0 -10.8C1.0 -10.8 1.65 -9.5 1.65 -8.0V-2.6L10.4 2.4C10.9 2.7 11.0 3.3 10.7 3.8L10.2 4.5C9.95 4.85 9.5 4.95 9.1 4.75L1.65 1.9V6.8L4.9 9.0C5.15 9.18 5.25 9.5 5.15 9.8L4.95 10.35C4.85 10.65 4.5 10.8 4.2 10.65L0.9 9.35L0.45 10.75C0.35 11.0 -0.35 11.0 -0.45 10.75L-0.9 9.35L-4.2 10.65C-4.5 10.8 -4.85 10.65 -4.95 10.35L-5.15 9.8C-5.25 9.5 -5.15 9.18 -4.9 9.0L-1.65 6.8V1.9L-9.1 4.75C-9.5 4.95 -9.95 4.85 -10.2 4.5L-10.7 3.8C-11.0 3.3 -10.9 2.7 -10.4 2.4L-1.65 -2.6V-8.0C-1.65 -9.5 -1.0 -10.8 0 -10.8Z"
            fill={stemColor}
          />
        </g>
      </svg>
      <span
        className={`font-display text-[19px] sm:text-xl font-semibold tracking-tight ${textColor}`}
      >
        Dreamy Destination
      </span>
    </span>
  );
}
