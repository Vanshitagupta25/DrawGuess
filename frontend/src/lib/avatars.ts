export type Ears = 'cat' | 'bear' | 'bunny' | 'horn' | 'sprout' | 'antenna' | 'none'
export type Eyes = 'dots' | 'wide' | 'wink' | 'happy' | 'sleepy' | 'sparkle'
export type Mouth = 'smile' | 'grin' | 'tongue' | 'o' | 'smirk' | 'wavy'

export interface AvatarDef {
  color: string
  ears: Ears
  eyes: Eyes
  mouth: Mouth
  cheeks: boolean
}

export const AVATAR_DEFS: AvatarDef[] = [
  { color: '#ffd23f', ears: 'cat', eyes: 'dots', mouth: 'smile', cheeks: true },
  { color: '#ff8a80', ears: 'bear', eyes: 'happy', mouth: 'grin', cheeks: false },
  { color: '#b197fc', ears: 'bunny', eyes: 'wide', mouth: 'o', cheeks: true },
  { color: '#8ce99a', ears: 'sprout', eyes: 'wink', mouth: 'tongue', cheeks: false },
  { color: '#f9a8d4', ears: 'cat', eyes: 'sparkle', mouth: 'smile', cheeks: true },
  { color: '#74c0fc', ears: 'antenna', eyes: 'wide', mouth: 'smirk', cheeks: false },
  { color: '#ffa94d', ears: 'horn', eyes: 'happy', mouth: 'tongue', cheeks: true },
  { color: '#d0bfff', ears: 'bear', eyes: 'sleepy', mouth: 'wavy', cheeks: true },
  { color: '#ffe66d', ears: 'bunny', eyes: 'sparkle', mouth: 'grin', cheeks: false },
  { color: '#ffc9c9', ears: 'none', eyes: 'wink', mouth: 'smile', cheeks: true },
  { color: '#63e6be', ears: 'sprout', eyes: 'dots', mouth: 'o', cheeks: false },
  { color: '#ff6b6b', ears: 'horn', eyes: 'sparkle', mouth: 'tongue', cheeks: true },
]

export const AVATAR_COUNT = AVATAR_DEFS.length
