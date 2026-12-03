// The slim, belted trench coat from the Worn With Care "Wrapped" video,
// redrawn as a line icon. Uses currentColor like the lucide icons around it.
export default function TrenchCoatIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size * 0.62} height={size * 1.1} viewBox="0 0 52 92" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 4L10 8Q7 10 6.5 14L4 50L9.5 51L11 26L13.5 50.5L10 86H42L38.5 50.5L41 26L42.5 51L48 50L45.5 14Q45 10 42 8L33 4" />
        <path d="M19 4L26 17L33 4" />
        <path d="M19 4L15.5 13L23 28" />
        <path d="M33 4L36.5 13L29 28" />
        <path d="M23 28V86" />
        <path d="M13.3 48H38.7" />
        <path d="M13.6 53H38.4" />
        <rect x="22.5" y="46.5" width="6" height="8" rx="1" />
        <path d="M28.5 53L31 63" />
        <path d="M14.5 60L17 68" strokeWidth={2.6} />
        <path d="M37.5 60L35 68" strokeWidth={2.6} />
      </g>
      <g fill="currentColor">
        <circle cx="27.5" cy="34" r="2" /><circle cx="34" cy="34" r="2" />
        <circle cx="27.5" cy="41" r="2" /><circle cx="34" cy="41" r="2" />
      </g>
    </svg>
  );
}
