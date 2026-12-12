import { Check, Crown, Pencil, WifiOff } from 'lucide-react'
import { useGame } from '../context/GameContext'
import Avatar from './Avatar'

export default function PlayerList() {
  const { room, playerId } = useGame()
  if (!room) return null
  const sorted = [...room.players].sort((a, b) => b.score - a.score)
  const showGain = room.phase === 'drawing' || room.phase === 'turnEnd'

  return (
    <div className="card flex flex-col gap-1 p-2">
      {sorted.map((p, i) => {
        const isDrawer = p.id === room.drawerId && (room.phase === 'drawing' || room.phase === 'choosing')
        return (
          <div
            key={p.id}
            className={`flex items-center gap-2 rounded-xl px-2 py-1.5 ${p.hasGuessed ? 'bg-green-100' : i % 2 ? 'bg-violet-50/60' : ''} ${p.id === playerId ? 'ring-2 ring-violet-400' : ''}`}
          >
            <span className="w-5 text-center text-sm font-extrabold text-violet-400">#{i + 1}</span>
            <Avatar index={p.avatar} size={36} dim={!p.connected} />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="flex items-center gap-1 truncate text-sm font-extrabold">
                <span className="truncate">{p.name}</span>
                {p.id === room.hostId && <Crown size={13} className="shrink-0 text-amber-500" />}
                {!p.connected && <WifiOff size={13} className="shrink-0 text-slate-400" />}
              </div>
              <div className="text-xs font-bold text-slate-500">
                {p.score} pts
                {showGain && p.turnScore > 0 && <span className="ml-1 text-green-600">+{p.turnScore}</span>}
              </div>
            </div>
            {isDrawer && <Pencil size={18} className="shrink-0 text-violet-600" />}
            {p.hasGuessed && <Check size={18} className="shrink-0 text-green-600" />}
          </div>
        )
      })}
    </div>
  )
}
