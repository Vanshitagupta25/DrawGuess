import { ChevronLeft, ChevronRight } from 'lucide-react'
import { AVATAR_COUNT } from '../lib/avatars'
import Avatar from './Avatar'

export default function AvatarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const step = (d: number) => onChange((value + d + AVATAR_COUNT) % AVATAR_COUNT)
  return (
    <div className="flex items-center justify-center gap-3">
      <button type="button" className="btn btn-ghost !p-2" onClick={() => step(-1)} aria-label="Previous character">
        <ChevronLeft size={22} strokeWidth={3} />
      </button>
      <div key={value} className="pop rounded-full border-[3px] border-ink bg-white p-2 shadow-[0_4px_0_#2e1065]">
        <Avatar index={value} size={84} />
      </div>
      <button type="button" className="btn btn-ghost !p-2" onClick={() => step(1)} aria-label="Next character">
        <ChevronRight size={22} strokeWidth={3} />
      </button>
    </div>
  )
}
