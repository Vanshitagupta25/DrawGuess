import { Pencil } from 'lucide-react'
import { useGame } from '../context/GameContext'
import { useCountdown } from '../hooks/useCountdown'
import Avatar from './Avatar'
import CountdownRing from './CountdownRing'

export default function CanvasOverlays() {
  const { room, isDrawer, choices, chooseWord, turnEnd, timer } = useGame()
  const { seconds: left } = useCountdown(timer)
  if (!room) return null
  const drawer = room.players.find((p) => p.id === room.drawerId)

  if (room.phase === 'choosing') {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-violet-950/80 p-4 text-center text-white">
        {isDrawer ? (
          <>
            <h3 className="font-display text-3xl font-bold">Choose a word</h3>
            <div className="flex flex-wrap justify-center gap-3">
              {(choices ?? []).map((w) => (
                <button
                  key={w}
                  className="btn btn-primary pop !px-6 !py-3 text-lg"
                  onClick={() => chooseWord(w).catch(() => undefined)}
                >
                  {w}
                </button>
              ))}
              {!choices && <span className="font-bold">Loading words…</span>}
            </div>
            <div className="flex items-center gap-3 text-sm font-bold opacity-90">
              <CountdownRing timer={timer} size={44} urgent={false} />
              <span>A word is picked for you in {left}s</span>
            </div>
          </>
        ) : (
          <>
            {drawer && <Avatar index={drawer.avatar} size={72} />}
            <h3 className="font-display text-2xl font-bold">{drawer?.name} is choosing a word…</h3>
          </>
        )}
      </div>
    )
  }

  if (room.phase === 'turnEnd' && turnEnd) {
    const reason =
      turnEnd.reason === 'allGuessed' ? 'Everyone guessed it!' : turnEnd.reason === 'drawerLeft' ? 'The drawer left.' : "Time's up!"
    return (
      <div className="pop absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-violet-950/85 p-4 text-white">
        <p className="text-sm font-extrabold tracking-widest opacity-80">{reason.toUpperCase()}</p>
        <h3 className="font-display text-3xl font-bold">
          The word was <span className="text-yellow-300">{turnEnd.word}</span>
        </h3>
        <div className="w-full max-w-sm space-y-1 overflow-y-auto">
          {turnEnd.scores.map((s) => (
            <div key={s.id} className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-1.5">
              <Avatar index={s.avatar} size={28} />
              <span className="flex-1 truncate font-bold">
                {s.name}
                {s.id === turnEnd.drawerId && <Pencil size={13} className="ml-1 inline" />}
              </span>
              <span className={`font-extrabold ${s.gained > 0 ? 'text-green-300' : 'opacity-50'}`}>+{s.gained}</span>
            </div>
          ))}
        </div>
        <p className="text-xs font-bold opacity-70">Next turn in {left}s</p>
      </div>
    )
  }
  return null
}
