interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

/**
 * Official Dreamy Destination emblem — traced directly from the client's
 * master PDF vector artwork (100% matching silhouette) and rendered in the
 * website's Navy Blue (#0B192C), Gold (#C89B3C / #E5C158 / #A67B1F), and White palette.
 */
export const BRAND_LOGO_PATHS = {
  ribbon:
    'M27.25 15.67L29.19 15.58L40.50 19.96L48.28 23.15L56.18 23.51L61.41 23.94L65.42 24.57L69.92 25.73L73.69 27.22L77.33 29.19L81.28 32.08L84.02 34.73L86.60 37.92L88.18 40.47L89.89 43.99L90.80 46.55L91.89 50.80L92.32 53.36L92.71 58.34L92.71 61.74L92.53 64.05L91.92 67.94L90.52 73.05L89.25 76.42L87.00 80.59L85.27 83.02L83.32 85.21L81.07 87.27L79.16 88.82L76.00 90.89L73.69 92.07L70.40 93.41L67.61 94.23L63.60 95.14L60.44 95.57L59.16 95.54L59.68 95.29L63.84 94.44L66.51 93.56L68.95 92.56L73.02 90.31L75.84 88.00L77.27 86.54L79.22 84.11L80.46 81.92L81.35 79.86L82.38 75.84L82.65 72.32L82.53 68.19L82.29 66.24L81.41 62.59L80.25 59.46L78.28 55.54L75.88 51.84L73.66 48.98L72.53 47.64L69.07 44.12L63.11 38.95L56.91 34.24L43.78 25.67L38.07 22.17L29.07 17.10Z',
  stem:
    'M59.59 93.38L56.79 94.72L52.05 95.78L27.86 95.99L27.19 95.66L27.04 23.69L27.13 23.33L27.37 23.15L35.15 23.09L36.61 23.51L42.08 27.31L47.92 31.84L51.44 34.94L55.91 39.38L55.57 39.56L53.14 39.25L47.31 39.19L46.82 39.28L46.55 39.86L46.58 78.76L46.76 79.73L47.06 79.86L51.56 79.83L56.91 79.40L60.31 78.70L63.72 77.39L66.58 75.60L68.40 73.90L70.16 71.35L71.38 68.34L71.62 68.43L71.68 71.71L71.26 75.84L70.16 80.22L68.89 83.38L67.24 86.27L64.75 89.46L62.11 91.77Z',
  plane:
    'M27.98 16.67L27.83 16.89L27.89 17.62L27.74 17.86L27.01 17.37L25.61 15.67L17.89 12.84L17.55 13.12L16.73 16.28L16.95 16.64L17.68 17.13L17.65 17.37L14.00 15.94L13.12 15.18L13.39 15.03L13.76 15.06L13.97 14.82L13.66 13.48L13.39 13.18L12.75 12.87L12.36 12.39L12.78 12.24L13.27 12.30L13.42 12.14L13.15 10.72L10.35 9.26L7.95 7.53L7.49 6.92L7.28 6.19L7.56 5.95L8.53 5.79L10.59 6.16L14.85 7.86L15.46 7.89L18.13 6.70L18.16 6.43L17.71 5.82L17.86 5.70L19.23 6.13L19.83 6.10L22.57 4.85L22.75 4.61L22.60 4.24L22.75 4.00L23.60 4.21L26.43 5.70L27.13 6.16L27.13 6.31L25.55 6.01L23.15 7.65L22.63 8.22L22.02 8.41L19.86 9.84L19.59 10.20L20.08 10.66L22.75 12.11L26.03 14.21L26.64 14.45L29.07 13.60L29.92 13.69L30.32 14.09L28.89 15.18Z',
} as const;

export function BrandLogo({
  variant = 'light',
  size = 'md',
  showWordmark = true,
}: BrandLogoProps) {
  const iconDim = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const textColor = variant === 'dark' ? 'text-white' : 'text-[#0B192C]';
  const planeColor = variant === 'dark' ? '#FFFFFF' : '#0B192C';
  const goldId = `dd-gold-${variant}-${size}`;
  const stemId = `dd-stem-${variant}-${size}`;

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDim} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={goldId} x1="26" y1="14" x2="92" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={variant === 'dark' ? '#F3D882' : '#E5C158'} />
            <stop offset="52%" stopColor={variant === 'dark' ? '#E5C158' : '#C89B3C'} />
            <stop offset="100%" stopColor={variant === 'dark' ? '#C89B3C' : '#A67B1F'} />
          </linearGradient>
          <linearGradient id={stemId} x1="27" y1="23" x2="71" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={variant === 'dark' ? '#FFFFFF' : '#1B365D'} />
            <stop offset="55%" stopColor={variant === 'dark' ? '#F8FAFC' : '#0B192C'} />
            <stop offset="100%" stopColor={variant === 'dark' ? '#E2E8F0' : '#07101D'} />
          </linearGradient>
        </defs>
        <path d={BRAND_LOGO_PATHS.ribbon} fill={`url(#${goldId})`} />
        <path d={BRAND_LOGO_PATHS.stem} fill={`url(#${stemId})`} />
        <path d={BRAND_LOGO_PATHS.plane} fill={planeColor} />
      </svg>
      {showWordmark && (
        <span
          className={`font-display text-[19px] sm:text-xl font-semibold tracking-tight ${textColor}`}
        >
          Dreamy Destination
        </span>
      )}
    </span>
  );
}
