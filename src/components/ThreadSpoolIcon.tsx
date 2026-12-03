// A spool of thread (like 🧵), drawn as a fine line icon in the same
// hand as the trench coat: flanged spool, wound thread, and a loose tail
// curling away. Uses currentColor like the icons around it.
export default function ThreadSpoolIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size * 1.1} height={size * 1.03} viewBox="-8 2 60 56" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* top and bottom flanges */}
        <rect x="4" y="4" width="36" height="6.5" rx="3" strokeWidth="2.6" />
        <rect x="4" y="45.5" width="36" height="6.5" rx="3" strokeWidth="2.6" />
        {/* wound thread */}
        <path d="M8.5 10.5V45.5M35.5 10.5V45.5" strokeWidth="2.6" />
        {/* winding lines: soft arcs that wrap around the spool */}
        <path d="M8.5 17Q22 21 35.5 15.5M8.5 24.5Q22 28.5 35.5 23M8.5 32Q22 36 35.5 30.5M8.5 39.5Q22 43.5 35.5 38" strokeWidth="1.4" opacity=".85" />
        {/* loose thread tail, a long flowing S */}
        <path d="M35.5 27C43 26 47 30.5 45 35.5C43 40.5 45 45.5 51 44.5" strokeWidth="1.7" />
      </g>
    </svg>
  );
}
