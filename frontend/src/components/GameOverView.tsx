import { LogOut, RotateCcw } from 'lucide-react'
import toast from 'react-hot-toast'
import { useGame } from '../context/GameContext'
import Avatar from './Avatar'
import Confetti from './Confetti'
import { Sparkle, Star, Underline } from './Doodles'
import Podium, { withRanks } from './Podium'

export default function GameOverView() {
  const { room, ranking, playerId, isHost, startGame, leaveRoom } = useGame()
  if (!room) return null

  const list = ranking ?? [...room.players].sort((a, b) => b.score - a.score).map(({ id, name, avatar, score }) => ({ id, name, avatar, score }))
  const ranked = withRanks(list)
  const winners = ranked.filter((p) => p.rank === 1)
  const iWon = winners.some((p) => p.id === playerId)
  const me = ranked.find((p) => p.id === playerId)
  const rest = ranked.slice(3)
  const headline = iWon
    ? 'You won the game!'
    : winners.length > 1
      ? `${winners.map((w) => w.name).join(' & ')} tie for the win!`
      : `${winners[0]?.name ?? 'Nobody'} wins!`

  return (
    <main className="relative mx-auto flex min-h-svh w-full max-w-2xl flex-col items-center gap-5 px-3 py-6">
      {iWon && <Confetti />}
      <Star className="float-slow absolute left-3 top-10 rotate-12" size={40} />
      <Sparkle className="float-slow absolute right-6 top-24" size={34} />
      <Star className="float-slow absolute right-4 top-4 -rotate-12" size={26} />

      <header className="pop text-center">
        <p className="font-hand text-2xl tracking-wide text-sun">Game over!</p>
        <h1 className="font-hand text-5xl leading-tight text-white drop-shadow-[3px_4px_0_#2e1065] sm:text-6xl">{headline}</h1>
        <Underline className="mx-auto" width={200} />
      </header>

      <div className="mt-4 w-full">
        <Podium ranking={list} />
        <div className="-mt-0.5 h-3 rounded-b-xl border-[3px] border-ink bg-violet-900" />
      </div>

      {rest.length > 0 && (
        <section className="card w-full space-y-1.5 p-3">
          {rest.map((p) => (
            <div
              key={p.id}
              className={`flex items-center gap-3 rounded-2xl px-3 py-1.5 ${p.id === playerId ? 'bg-sun/60' : 'bg-violet-50'}`}
            >
              <span className="w-8 text-center font-hand text-2xl text-violet-700">{p.rank}</span>
              <Avatar index={p.avatar} size={38} />
              <span className="flex-1 truncate font-extrabold">
                {p.name}
                {p.id === playerId && <span className="ml-1 text-xs text-violet-500">(you)</span>}
              </span>
              <span className="font-display text-lg font-bold text-violet-700">{p.score}</span>
            </div>
          ))}
        </section>
      )}

      {me && !iWon && me.rank > 3 && (
        <p className="font-bold text-white/90">
          You finished <b className="text-sun">#{me.rank}</b> with {me.score} points. Rematch?
        </p>
      )}

      <div className="mt-1 flex flex-wrap items-center justify-center gap-3">
        {isHost ? (
          <button className="btn btn-primary !px-7 !py-3 text-lg" onClick={() => startGame().catch((e: Error) => toast.error(e.message))}>
            <RotateCcw size={20} strokeWidth={3} /> Play again
          </button>
        ) : (
          <p className="rounded-2xl border-[3px] border-ink bg-paper px-4 py-2 font-bold">Waiting for the host to start a new game…</p>
        )}
        <button className="btn btn-ghost" onClick={leaveRoom}>
          <LogOut size={18} strokeWidth={3} /> Leave
        </button>
      </div>
    </main>
  )
}
