export function BoilerPhoto({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 120"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label="The boiler's display showing F22"
    >
      <rect width="160" height="120" fill="#b9b3a8" />
      <g transform="rotate(-3 80 60)">
        <rect x="14" y="-20" width="132" height="150" rx="6" fill="#f3f2ee" />
        <rect x="14" y="-20" width="132" height="150" rx="6" fill="#000" opacity="0.04" />
        <rect x="24" y="34" width="112" height="62" rx="5" fill="#dcdad4" />
        <rect x="34" y="44" width="54" height="30" rx="3" fill="#16231c" />
        <text
          x="61"
          y="66"
          textAnchor="middle"
          fontFamily="ui-monospace, Menlo, monospace"
          fontWeight="700"
          fontSize="19"
          fill="#ff7043"
        >
          F22
        </text>
        <circle cx="42" cy="50" r="1.6" fill="#ff7043" />
        <circle cx="112" cy="59" r="16" fill="#fbfaf7" stroke="#8a877f" strokeWidth="2" />
        <path d="M100 66 A14 14 0 0 1 103 49" fill="none" stroke="#d6402b" strokeWidth="3" />
        <path d="M103 49 A14 14 0 0 1 124 66" fill="none" stroke="#5f9a57" strokeWidth="3" />
        <line x1="112" y1="59" x2="101" y2="64" stroke="#1f1f1f" strokeWidth="2" strokeLinecap="round" />
        <circle cx="112" cy="59" r="2.2" fill="#1f1f1f" />
        <circle cx="42" cy="85" r="5" fill="#f3f2ee" stroke="#a8a59d" />
        <circle cx="60" cy="85" r="5" fill="#f3f2ee" stroke="#a8a59d" />
        <rect x="74" y="81" width="18" height="8" rx="4" fill="#a8a59d" />
        <text x="24" y="22" fontFamily="ui-sans-serif, system-ui" fontWeight="700" fontSize="9" fill="#8a877f" letterSpacing="2">
          HALDEN
        </text>
      </g>
      <rect width="160" height="120" fill="#000" opacity="0.06" />
    </svg>
  );
}
