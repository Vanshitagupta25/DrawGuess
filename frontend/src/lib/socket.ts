import { io } from 'socket.io-client'
import type { Ack } from '../types'

export const SERVER_URL: string = import.meta.env.VITE_SERVER_URL ?? 'http://localhost:5000'

export const socket = io(SERVER_URL, {
  autoConnect: false,
  reconnectionDelayMax: 3000,
})
  
export function emitAck<T extends Ack = Ack>(event: string, payload: object = {}, timeoutMs = 8000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('The server did not respond. Is the backend running?')), timeoutMs)
    socket.emit(event, payload, (res: T) => {
      clearTimeout(timer)
      resolve(res)
    })
  })
}
