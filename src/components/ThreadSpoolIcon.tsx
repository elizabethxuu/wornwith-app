// A spool of thread (like 🧵), drawn as a fine line icon in the same
// hand as the trench coat: flanged wooden spool, wound thread, and a
// loose tail curling away. Uses currentColor like the icons around it.
export default function ThreadSpoolIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size * 0.95} height={size * 1.1} viewBox="0 0 48 56" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* top and bottom flanges */}
        <rect x="6" y="4" width="30" height="6" rx="2.5" strokeWidth="2.6" />
        <rect x="6" y="46" width="30" height="6" rx="2.5" strokeWidth="2.6" />
        {/* wound thread */}
        <path d="M10 10V46M32 10V46" strokeWidth="2.6" />
        {/* winding lines */}
        <path d="M10 15L32 13M10 21L32 19M10 27L32 25M10 33L32 31M10 39L32 37M10 45L32 43" strokeWidth="1.5" opacity=".85" />
        {/* loose thread tail */}
        <path d="M32 29C38 29 41 33 39.5 37.5C38 42 41.5 45.5 45 44" strokeWidth="1.8" />
      </g>
    </svg>
  );
}
