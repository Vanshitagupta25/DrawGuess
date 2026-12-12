import { Navigate } from 'react-router-dom'
import Avatar from '../components/Avatar'
import { Sparkle, Squiggle, Star } from '../components/Doodles'
import JoinForm from '../components/JoinForm'
import Logo from '../components/Logo'
import { useGame } from '../context/GameContext'

const CREW = [1, 3, 5, 8, 2]

export default function Home() {
  const { room } = useGame()

  if (room) return <Navigate to={`/room/${room.code}`} replace />

  return (
    <main className="relative mx-auto flex min-h-svh w-full max-w-md flex-col items-center justify-center gap-5 overflow-hidden px-4 py-8">
      <Star className="float-slow absolute left-0 top-8 rotate-12" size={44} />
      <Sparkle className="float-slow absolute right-2 top-28" size={36} />
      <Squiggle className="float-slow absolute -left-4 top-72 rotate-90" size={80} />
      <Star className="float-slow absolute bottom-10 right-1 -rotate-12" size={34} />
      <Squiggle className="float-slow absolute bottom-24 left-0 -rotate-12" size={70} color="#ffd23f" />

      <header className="text-center">
        <Logo />
        <p className="mt-3 font-hand text-3xl text-white drop-shadow-[2px_3px_0_#2e1065]">Draw it. Guess it. Win it!</p>
      </header>

      <div className="flex items-end justify-center -space-x-2" aria-hidden="true">
        {CREW.map((a, i) => (
          <div key={a} className="bob" style={{ animationDelay: `${i * 0.25}s`, transform: `rotate(${(i - 2) * 6}deg)` }}>
            <Avatar index={a} size={i === 2 ? 68 : 54} />
          </div>
        ))}
      </div>

      <section className="card w-full rotate-[-0.6deg] p-5">
        <JoinForm />
      </section>
    </main>
  )
}
