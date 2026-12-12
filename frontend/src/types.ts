export type Phase = 'lobby' | 'choosing' | 'drawing' | 'turnEnd' | 'gameOver'

export interface Settings {
  maxPlayers: number
  rounds: number
  drawTime: number
  wordChoices: number
  hints: number
}

export interface Player {
  id: string
  name: string
  avatar: number
  score: number
  turnScore: number
  hasGuessed: boolean
  connected: boolean
}

export interface TimerPayload {
  remainingMs: number
  durationMs: number
  phase: Phase
}

export interface TimerSync {
  deadline: number
  durationMs: number
}

export interface RoomState {
  code: string
  hostId: string
  phase: Phase
  round: number
  totalRounds: number
  settings: Settings
  drawerId: string | null
  hint: string
  endsAt: number | null
  serverNow: number
  timer: TimerPayload | null
  players: Player[]
}

export type ChatKind =
  | 'chat'
  | 'guessed'
  | 'system'
  | 'join'
  | 'leave'
  | 'start'
  | 'round'
  | 'drawing'
  | 'correct'
  | 'close'
  | 'reveal'

export interface ChatMessage {
  id: string
  ts: number
  kind: ChatKind
  text: string
  playerId?: string
  name?: string
  avatar?: number
}

export interface TurnSummary {
  word: string
  reason: 'timeUp' | 'allGuessed' | 'drawerLeft'
  drawerId: string
  scores: { id: string; name: string; avatar: number; gained: number; total: number }[]
}

export interface RankingEntry {
  id: string
  name: string
  avatar: number
  score: number
}

export type Point = [number, number]

export interface StrokeOp {
  type: 'stroke'
  id: string
  color: string
  size: number
  points: Point[]
}

export interface FillOp {
  type: 'fill'
  x: number
  y: number
  color: string
}

export type DrawOp = StrokeOp | FillOp

export interface Ack {
  ok: boolean
  error?: string
  code?: string
  playerId?: string
}

export interface Session {
  code: string
  playerId: string
}

export interface Profile {
  name: string
  avatar: number
}
