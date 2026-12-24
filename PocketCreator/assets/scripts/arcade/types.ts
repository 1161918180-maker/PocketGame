import type { Course } from './course'
export type Action = () => void
export type AdResult = 'earned' | 'skipped' | 'error'
export type RewardAd = (shown?: Action) => Promise<AdResult>
export type Slots = Record<string, RewardAd | null | undefined>
export interface VideoAd {
  show(): Promise<void>
  load(): Promise<void>
  onClose(callback: (result?: { isEnded: boolean }) => void): void
  onError(callback: Action): void
}
export interface AdPlatform {
  createRewardedVideoAd?(options: { adUnitId: string }): VideoAd
}
export interface Stats {
  best: number
  rounds: number
}
export interface Profile {
  power: number
  next: number
  day: number
  claims: number
  kind: number
  suit: number
  levels: number[]
  max: number[]
  stars: number[][]
  stats: Stats[]
  bag: number[]
  coins: number
  colors: number[]
  bonus: number
  revives: number
  last?: number
  seen?: number
  glow?: number
}
export interface SaveData {
  active: number
  players: Profile[]
  mode: number
  maps: { player: number; mode: number; score: number }[]
  still?: boolean
  vibrateOff?: boolean
  hideHint?: boolean
}
export interface Surface {
  width: number
  height: number
  canvas: HTMLCanvasElement
  layer(): HTMLCanvasElement
  frame(callback: Action): void
  demo?: boolean
}
export interface LobbyHost extends Surface {
  safe?: number
  slots?: Slots
  homeArt: HTMLImageElement
  gateArt: HTMLImageElement
  read(key: string): unknown
  write(key: string, value: unknown): void
  buzz(): void
  /** 只有画面更新时才通知引擎上传纹理。 */
  present?(): void
}
export interface RoundSummary {
  stars: number
  picked: number
  done: number
  peak: number
  mistakes: number
  elapsed: number
  reason: string
}
export interface GameHost extends Surface {
  top?: number
  hint?: string
  glow?: string
  course?(): Course | null
  goal?(): number
  stats(): Stats
  save(stats: Stats, won: boolean, score: number, continued: boolean, result: RoundSummary): void
  collect?(item: number): void
  practice?(): boolean
  next?(): boolean
  advance?: Action
  begin?(start: Action): void
  exit?: Action
  actor?(c: CanvasRenderingContext2D, x: number, y: number, size: number, blink: boolean): void
  eligible?(won: boolean): boolean
  expose?(won: boolean): void
  requestAd?(won: boolean): void
  shownAd?: Action
  finishAd?(result: AdResult, won: boolean): void
  ad?: RewardAd | null
}
export type Phase = 'ready' | 'play' | 'pause' | 'resume' | 'end' | 'demo' | 'ad'
export interface Item {
  x: number
  y: number
  bad: boolean
  item?: number
  marker?: boolean
  pass?: boolean
  gone?: boolean
  armor?: boolean
  home?: number
  radius?: number
  speed?: number
  wave?: number
}
export type Loot = (item: Item) => void
export interface RunState {
  id: number
  h: number
  top: number
  phase: Phase
  score: number
  age: number
  used: boolean
  items: Item[]
  effects: { x: number; y: number; n: number; time: number; bad: boolean }[]
  lives: number
  x: number
  y: number
  target: number
  z: number
  v: number
  jumps: number
  shield: number
  next: number
  left: number
  combo: number
  flash: number
  scroll: number
  happy: number
  done: number
  sent: number
  picked: number
  peak: number
  mistakes: number
  stars: number
  won: boolean
  limit: number
  reason: string
  onItem?: (item: number) => void
  press(x: number, y: number): void
  revive(): void
  step(dt: number): void
}
