import island from '../assets/scripts/arcade/island'
const canvas = document.getElementById('view') as HTMLCanvasElement
const aspect = Math.min(
  2.44,
  Math.max(16 / 9, document.documentElement.clientHeight / document.documentElement.clientWidth),
)
const H = Math.round(360 * aspect)
function size() {
  const frame = innerWidth > 609 && innerHeight >= 620 ? 38 : 0
  const h = Math.min(
    (document.documentElement.clientWidth * H) / 360,
    document.documentElement.clientHeight - frame,
    frame ? 1000 : Infinity,
  )
  canvas.style.width = (h * 360) / H + 'px'
  canvas.style.height = h + 'px'
}
size()
window.addEventListener('resize', size)
canvas.width = 1080
canvas.height = 3 * H
const homeArt = new Image(),
  gateArt = new Image()
const app = island({
  homeArt,
  gateArt,
  canvas,
  width: 360,
  height: H,
  demo: true,
  layer: () => document.createElement('canvas'),
  frame: (f) => requestAnimationFrame(f),
  buzz() {
    if (navigator.vibrate) navigator.vibrate(8)
  },
  read(key) {
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null')
    } catch {}
  },
  write(key, v) {
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {}
  },
})

homeArt.onload = gateArt.onload = app.redraw
homeArt.src = 'data:image/jpeg;base64,/*HOME*/'
gateArt.src = 'data:image/png;base64,/*GATES*/'
function send(e: PointerEvent, move: boolean) {
  const b = canvas.getBoundingClientRect()
  app.touch(((e.clientX - b.left) * 360) / b.width, ((e.clientY - b.top) * H) / b.height, move)
}
canvas.onpointerdown = (e) => {
  e.preventDefault()
  canvas.setPointerCapture(e.pointerId)
  send(e, false)
}
canvas.onpointermove = (e) => {
  if (e.buttons || e.pointerType === 'touch') send(e, true)
}
canvas.onpointerup = canvas.onpointercancel = () => app.release()
window.onblur = () => app.pause()
document.onvisibilitychange = () => {
  if (document.hidden) app.pause()
}
window.onkeydown = (e) => {
  if (!e.repeat || e.key.includes('Arrow')) app.key(e.key)
}
