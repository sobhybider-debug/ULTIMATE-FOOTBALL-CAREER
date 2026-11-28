import { Club } from '../types/football';

interface ClubBadgeProps {
  club: Club;
  size?: number;
}

export default function ClubBadge({ club, size = 40 }: ClubBadgeProps) {
  const p = club.homeKit.primary;
  const s = club.homeKit.secondary;
  const textCol = p.toLowerCase() === '#ffffff' || p.toLowerCase() === '#facc15' ? '#0f172a' : '#ffffff';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="shrink-0 drop-shadow-sm"
      aria-label={club.name}
    >
      <path
        d="M10 10 L54 10 L54 32 C54 47 32 58 32 58 C32 58 10 47 10 32 Z"
        fill={p}
        stroke={s}
        strokeWidth="3.5"
      />
      {club.homeKit.pattern === 'stripes' && (
        <g clipPath="url(#shieldClip)">
          <rect x="20" y="10" width="8" height="48" fill={s} opacity="0.85" />
          <rect x="36" y="10" width="8" height="48" fill={s} opacity="0.85" />
        </g>
      )}
      {club.homeKit.pattern === 'hoops' && (
        <rect x="12" y="26" width="40" height="10" fill={s} opacity="0.88" />
      )}
      {club.homeKit.pattern === 'sash' && (
        <polygon points="12,12 24,12 52,40 44,50" fill={s} opacity="0.85" />
      )}
      <rect x="14" y="22" width="36" height="18" rx="3" fill="#0f172a" fillOpacity="0.72" />
      <text
        x="32"
        y="34.5"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="12"
        fontWeight="800"
        fontFamily="Barlow Condensed, sans-serif"
      >
        {club.shortName}
      </text>
      <circle cx="32" cy="16" r="2.2" fill={textCol === '#ffffff' ? '#facc15' : p} />
    </svg>
  );
}
