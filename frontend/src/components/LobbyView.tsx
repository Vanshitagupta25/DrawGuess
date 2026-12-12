import { Check, Copy, Crown, Link as LinkIcon, LogOut, Play } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { useGame } from '../context/GameContext'
import type { Settings } from '../types'
import Avatar from './Avatar'
import ChatBox from './ChatBox'

const range = (from: number, to: number, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step)

const OPTIONS: { key: keyof Settings; label: string; values: number[]; suffix?: string; zeroLabel?: string }[] = [
  { key: 'maxPlayers', label: 'Max players', values: range(2, 20) },
  { key: 'rounds', label: 'Rounds', values: range(2, 10) },
  { key: 'drawTime', label: 'Draw time', values: [15, 20, 30, 45, 60, 80, 100, 120, 150, 180, 210, 240], suffix: 's' },
  { key: 'wordChoices', label: 'Word choices', values: range(1, 5) },
  { key: 'hints', label: 'Hints', values: range(0, 5), zeroLabel: 'Off' },
]

export default function LobbyView() {
  const { room, isHost, startGame, leaveRoom, updateSettings } = useGame()
  const [copied, setCopied] = useState<'code' | 'link' | null>(null)
  if (!room) return null

  const copy = async (what: 'code' | 'link') => {
    const text = what === 'code' ? room.code : `${window.location.origin}/room/${room.code}`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(what)
      setTimeout(() => setCopied(null), 1500)
    } catch {
      toast.error('Could not copy. Select and copy it manually.')
    }
  }

  const connected = room.players.filter((p) => p.connected).length
  const change = (key: keyof Settings, value: number) => updateSettings({ [key]: value }).catch((e: Error) => toast.error(e.message))

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-3 p-3 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col gap-3">
        <div className="card flex flex-wrap items-center gap-3 p-4">
          <div className="flex-1">
            <p className="text-xs font-extrabold tracking-widest text-slate-500">ROOM CODE</p>
            <p className="font-display text-4xl font-bold tracking-[0.3em] text-violet-700">{room.code}</p>
          </div>
          <button className="btn btn-ghost" onClick={() => copy('code')}>
            {copied === 'code' ? <Check size={18} /> : <Copy size={18} />} Copy code
          </button>
          <button className="btn btn-ghost" onClick={() => copy('link')}>
            {copied === 'link' ? <Check size={18} /> : <LinkIcon size={18} />} Invite link
          </button>
        </div>

        <div className="card p-4">
          <h2 className="mb-3 font-display text-xl font-bold">
            Players ({room.players.length}/{room.settings.maxPlayers})
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {room.players.map((p) => (
              <div key={p.id} className="pop flex flex-col items-center gap-1 rounded-2xl bg-violet-50 p-3">
                <Avatar index={p.avatar} size={56} dim={!p.connected} />
                <span className="flex max-w-full items-center gap-1 text-sm font-extrabold">
                  <span className="truncate">{p.name}</span>
                  {p.id === room.hostId && <Crown size={14} className="shrink-0 text-amber-500" />}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-4">
          <h2 className="mb-3 font-display text-xl font-bold">Game settings</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {OPTIONS.map((o) => (
              <label key={o.key} className="flex items-center justify-between gap-3 rounded-xl bg-violet-50 px-3 py-2 font-bold">
                {o.label}
                <select
                  className="rounded-lg border-2 border-violet-200 bg-white px-2 py-1 font-extrabold disabled:opacity-70"
                  disabled={!isHost}
                  value={room.settings[o.key]}
                  onChange={(e) => change(o.key, Number(e.target.value))}
                >
                  {[...new Set([...o.values, room.settings[o.key]])]
                    .sort((a, b) => a - b)
                    .filter((v) => o.key !== 'maxPlayers' || v >= Math.max(2, room.players.length) || v === room.settings.maxPlayers)
                    .map((v) => (
                      <option key={v} value={v}>
                        {v === 0 && o.zeroLabel ? o.zeroLabel : `${v}${o.suffix ?? ''}`}
                      </option>
                    ))}
                </select>
              </label>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {isHost ? (
              <button
                className="btn btn-primary !px-8 !py-3 text-lg"
                disabled={connected < 2}
                onClick={() => startGame().catch((e: Error) => toast.error(e.message))}
              >
                <Play size={20} /> Start game
              </button>
            ) : (
              <p className="rounded-xl bg-amber-50 px-4 py-2 font-bold text-amber-700">Waiting for the host to start…</p>
            )}
            {isHost && connected < 2 && <p className="self-center text-sm font-bold text-slate-500">Invite at least one friend to begin</p>}
            <button className="btn btn-ghost ml-auto" onClick={leaveRoom}>
              <LogOut size={18} /> Leave
            </button>
          </div>
        </div>
      </div>

      <div className="lg:h-[36rem]">
        <ChatBox />
      </div>
    </div>
  )
}
