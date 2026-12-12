import { useCountdown } from '../hooks/useCountdown'
import type { TimerSync } from '../types'

interface Props {
  timer: TimerSync | null
  size?: number
  urgent?: boolean
}

export default function CountdownRing({ timer, size = 56, urgent = true }: Props) {
  const { seconds, fraction } = useCountdown(timer)
  const stroke = Math.max(5, size / 9)
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const hue = Math.round(130 * Math.min(1, fraction * 1.6))
  const color = `hsl(${hue} 80% 45%)`
  const critical = urgent && timer !== null && seconds <= 10 && seconds > 0

  return (
    <div
      className={`relative shrink-0 ${critical ? 'animate-pulse' : ''}`}
      style={{ width: size, height: size }}
      role="timer"
      aria-label={`${seconds} seconds left`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="white" stroke="#ede9fe" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center font-display font-bold"
        style={{ fontSize: size * 0.38, color }}
      >
        {timer ? seconds : ''}
      </span>
    </div>
  )
}
