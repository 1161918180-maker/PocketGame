import type { AdPlatform } from '../assets/scripts/arcade/types'
export interface WxTouch {
  touches: { clientX: number; clientY: number }[]
}
interface Device {
  windowWidth: number
  windowHeight: number
  pixelRatio?: number
  safeArea?: { top: number }
}
interface Wechat extends AdPlatform {
  createCanvas(): HTMLCanvasElement
  createImage(): HTMLImageElement
  getWindowInfo?(): Device
  getSystemInfoSync(): Device
  getMenuButtonBoundingClientRect(): { bottom: number }
  getStorageSync(k: string): unknown
  setStorageSync(k: string, v: unknown): void
  vibrateShort?(options: { type: 'light'; fail(): void }): void
  onTouchStart(fn: (e: WxTouch) => void): void
  onTouchMove(fn: (e: WxTouch) => void): void
  onTouchEnd(fn: () => void): void
  onTouchCancel(fn: () => void): void
  onHide(fn: () => void): void
}
declare global {
  const wx: Wechat
  function require(name: './config'): {
    game: number
    rewardedVideoId: string
    placements?: Record<string, string>
  }
}
