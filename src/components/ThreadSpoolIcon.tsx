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
        {/* winding lines: soft arcs that wrap around the spool */}
        <path d="M8 16Q24 20.5 40 14M8 22Q24 26.5 40 20M8 28Q24 32.5 40 26M8 34Q24 38.5 40 32M8 40Q24 44.5 40 38" strokeWidth="1.4" opacity=".85" />
        {/* loose thread tail, a long flowing S */}
        <path d="M40 27C47.5 26 51.5 30.5 49.5 35.5C47.5 40.5 49.5 45.5 55.5 44.5" strokeWidth="1.7" />
      </g>
    </svg>
  );
}
