import axios from 'axios'
import { SERVER_URL } from './socket'

export const api = axios.create({ baseURL: `${SERVER_URL}/api`, timeout: 6000 })

export interface RoomInfo {
  exists: boolean
  code: string
  phase: string
  players: number
  maxPlayers: number
  full: boolean
}

export interface LeaderboardEntry {
  name: string
  games: number
  wins: number
  totalScore: number
  bestScore: number
}

export const fetchRoomInfo = (code: string) => api.get<RoomInfo>(`/rooms/${code}`).then((r) => r.data)

export const fetchLeaderboard = () =>
  api.get<{ leaderboard: LeaderboardEntry[] }>('/leaderboard').then((r) => r.data)
