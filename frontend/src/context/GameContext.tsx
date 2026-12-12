import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import toast from 'react-hot-toast'
import { CanvasEngine } from '../lib/canvasEngine'
import { emitAck, socket } from '../lib/socket'
import { loadSession, saveSession } from '../lib/storage'
import type {
  Ack,
  ChatMessage,
  DrawOp,
  FillOp,
  Player,
  Point,
  RankingEntry,
  RoomState,
  Session,
  Settings,
  StrokeOp,
  TimerPayload,
  TimerSync,
  TurnSummary,
} from '../types'

interface GameContextValue {
  connected: boolean
  restoring: boolean
  room: RoomState | null
  me: Player | null
  playerId: string | null
  isHost: boolean
  isDrawer: boolean
  messages: ChatMessage[]
  word: string | null
  choices: string[] | null
  turnEnd: TurnSummary | null
  ranking: RankingEntry[] | null
  engine: CanvasEngine
  timer: TimerSync | null
  createRoom: (name: string, avatar: number) => Promise<string>
  joinRoom: (code: string, name: string, avatar: number) => Promise<string>
  leaveRoom: () => void
  startGame: () => Promise<void>
  chooseWord: (word: string) => Promise<void>
  updateSettings: (s: Partial<Settings>) => Promise<void>
  sendChat: (text: string) => void
}

const toSync = (t: TimerPayload | null): TimerSync | null =>
  t ? { deadline: performance.now() + t.remainingMs, durationMs: t.durationMs } : null

const GameContext = createContext<GameContextValue | null>(null)

// eslint-disable-next-line react-refresh/only-export-components
export function useGame() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used inside <GameProvider>')
  return ctx
}

