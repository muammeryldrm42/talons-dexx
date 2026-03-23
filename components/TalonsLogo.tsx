export default function TalonsLogo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Background glow */}
      <defs>
        <linearGradient id="eagle-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00ff88" stopOpacity="1" />
          <stop offset="100%" stopColor="#00cc6a" stopOpacity="1" />
        </linearGradient>
        <linearGradient id="eagle-dark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00ff88" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#00ff88" stopOpacity="0.05" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      {/* Background circle */}
      <rect width="64" height="64" rx="16" fill="url(#eagle-dark)" />
      <rect width="64" height="64" rx="16" stroke="#00ff88" strokeWidth="1.5" strokeOpacity="0.3" fill="none" />

      {/* Eagle head - stylized angular hawk */}
      <g filter="url(#glow)" transform="translate(8, 6) scale(0.75)">
        {/* Main head shape */}
        <path
          d="M32 8 L20 18 L16 28 L18 32 L22 30 L24 34 L20 42 L18 50 L22 48 L28 40 L32 36 L36 40 L42 48 L46 50 L44 42 L40 34 L42 30 L46 32 L48 28 L44 18 L32 8Z"
          fill="url(#eagle-grad)"
          strokeLinejoin="round"
        />
        {/* Beak */}
        <path
          d="M32 28 L28 36 L32 42 L36 36 Z"
          fill="#0a0a0f"
          opacity="0.6"
        />
        {/* Left eye */}
        <circle cx="26" cy="24" r="2.5" fill="#0a0a0f" />
        <circle cx="26.5" cy="23.5" r="1" fill="#fff" />
        {/* Right eye */}
        <circle cx="38" cy="24" r="2.5" fill="#0a0a0f" />
        <circle cx="38.5" cy="23.5" r="1" fill="#fff" />
        {/* Crown feathers */}
        <path
          d="M32 8 L29 2 L32 6 L35 2 L32 8"
          fill="url(#eagle-grad)"
          opacity="0.8"
        />
        {/* Wing accents */}
        <path
          d="M16 28 L10 24 L14 22 L20 18"
          fill="none"
          stroke="#00ff88"
          strokeWidth="1.5"
          opacity="0.5"
        />
        <path
          d="M48 28 L54 24 L50 22 L44 18"
          fill="none"
          stroke="#00ff88"
          strokeWidth="1.5"
          opacity="0.5"
        />
        {/* Talons at bottom */}
        <path
          d="M20 50 L16 56 M20 50 L20 57 M20 50 L24 55"
          stroke="url(#eagle-grad)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M44 50 L40 55 M44 50 L44 57 M44 50 L48 56"
          stroke="url(#eagle-grad)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
