interface P {
  className?: string
  size?: number
}

const ink = '#2e1065'

export function Star({ className, size = 36 }: P) {
  return (
    <svg viewBox="0 0 50 50" width={size} height={size} className={className} aria-hidden="true">
      <path
        d="M25 4l6 14 15 1.5-11.5 10 3.7 15L25 36.5 11.8 44.5l3.7-15L4 19.500l15-1.500z"
        fill="#ffd23f"
        stroke={ink}
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Sparkle({ className, size = 28 }: P) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className={className} aria-hidden="true">
      <path d="M20 3Q22 18 37 20Q22 22 20 37Q18 22 3 20Q18 18 20 3Z" fill="#fff" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  )
}

export function Squiggle({ className, size = 90, color = '#ff6b6b' }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 90 24" width={size} height={(size * 24) / 90} className={className} aria-hidden="true">
      <path d="M3 12q9-14 18 0t18 0t18 0t18 0t12-3" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}

export function Pencil({ className, size = 70 }: P) {
  return (
    <svg viewBox="0 0 80 28" width={size} height={(size * 28) / 80} className={className} aria-hidden="true">
      <path d="M6 14L18 5H68Q74 5 74 14Q74 23 68 23H18Z" fill="#ffd23f" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <path d="M18 5L6 14L18 23Z" fill="#ffe8c2" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <path d="M6 14L10 11.500V16.500Z" fill={ink} />
      <path d="M58 5V23" stroke={ink} strokeWidth="3" />
      <path d="M62 5H70Q74 6 74 14Q74 22 70 23H62Z" fill="#ff6b6b" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
    </svg>
  )
}

export function Crown({ className, size = 46 }: P) {
  return (
    <svg viewBox="0 0 60 44" width={size} height={(size * 44) / 60} className={className} aria-hidden="true">
      <path
        d="M6 36L3 10L19 22L30 4L41 22L57 10L54 36Z"
        fill="#ffd23f"
        stroke={ink}
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="30" cy="27" r="3.5" fill="#ff6b6b" stroke={ink} strokeWidth="2" />
      <circle cx="16" cy="29" r="2.500" fill="#b197fc" stroke={ink} strokeWidth="2" />
      <circle cx="44" cy="29" r="2.500" fill="#b197fc" stroke={ink} strokeWidth="2" />
    </svg>
  )
}

export function Underline({ className, width = 220 }: { className?: string; width?: number }) {
  return (
    <svg viewBox="0 0 220 18" width={width} height={(width * 18) / 220} className={className} aria-hidden="true">
      <path d="M4 11Q30 2 58 9T114 8T170 10T216 6" fill="none" stroke="#ff6b6b" strokeWidth="7" strokeLinecap="round" />
    </svg>
  )
}
