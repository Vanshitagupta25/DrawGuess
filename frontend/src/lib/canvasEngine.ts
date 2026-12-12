import type { DrawOp, FillOp, Point, StrokeOp } from '../types'
import { floodFill } from './floodFill'

export const CANVAS_W = 800
export const CANVAS_H = 600

export class CanvasEngine {
  ops: DrawOp[] = []
  private ctx: CanvasRenderingContext2D | null = null

  attach(canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d', { willReadFrequently: true })
    this.redraw()
  }

  detach() {
    this.ctx = null
  }

  setHistory(ops: DrawOp[]) {
    this.ops = ops.map((op) => (op.type === 'stroke' ? { ...op, points: [...op.points] } : { ...op }))
    this.redraw()
  }

  startStroke(op: StrokeOp) {
    const stroke = { ...op, points: [...op.points] }
    this.ops.push(stroke)
    this.renderStroke(stroke, 0)
  }

  addPoints(id: string, pts: Point[]) {
    for (let i = this.ops.length - 1; i >= 0; i--) {
      const op = this.ops[i]
      if (op.type === 'stroke' && op.id === id) {
        const from = op.points.length
        op.points.push(...pts)
        this.renderStroke(op, from)
        return
      }
    }
  }

  fill(op: FillOp) {
    this.ops.push({ ...op })
    if (this.ctx) floodFill(this.ctx, op.x, op.y, op.color)
  }

  clear() {
    this.ops = []
    this.redraw()
  }

  undo() {
    this.ops.pop()
    this.redraw()
  }

  redraw() {
    const ctx = this.ctx
    if (!ctx) return
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)
    for (const op of this.ops) {
      if (op.type === 'stroke') this.renderStroke(op, 0)
      else floodFill(ctx, op.x, op.y, op.color)
    }
  }

  private renderStroke(op: StrokeOp, from: number) {
    const ctx = this.ctx
    if (!ctx || !op.points.length) return
    ctx.strokeStyle = op.color
    ctx.fillStyle = op.color
    ctx.lineWidth = op.size
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    if (from === 0 && op.points.length === 1) {
      ctx.beginPath()
      ctx.arc(op.points[0][0], op.points[0][1], op.size / 2, 0, Math.PI * 2)
      ctx.fill()
      return
    }
    const s = from === 0 ? 0 : from - 1
    if (op.points.length - 1 <= s) return
    ctx.beginPath()
    ctx.moveTo(op.points[s][0], op.points[s][1])
    for (let i = s + 1; i < op.points.length; i++) ctx.lineTo(op.points[i][0], op.points[i][1])
    ctx.stroke()
  }
}
