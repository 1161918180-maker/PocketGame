import type { WxTouch } from './wx'
import type { Stats } from '../assets/scripts/arcade/types'
import mount from '../assets/scripts/arcade/display'
import adService from '../assets/scripts/arcade/ads'
const config = require('./config')
const canvas = wx.createCanvas()
const device = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
const width = device.windowWidth,
  height = device.windowHeight,
  dpr = Math.min(2, device.pixelRatio || 1)
canvas.width = Math.round(width * dpr)
canvas.height = Math.round(height * dpr)
const h = Math.ceil((height * 360) / width)
let top = ((device.safeArea && device.safeArea.top) || 0) + 44
try {
  top = Math.max(top, wx.getMenuButtonBoundingClientRect().bottom + 8)
} catch (e) {}
const key = 'arcade_' + config.game
const game = mount(config.game, {
  canvas,
  width,
  height,
  top: Math.max(16, Math.ceil((top * 360) / width)),
  layer: () => wx.createCanvas(),
  frame: (f) => requestAnimationFrame(f),
  ad: adService(wx, config.rewardedVideoId),
  stats() {
    try {
      const s = wx.getStorageSync(key) as Stats | undefined
      if (s && Number.isFinite(s.best) && Number.isFinite(s.rounds)) return s
    } catch (e) {}
    return { rounds: 0, best: 0 }
  },
  save(s) {
    try {
      wx.setStorageSync(key, s)
    } catch (e) {}
  },
})
function input(e: WxTouch, move: boolean) {
  const t = e.touches[0]
  if (t) game.touch((t.clientX / width) * 360, (t.clientY / height) * h, move)
}
wx.onTouchStart((e) => input(e, false))
wx.onTouchMove((e) => input(e, true))
wx.onTouchEnd(game.release)
wx.onTouchCancel(game.release)
wx.onHide(game.pause)
