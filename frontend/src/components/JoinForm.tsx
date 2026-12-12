import { Loader2, Play, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { useGame } from '../context/GameContext'
import { AVATAR_COUNT } from '../lib/avatars'
import { loadProfile, saveProfile } from '../lib/storage'
import AvatarPicker from './AvatarPicker'

export default function JoinForm({ initialCode = '', lockCode = false }: { initialCode?: string; lockCode?: boolean }) {
  const { createRoom, joinRoom, connected } = useGame()
  const navigate = useNavigate()
  const profile = loadProfile()
  const [name, setName] = useState(profile?.name ?? '')
  const [avatar, setAvatar] = useState(profile?.avatar ?? Math.floor(Math.random() * AVATAR_COUNT))
  const [code, setCode] = useState(initialCode)
  const [busy, setBusy] = useState(false)

  const run = async (action: () => Promise<string>) => {
    const trimmed = name.trim()
    if (!trimmed) return toast.error('Pick a nickname first!')
    setBusy(true)
    try {
      saveProfile({ name: trimmed, avatar })
      navigate(`/room/${await action()}`)
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const onJoin = (e: FormEvent) => {
    e.preventDefault()
    if (code.trim().length < 5) return toast.error('Room codes have 5 characters')
    run(() => joinRoom(code.trim().toUpperCase(), name.trim(), avatar))
  }

  return (
    <form onSubmit={onJoin} className="flex flex-col gap-4">
      <AvatarPicker value={avatar} onChange={setAvatar} />
      <input
        className="input text-center text-lg"
        placeholder="Your nickname"
        maxLength={16}
        value={name}
        onChange={(e) => setName(e.target.value)}
        aria-label="Nickname"
      />
      <input
        className="input text-center font-display text-xl uppercase tracking-[0.35em]"
        placeholder="ROOM CODE"
        maxLength={5}
        value={code}
        readOnly={lockCode}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        aria-label="Room code"
      />
      <button className="btn btn-primary !py-3.5 text-2xl" type="submit" disabled={busy || !connected}>
        {busy ? <Loader2 className="animate-spin" size={24} /> : <Play size={24} strokeWidth={3} fill="currentColor" />}
        Join game!
      </button>
      {!lockCode && (
        <>
          <div className="flex items-center gap-3 font-hand text-lg text-violet-400">
            <span className="h-0.5 flex-1 rounded bg-violet-200" />
            or
            <span className="h-0.5 flex-1 rounded bg-violet-200" />
          </div>
          <button
            type="button"
            className="btn btn-secondary !py-3 text-lg"
            disabled={busy || !connected}
            onClick={() => run(() => createRoom(name.trim(), avatar))}
          >
            <Plus size={20} strokeWidth={3} /> Create a room
          </button>
        </>
      )}
      {!connected && <p className="text-center text-sm font-bold text-coral-dark">Waking up the server…</p>}
    </form>
  )
}
