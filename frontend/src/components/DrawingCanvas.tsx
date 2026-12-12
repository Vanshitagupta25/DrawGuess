import { useEffect, useRef } from 'react'
import { useGame } from '../context/GameContext'
import { CANVAS_H, CANVAS_W } from '../lib/canvasEngine'
import { socket } from '../lib/socket'
import type { Point } from '../types'
import type { Tool } from './Toolbar'

interface Props {
  canDraw: boolean
  tool: Tool
  color: string
  size: number
}

const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export default function DrawingCanvas({ canDraw, tool, color, size }: Props) {
  const { engine } = useGame()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stroke = useRef<{ id: string; pending: Point[]; last: Point; timer: number } | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    engine.attach(canvas)
    return () => engine.detach()
  }, [engine])

  const toCanvas = (e: { clientX: number; clientY: number }): Point => {
    const rect = canvasRef.current!.getBoundingClientRect()
    return [((e.clientX - rect.left) * CANVAS_W) / rect.width, ((e.clientY - rect.top) * CANVAS_H) / rect.height]
  }

  const flush = () => {
    const s = stroke.current
    if (!s || !s.pending.length) return
    socket.emit('draw:points', { id: s.id, points: s.pending })
    s.pending = []
  }

  const endStroke = () => {
    const s = stroke.current
    if (!s) return
    flush()
    clearInterval(s.timer)
    stroke.current = null
  }

  // never leave a timer running if the turn ends mid-stroke
  useEffect(() => {
    if (!canDraw) endStroke()
  }, [canDraw])
  useEffect(() => endStroke, [])

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDraw || e.button > 0) return
    e.preventDefault()
    const [x, y] = toCanvas(e)

    if (tool === 'fill') {
      const op = { type: 'fill' as const, x: Math.round(x), y: Math.round(y), color }
      engine.fill(op)
      socket.emit('draw:fill', op)
      return
    }

    e.currentTarget.setPointerCapture(e.pointerId)
    const id = newId()
    const strokeColor = tool === 'eraser' ? '#ffffff' : color
    const op = { type: 'stroke' as const, id, color: strokeColor, size: tool === 'eraser' ? size * 1.5 : size, points: [[x, y]] as Point[] }
    engine.startStroke(op)
    socket.emit('draw:start', { id, color: op.color, size: op.size, x, y })
    stroke.current = { id, pending: [], last: [x, y], timer: window.setInterval(flush, 45) }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stroke.current
    if (!s || !canDraw) return
    const events = e.nativeEvent.getCoalescedEvents?.() ?? []
    for (const ev of events.length ? events : [e.nativeEvent]) {
      const p = toCanvas(ev)
      if (Math.hypot(p[0] - s.last[0], p[1] - s.last[1]) < 1.5) continue
      s.last = p
      s.pending.push(p)
      engine.addPoints(s.id, [p])
    }
  }

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_W}
      height={CANVAS_H}
      className={`draw-surface block aspect-[4/3] w-full rounded-xl bg-white ${canDraw ? (tool === 'fill' ? 'cursor-cell' : 'cursor-crosshair') : 'cursor-default'}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endStroke}
      onPointerCancel={endStroke}
    />
  )
}
