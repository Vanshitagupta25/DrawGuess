import { Eraser, PaintBucket, Paintbrush, Trash2, Undo2 } from 'lucide-react'
import { useGame } from '../context/GameContext'
import { socket } from '../lib/socket'

export type Tool = 'brush' | 'eraser' | 'fill'

export const COLORS = [
  '#000000', '#4b5563', '#9ca3af', '#ffffff', '#7f1d1d', '#ef4444', '#f97316', '#facc15', '#a3e635', '#16a34a',
  '#14b8a6', '#06b6d4', '#2563eb', '#4f46e5', '#9333ea', '#ec4899', '#92400e', '#d97706', '#fbcfe8', '#bfdbfe',
]
export const SIZES = [4, 8, 14, 22, 34]

interface Props {
  tool: Tool
  color: string
  size: number
  onTool: (t: Tool) => void
  onColor: (c: string) => void
  onSize: (s: number) => void
}

export default function Toolbar({ tool, color, size, onTool, onColor, onSize }: Props) {
  const { engine } = useGame()
  const toolBtn = (t: Tool, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={() => onTool(t)}
      className={`btn !p-2 ${tool === t ? 'btn-secondary' : 'btn-ghost'}`}
    >
      {icon}
    </button>
  )

  return (
    <div className="card flex flex-wrap items-center gap-3 p-2">
      <div className="grid grid-cols-10 gap-1">
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Color ${c}`}
            onClick={() => {
              onColor(c)
              if (tool === 'eraser') onTool('brush')
            }}
            className={`h-6 w-6 rounded-md border-2 ${color === c && tool !== 'eraser' ? 'scale-110 border-violet-600' : 'border-slate-300'}`}
            style={{ background: c }}
          />
        ))}
      </div>

      <div className="flex items-center gap-1">
        {SIZES.map((s) => (
          <button
            key={s}
            type="button"
            aria-label={`Brush size ${s}`}
            onClick={() => onSize(s)}
            className={`flex h-9 w-9 items-center justify-center rounded-lg ${size === s ? 'bg-violet-200' : 'bg-violet-50'}`}
          >
            <span className="rounded-full bg-slate-800" style={{ width: Math.min(s, 28), height: Math.min(s, 28) }} />
          </button>
        ))}
      </div>

      <div className="flex gap-1">
        {toolBtn('brush', 'Brush', <Paintbrush size={20} />)}
        {toolBtn('eraser', 'Eraser', <Eraser size={20} />)}
        {toolBtn('fill', 'Fill bucket', <PaintBucket size={20} />)}
      </div>

      <div className="ml-auto flex gap-1">
        <button
          type="button"
          title="Undo"
          aria-label="Undo"
          className="btn btn-ghost !p-2"
          onClick={() => {
            engine.undo()
            socket.emit('draw:undo', {})
          }}
        >
          <Undo2 size={20} />
        </button>
        <button
          type="button"
          title="Clear canvas"
          aria-label="Clear canvas"
          className="btn !bg-red-100 !p-2 !text-red-600"
          onClick={() => {
            engine.clear()
            socket.emit('draw:clear', {})
          }}
        >
          <Trash2 size={20} />
        </button>
      </div>
    </div>
  )
}
