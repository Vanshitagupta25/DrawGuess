import { LogOut } from 'lucide-react'
import { useGame } from '../context/GameContext'
import CountdownRing from './CountdownRing'

export default function GameHeader() {
  const { room, word, isDrawer, me, timer, leaveRoom } = useGame()
  if (!room) return null

  const phase = room.phase
  const knowsWord = !!word && (isDrawer || me?.hasGuessed)
  const letters = [...(knowsWord ? word! : room.hint)]

  let label = ''
  if (phase === 'choosing') label = 'CHOOSING A WORD'
  else if (phase === 'drawing') label = isDrawer ? 'DRAW THIS' : me?.hasGuessed ? 'YOU GOT IT' : 'GUESS THIS'
  else if (phase === 'turnEnd') label = 'THE WORD WAS'

  return (
    <div className="card flex items-center gap-3 px-3 py-2">
      <CountdownRing timer={timer} size={60} urgent={phase === 'drawing'} />

      <div className="text-xs font-extrabold leading-tight text-slate-500">
        Round
        <div className="text-base text-violet-700">
          {room.round}/{room.totalRounds}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col items-center">
        <span className="text-[11px] font-extrabold tracking-widest text-slate-500">{label}</span>
        <div className="flex flex-wrap justify-center gap-x-1 font-display text-2xl font-bold tracking-widest text-violet-950">
          {letters.map((c, i) =>
            c === ' ' ? (
              <span key={i} className="w-3" />
            ) : (
              <span key={i} className="min-w-4 text-center">
                {c}
              </span>
            ),
          )}
          {phase === 'drawing' && !knowsWord && letters.length > 0 && (
            <sub className="self-end text-xs font-extrabold text-slate-500">{letters.filter((c) => c !== ' ').length}</sub>
          )}
        </div>
      </div>

      <button className="btn btn-ghost !p-2" onClick={leaveRoom} title="Leave game" aria-label="Leave game">
        <LogOut size={20} />
      </button>
    </div>
  )
}
