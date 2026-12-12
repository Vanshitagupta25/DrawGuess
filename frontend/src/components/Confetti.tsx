const COLORS = ['#ffd23f', '#ff6b6b', '#b197fc', '#ffffff', '#8ce99a']

/** deterministic confetti (no randomness during render) */
export default function Confetti({ count = 36 }: { count?: number }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="confetti"
          style={{
            left: `${(i * 37) % 100}%`,
            background: COLORS[i % COLORS.length],
            width: 8 + (i % 4) * 3,
            height: 12 + (i % 3) * 4,
            borderRadius: i % 3 === 0 ? '50%' : 2,
            animationDelay: `${((i * 13) % 20) / 10 + 0.8}s`,
            animationDuration: `${3 + (i % 5) * 0.6}s`,
          }}
        />
      ))}
    </div>
  )
}
