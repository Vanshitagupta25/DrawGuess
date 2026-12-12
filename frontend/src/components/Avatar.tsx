import { AVATAR_COUNT, AVATAR_DEFS, type Ears, type Eyes, type Mouth } from '../lib/avatars'

const INK = '#2e1065'
const BODIES = [
  'M50 8C74 8 92 26 92 52C92 76 74 93 50 93C26 93 8 76 8 52C8 26 26 8 50 8Z',
  'M50 12C78 10 94 30 91 55C88 80 70 92 48 92C24 92 8 76 10 52C12 28 28 14 50 12Z',
  'M52 9C76 12 92 30 90 54C88 78 72 92 48 91C24 90 9 74 10 50C11 26 28 7 52 9Z',
]

const line = { stroke: INK, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const

function EarsLayer({ type, color }: { type: Ears; color: string }) {
  const fill = { fill: color, stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' } as const
  switch (type) {
    case 'cat':
      return (
        <>
          <path d="M14 38L12 8L42 22Z" {...fill} />
          <path d="M86 38L88 8L58 22Z" {...fill} />
          <path d="M19 30L19 16L32 23Z" fill="#ff9aa2" />
          <path d="M81 30L81 16L68 23Z" fill="#ff9aa2" />
        </>
      )
    case 'bear':
      return (
        <>
          <circle cx="22" cy="22" r="12" {...fill} />
          <circle cx="78" cy="22" r="12" {...fill} />
          <circle cx="22" cy="22" r="5" fill="#ff9aa2" />
          <circle cx="78" cy="22" r="5" fill="#ff9aa2" />
        </>
      )
    case 'bunny':
      return (
        <>
          <ellipse cx="33" cy="6" rx="9" ry="17" transform="rotate(-8 33 6)" {...fill} />
          <ellipse cx="67" cy="6" rx="9" ry="17" transform="rotate(8 67 6)" {...fill} />
          <ellipse cx="33" cy="8" rx="3.5" ry="10" transform="rotate(-8 33 8)" fill="#ff9aa2" />
          <ellipse cx="67" cy="8" rx="3.5" ry="10" transform="rotate(8 67 8)" fill="#ff9aa2" />
        </>
      )
    case 'horn':
      return (
        <>
          <path d="M26 24L20 0L44 14Z" fill="#fff4c2" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M74 24L80 0L56 14Z" fill="#fff4c2" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        </>
      )
    case 'sprout':
      return (
        <>
          <path d="M50 12Q50 0 52 -6" {...line} />
          <path d="M52 -4Q66 -14 74 -2Q62 6 52 -4Z" fill="#69db7c" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M50 -2Q38 -12 28 -2Q40 6 50 -2Z" fill="#8ce99a" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        </>
      )
    case 'antenna':
      return (
        <>
          <path d="M50 12Q46 0 40 -6" {...line} />
          <circle cx="39" cy="-8" r="6" fill="#ffd23f" stroke={INK} strokeWidth="3" />
        </>
      )
    default:
      return null
  }
}

function EyesLayer({ type }: { type: Eyes }) {
  switch (type) {
    case 'wide':
      return (
        <>
          <circle cx="35" cy="45" r="10" fill="#fff" stroke={INK} strokeWidth="3" />
          <circle cx="65" cy="45" r="10" fill="#fff" stroke={INK} strokeWidth="3" />
          <circle cx="37" cy="46" r="4.5" fill={INK} />
          <circle cx="63" cy="46" r="4.5" fill={INK} />
        </>
      )
    case 'wink':
      return (
        <>
          <circle cx="35" cy="46" r="4.5" fill={INK} />
          <path d="M56 47Q65 38 74 47" {...line} />
        </>
      )
    case 'happy':
      return (
        <>
          <path d="M26 48Q35 37 44 48" {...line} />
          <path d="M56 48Q65 37 74 48" {...line} />
        </>
      )
    case 'sleepy':
      return (
        <>
          <path d="M26 44Q35 52 44 44" {...line} />
          <path d="M56 44Q65 52 74 44" {...line} />
        </>
      )
    case 'sparkle':
      return (
        <>
          <circle cx="35" cy="46" r="7" fill={INK} />
          <circle cx="65" cy="46" r="7" fill={INK} />
          <circle cx="37.5" cy="43.5" r="2.4" fill="#fff" />
          <circle cx="67.5" cy="43.5" r="2.4" fill="#fff" />
        </>
      )
    default:
      return (
        <>
          <circle cx="36" cy="46" r="4.5" fill={INK} />
          <circle cx="64" cy="46" r="4.5" fill={INK} />
        </>
      )
  }
}

function MouthLayer({ type }: { type: Mouth }) {
  switch (type) {
    case 'grin':
      return (
        <>
          <path d="M33 61Q50 86 67 61Z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M42 72Q50 66 58 72Q50 80 42 72Z" fill="#ff6b6b" />
        </>
      )
    case 'tongue':
      return (
        <>
          <path d="M37 63Q50 75 63 63" {...line} />
          <path d="M45 69Q50 84 57 69Z" fill="#ff6b6b" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        </>
      )
    case 'o':
      return <ellipse cx="50" cy="69" rx="6" ry="8" fill={INK} />
    case 'smirk':
      return <path d="M37 69Q52 73 65 62" {...line} />
    case 'wavy':
      return <path d="M34 67q5.5-6 11 0t11 0t11 0" {...line} />
    default:
      return <path d="M35 62Q50 78 65 62" {...line} />
  }
}

export default function Avatar({ index, size = 40, dim = false }: { index: number; size?: number; dim?: boolean }) {
  const i = ((index % AVATAR_COUNT) + AVATAR_COUNT) % AVATAR_COUNT
  const def = AVATAR_DEFS[i]
  return (
    <svg
      viewBox="-4 -16 108 116"
      width={size}
      height={size}
      className="shrink-0"
      style={dim ? { opacity: 0.4, filter: 'grayscale(1)' } : undefined}
      role="img"
      aria-hidden="true"
    >
      <EarsLayer type={def.ears} color={def.color} />
      <path d={BODIES[i % BODIES.length]} fill={def.color} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      {def.cheeks && (
        <>
          <ellipse cx="22" cy="60" rx="7" ry="5" fill="#ff6b6b" opacity="0.5" />
          <ellipse cx="78" cy="60" rx="7" ry="5" fill="#ff6b6b" opacity="0.5" />
        </>
      )}
      <EyesLayer type={def.eyes} />
      <MouthLayer type={def.mouth} />
    </svg>
  )
}
