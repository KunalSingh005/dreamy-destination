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
          d="M19 18C19 16.8954 19.8954 16 21 16H27.5C28.6046 16 29.5 16.8954 29.5 18V47C29.5 48.1046 28.6046 49 27.5 49H21C19.8954 49 19 48.1046 19 47V18Z"
          fill={stemColor}
        />
        {/* Sweeping 'D' arc curving into soaring flight contrail */}
        <path
          d="M24 49C39 50.5 49.5 42.5 50 31.5C50.5 21 41.5 14 25.5 12.2L15 9.8C28.5 14.8 40.5 20.5 40.5 31.5C40.5 40.8 33.8 45.8 24 46.2V49Z"
          fill={`url(#dd-gold-${variant})`}
        />
        {/* Ascending jet silhouette at upper-left crest */}
        <path
          d="M6.2 7.1L14.2 10.6L16.5 8.1L17.9 9.0L15.4 12.0L18.4 14.8L16.7 15.8L13.2 12.9L9.8 14.7L8.7 13.8L11.2 11.4L5.2 8.7L6.2 7.1Z"
          fill={stemColor}
        />
      </svg>
      <span
        className={`font-display text-[19px] sm:text-xl font-semibold tracking-tight ${textColor}`}
      >
        Dreamy Destination
      </span>
    </span>
  );
}
