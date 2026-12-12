import { Send } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useGame } from '../context/GameContext'
import type { ChatMessage } from '../types'

function Line({ m }: { m: ChatMessage }) {
  switch (m.kind) {
    case 'chat':
      return (
        <p className="px-2 py-0.5 text-sm">
          <b className="text-violet-700">{m.name}: </b>
          <span className="break-words">{m.text}</span>
        </p>
      )
    case 'guessed':
      return (
        <p className="rounded bg-green-100 px-2 py-0.5 text-sm">
          <b className="text-green-700">{m.name}: </b>
          <span className="break-words">{m.text}</span>
        </p>
      )
    case 'correct':
      return <p className="px-2 py-0.5 text-sm font-extrabold text-green-600">{m.text}</p>
    case 'close':
      return <p className="px-2 py-0.5 text-sm font-extrabold text-amber-600">{m.text}</p>
    case 'reveal':
      return <p className="px-2 py-0.5 text-sm font-extrabold text-violet-600">{m.text}</p>
    case 'round':
    case 'start':
      return <p className="px-2 py-0.5 text-sm font-extrabold text-rose-500">{m.text}</p>
    default:
      return <p className="px-2 py-0.5 text-xs font-bold italic text-slate-500">{m.text}</p>
  }
}

export default function ChatBox() {
  const { messages, sendChat, room, isDrawer, me } = useGame()
  const [text, setText] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    sendChat(text)
    setText('')
  }

  const drawing = room?.phase === 'drawing'
  const placeholder = !drawing
    ? 'Say something…'
    : isDrawer
      ? 'Only players who guessed can see this'
      : me?.hasGuessed
        ? 'Chat with other guessers…'
        : 'Type your guess here…'

  return (
    <div className="card flex h-full min-h-72 flex-col overflow-hidden">
      <div ref={listRef} className="flex-1 space-y-0.5 overflow-y-auto py-2">
        {messages.map((m) => (
          <Line key={m.id} m={m} />
        ))}
      </div>
      <form onSubmit={submit} className="flex gap-2 border-t-2 border-violet-100 p-2">
        <input
          className="input !py-2"
          value={text}
          maxLength={100}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
        />
        <button className="btn btn-secondary !px-3" aria-label="Send" type="submit">
          <Send size={18} />
        </button>
      </form>
    </div>
  )
}
