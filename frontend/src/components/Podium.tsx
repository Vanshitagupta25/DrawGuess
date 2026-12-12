import { useGame } from '../context/GameContext'
import type { RankingEntry } from '../types'
import Avatar from './Avatar'
import { Crown } from './Doodles'

const STYLE = [
  { height: 150, block: 'bg-sun', avatar: 92, delay: 1.1 },
  { height: 112, block: 'bg-violet-200', avatar: 72, delay: 0.65 },
  { height: 84, block: 'bg-coral', avatar: 66, delay: 0.25 },
]

export const withRanks = (list: RankingEntry[]) =>
  list.map((p, i) => ({ ...p, rank: list.findIndex((q) => q.score === p.score) + 1, index: i }))

export default function Podium({ ranking }: { ranking: RankingEntry[] }) {
  const { playerId } = useGame()
  const top = withRanks(ranking).slice(0, 3)
  const order = top.length >= 3 ? [1, 0, 2] : top.length === 2 ? [1, 0] : [0]

  return (
    <div className="flex items-end justify-center gap-2 sm:gap-4" role="list" aria-label="Podium">
      {order.map((i) => {
        const p = top[i]
        const st = STYLE[i]
        const winner = i === 0
        return (
          <div key={p.id} role="listitem" className="flex w-24 flex-col items-center sm:w-32">
            <div className="pop flex flex-col items-center" style={{ animationDelay: `${st.delay + 0.5}s`, animationFillMode: 'backwards' }}>
              {winner && <Crown className="float-slow -mb-2 -rotate-6" size={52} />}
              <div className="rounded-full border-[3px] border-ink bg-white p-1 shadow-[0_4px_0_#2e1065]">
                <Avatar index={p.avatar} size={st.avatar} />
              </div>
              <p className="mt-1.5 max-w-full truncate text-center text-sm font-extrabold text-white drop-shadow sm:text-base">
                {p.name}
                {p.id === playerId && <span className="ml-1 rounded-full bg-white/90 px-1.5 text-[10px] text-ink">you</span>}
              </p>
              <p className="font-display text-lg font-bold text-sun drop-shadow">{p.score}</p>
            </div>
            <div
              className={`podium-rise mt-1 flex w-full items-start justify-center rounded-t-2xl border-[3px] border-b-0 border-ink pt-2 ${st.block}`}
              style={{ height: st.height, animationDelay: `${st.delay - 0.4}s` }}
            >
              <span className="font-hand text-5xl leading-none text-ink">{p.rank}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