export function GameProvider({ children }: { children: ReactNode }) {
  const engine = useMemo(() => new CanvasEngine(), [])
  const [connected, setConnected] = useState(socket.connected)
  const [restoring, setRestoring] = useState(() => loadSession() !== null)
  const [session, setSession] = useState<Session | null>(loadSession)
  const [room, setRoom] = useState<RoomState | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [word, setWord] = useState<string | null>(null)
  const [choices, setChoices] = useState<string[] | null>(null)
  const [turnEnd, setTurnEnd] = useState<TurnSummary | null>(null)
  const [ranking, setRanking] = useState<RankingEntry[] | null>(null)
  const [timer, setTimer] = useState<TimerSync | null>(null)
  const phaseRef = useRef<string | null>(null)

  const resetLocal = useCallback(() => {
    setRoom(null)
    setMessages([])
    setWord(null)
    setChoices(null)
    setTurnEnd(null)
    setRanking(null)
    engine.setHistory([])
  }, [engine])

  const updateSession = useCallback((s: Session | null) => {
    saveSession(s)
    setSession(s)
  }, [])

  useEffect(() => {
    const tryRejoin = () => {
      const s = loadSession()
      if (!s) return setRestoring(false)
      emitAck('room:rejoin', s)
        .then((res) => {
          if (!res.ok) {
            updateSession(null)
            resetLocal()
          }
        })
        .catch(() => undefined)
        .finally(() => setRestoring(false))
    }

    const onConnect = () => {
      setConnected(true)
      tryRejoin()
    }
    const onDisconnect = () => setConnected(false)
    const onConnectError = () => setRestoring(false)

    const onState = (state: RoomState) => {
      phaseRef.current = state.phase
      setTimer(toSync(state.timer))
      setRoom(state)
      if (state.phase !== 'choosing') setChoices(null)
      if (state.phase === 'choosing' || state.phase === 'lobby' || state.phase === 'gameOver') setWord(null)
      if (state.phase !== 'turnEnd') setTurnEnd(null)
      if (state.phase !== 'gameOver') setRanking(null)
    }
    const onMessage = (m: ChatMessage) => setMessages((prev) => [...prev.slice(-149), m])
    const onHistory = (list: ChatMessage[]) => setMessages(list)
    const onWord = (d: { word: string }) => setWord(d.word)
    const onChoices = (d: { words: string[] }) => setChoices(d.words)
    const onTurnEnd = (d: TurnSummary) => setTurnEnd(d)
    const onGameOver = (d: { ranking: RankingEntry[] }) => setRanking(d.ranking)
    const onTick = (t: TimerPayload) => {
      if (t.phase === phaseRef.current) setTimer(toSync(t))
    }
    const onReplaced = () => {
      updateSession(null)
      resetLocal()
      toast.error('You opened this game in another tab')
    }

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('connect_error', onConnectError)
    socket.on('room:state', onState)
    socket.on('chat:message', onMessage)
    socket.on('chat:history', onHistory)
    socket.on('game:word', onWord)
    socket.on('game:choices', onChoices)
    socket.on('turn:end', onTurnEnd)
    socket.on('game:over', onGameOver)
    socket.on('timer:tick', onTick)
    socket.on('room:replaced', onReplaced)
    socket.on('draw:history', (d: { ops: DrawOp[] }) => engine.setHistory(d.ops))
    socket.on('draw:start', (op: StrokeOp) => engine.startStroke(op))
    socket.on('draw:points', (d: { id: string; points: Point[] }) => engine.addPoints(d.id, d.points))
    socket.on('draw:fill', (op: FillOp) => engine.fill(op))
    socket.on('draw:clear', () => engine.clear())
    socket.on('draw:undo', () => engine.undo())

    if (socket.connected) onConnect()
    else socket.connect()

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('connect_error', onConnectError)
      socket.off('room:state', onState)
      socket.off('chat:message', onMessage)
      socket.off('chat:history', onHistory)
      socket.off('game:word', onWord)
      socket.off('game:choices', onChoices)
      socket.off('turn:end', onTurnEnd)
      socket.off('game:over', onGameOver)
      socket.off('timer:tick', onTick)
      socket.off('room:replaced', onReplaced)
      for (const e of ['draw:history', 'draw:start', 'draw:points', 'draw:fill', 'draw:clear', 'draw:undo']) socket.off(e)
    }
  }, [engine, resetLocal, updateSession])

  const enterRoom = useCallback(
    async (event: 'room:create' | 'room:join', payload: object) => {
      resetLocal()
      const res: Ack = await emitAck(event, payload)
      if (!res.ok || !res.code || !res.playerId) throw new Error(res.error ?? 'Could not enter the room')
      updateSession({ code: res.code, playerId: res.playerId })
      return res.code
    },
    [resetLocal, updateSession],
  )

  const createRoom = useCallback((name: string, avatar: number) => enterRoom('room:create', { name, avatar }), [enterRoom])
  const joinRoom = useCallback(
    (code: string, name: string, avatar: number) => enterRoom('room:join', { code, name, avatar }),
    [enterRoom],
  )

  const leaveRoom = useCallback(() => {
    socket.emit('room:leave', {})
    updateSession(null)
    resetLocal()
  }, [resetLocal, updateSession])

  const unwrap = async (event: string, payload: object = {}) => {
    const res = await emitAck(event, payload)
    if (!res.ok) throw new Error(res.error ?? 'Request failed')
  }

  const value = useMemo<GameContextValue>(() => {
    const playerId = session?.playerId ?? null
    const me = room?.players.find((p) => p.id === playerId) ?? null
    return {
      connected,
      restoring,
      room,
      me,
      playerId,
      isHost: !!room && room.hostId === playerId,
      isDrawer: !!room && room.drawerId === playerId,
      messages,
      word,
      choices,
      turnEnd,
      ranking,
      engine,
      timer,
      createRoom,
      joinRoom,
      leaveRoom,
      startGame: () => unwrap('game:start'),
      chooseWord: (w) => unwrap('game:chooseWord', { word: w }),
      updateSettings: (s) => unwrap('room:settings', s),
      sendChat: (text) => socket.emit('chat:send', { text }),
    }
  }, [connected, restoring, room, session, messages, word, choices, turnEnd, ranking, engine, timer, createRoom, joinRoom, leaveRoom])

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}
