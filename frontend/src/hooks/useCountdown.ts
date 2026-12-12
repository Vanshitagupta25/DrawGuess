import { useEffect, useReducer } from 'react'
import type { TimerSync } from '../types'

export interface Countdown {
  remainingMs: number
  seconds: number
  fraction: number
}

export function useCountdown(timer: TimerSync | null): Countdown {
  const [, rerender] = useReducer((n: number) => n + 1, 0)
  const active = timer !== null

  useEffect(() => {
    if (!active) return
    let raf = requestAnimationFrame(function loop() {
      rerender()
      raf = requestAnimationFrame(loop)
    })
    return () => cancelAnimationFrame(raf)
  }, [active])

  if (!timer) return { remainingMs: 0, seconds: 0, fraction: 0 }
  const remainingMs = Math.max(0, timer.deadline - performance.now())
  return {
    remainingMs,
    seconds: Math.ceil(remainingMs / 1000),
    fraction: timer.durationMs > 0 ? Math.min(1, remainingMs / timer.durationMs) : 0,
  }
}
