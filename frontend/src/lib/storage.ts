import type { Profile, Session } from '../types'

const SESSION_KEY = 'drawguess:session'
const PROFILE_KEY = 'drawguess:profile'

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage can be unavailable (private mode); the game still works */
  }
}

export const loadSession = () => read<Session>(SESSION_KEY)
export const saveSession = (s: Session | null) => write(SESSION_KEY, s)
export const loadProfile = () => read<Profile>(PROFILE_KEY)
export const saveProfile = (p: Profile) => write(PROFILE_KEY, p)
