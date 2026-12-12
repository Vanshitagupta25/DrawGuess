import { Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import GameOverView from '../components/GameOverView'
import GameView from '../components/GameView'
import JoinForm from '../components/JoinForm'
import LobbyView from '../components/LobbyView'
import { useGame } from '../context/GameContext'
import { fetchRoomInfo } from '../lib/api'

function InviteGate({ code }: { code: string }) {
  const [status, setStatus] = useState<'checking' | 'ok' | 'missing' | 'full' | 'error'>('checking')
  useEffect(() => {
    fetchRoomInfo(code)
      .then((info) => setStatus(info.full ? 'full' : 'ok'))
      .catch((e) => setStatus(e?.response?.status === 404 ? 'missing' : 'error'))
  }, [code])

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center gap-4 p-4">
      <h1 className="text-center font-hand text-5xl text-white drop-shadow-[3px_4px_0_#2e1065]">Join room {code}</h1>
      <section className="card p-5">
        {status === 'checking' && <Loader2 className="mx-auto animate-spin text-violet-600" />}
        {status === 'ok' && <JoinForm initialCode={code} lockCode />}
        {status !== 'checking' && status !== 'ok' && (
          <div className="text-center font-bold">
            <p className="mb-3 text-red-600">
              {status === 'missing' && 'This room does not exist (anymore).'}
              {status === 'full' && 'This room is full.'}
              {status === 'error' && 'Cannot reach the server. Is the backend running?'}
            </p>
            <Link to="/" className="btn btn-secondary">
              Back to home
            </Link>
          </div>
        )}
      </section>
    </main>
  )
}

export default function RoomPage() {
  const { code = '' } = useParams()
  const { room, restoring, connected } = useGame()

  if (room && room.code !== code.toUpperCase()) return <Navigate to={`/room/${room.code}`} replace />

  if (!room) {
    if (restoring) {
      return (
        <main className="flex min-h-svh items-center justify-center gap-3 text-xl font-extrabold text-white">
          <Loader2 className="animate-spin" /> {connected ? 'Rejoining your game…' : 'Connecting…'}
        </main>
      )
    }
    return <InviteGate code={code.toUpperCase()} />
  }

  if (room.phase === 'lobby') return <LobbyView />
  if (room.phase === 'gameOver') return <GameOverView />
  return <GameView />
}
