import type { WxTouch } from './wx'
import type { Slots, RewardAd } from '../assets/scripts/arcade/types'
import island from '../assets/scripts/arcade/island'
import adService from '../assets/scripts/arcade/ads'
const config = require('./config')
const canvas = wx.createCanvas()
const d = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
const W = d.windowWidth,
  H = d.windowHeight
const height = Math.round((H * 360) / W)
canvas.width = 360 * Math.min(3, Math.ceil(d.pixelRatio || 2))
canvas.height = Math.round((canvas.width * height) / 360)
let top = ((d.safeArea && d.safeArea.top) || 0) + 42
try {
  top = wx.getMenuButtonBoundingClientRect().bottom + 4
} catch {}
const homeArt = wx.createImage(),
  gateArt = wx.createImage()
const slots: Slots = {},
  adUnits = new Map<string, RewardAd | null>()
for (const key of ['RV01', 'RV02', 'RV03', 'RV04', 'RV05']) {
  const id =
    config.placements && config.placements[key] !== undefined
      ? config.placements[key]
      : config.rewardedVideoId
  if (id && !adUnits.has(id)) adUnits.set(id, adService(wx, id))
  slots[key] = adUnits.get(id)
}
const game = island({
  homeArt,
  gateArt,
  canvas,
  width: 360,
  height,
  safe: Math.ceil((top * 360) / W),
  layer: () => wx.createCanvas(),
  frame: (f) => requestAnimationFrame(f),
  read(k) {
    try {
      return wx.getStorageSync(k)
    } catch {}
  },
  write(k, v) {
    try {
      wx.setStorageSync(k, v)
    } catch {}
  },
  slots,
  buzz() {
    if (wx.vibrateShort) wx.vibrateShort({ type: 'light', fail() {} })
  },
})

homeArt.onload = gateArt.onload = game.redraw
homeArt.src = 'home.jpg'
gateArt.src = 'gates.png'
function input(e: WxTouch, move: boolean) {
  const t = e.touches[0]
  if (t) game.touch((t.clientX * 360) / W, (t.clientY * height) / H, move)
}
wx.onTouchStart((e) => input(e, false))
wx.onTouchMove((e) => input(e, true))
wx.onTouchEnd(game.release)
wx.onTouchCancel(game.release)
wx.onHide(game.pause)
