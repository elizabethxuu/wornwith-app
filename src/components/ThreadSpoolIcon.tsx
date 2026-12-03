// A spool of thread (like 🧵), drawn as a fine line icon in the same
// hand as the trench coat: flanged spool, wound thread, and a loose tail
// curling away. Uses currentColor like the icons around it.
export default function ThreadSpoolIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size * 1.15} height={size * 1.1} viewBox="0 0 58 56" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* top and bottom flanges */}
        <rect x="3" y="4" width="42" height="6.5" rx="3" strokeWidth="2.6" />
        <rect x="3" y="45.5" width="42" height="6.5" rx="3" strokeWidth="2.6" />
        {/* wound thread */}
        <path d="M8 10.5V45.5M40 10.5V45.5" strokeWidth="2.6" />
        {/* winding lines */}
        <path d="M8 15.5L40 13.5M8 21.5L40 19.5M8 27.5L40 25.5M8 33.5L40 31.5M8 39.5L40 37.5M8 45L40 43.5" strokeWidth="1.5" opacity=".85" />
        {/* loose thread tail */}
        <path d="M40 29C47 29 50.5 33 49 37.5C47.5 42 51 45.5 55 44" strokeWidth="1.8" />
      </g>
    </svg>
  );
}
