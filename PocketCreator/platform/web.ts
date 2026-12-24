import { games } from '../assets/scripts/arcade/play'
import artist from '../assets/scripts/arcade/art'
import mount from '../assets/scripts/arcade/display'
import type { Stats } from '../assets/scripts/arcade/types'
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
const grid = $('.grid'),
  details = $<HTMLDialogElement>('#details'),
  game = $<HTMLDialogElement>('#game'),
  screen = $<HTMLCanvasElement>('#screen')
$('#openHint').remove()
for (const dialog of [details, game]) {
  if (typeof dialog.showModal === 'function') continue
  dialog.classList.add('fallback')
  dialog.showModal = () => dialog.setAttribute('open', '')
  dialog.close = () => {
    dialog.removeAttribute('open')
    if (dialog.onclose) dialog.onclose(new Event('close'))
  }
}
const book: Stats[] = games.map((info, id) => {
  try {
    const s = JSON.parse(localStorage.getItem('pocket_' + id) ?? 'null')
    if (s && Number.isSafeInteger(s.best) && Number.isSafeInteger(s.rounds)) return s
  } catch (e) {}
  return { best: 0, rounds: 0 }
})
function thumb(canvas: HTMLCanvasElement, id: number) {
  canvas.width = 480
  canvas.height = 342
  const c = canvas.getContext('2d')!
  c.scale(3, 3)
  artist(c).cover(id)
}
games.forEach((info, id) => {
  const card = document.createElement('article')
  card.className = 'card'
  card.style.setProperty('--accent', info.color)
  card.innerHTML =
    '<canvas class="cover"></canvas><div class="info"><div class="name"><h2>' +
    info.name +
    '</h2><span class="best" title="历史最高分"><svg><use href="#cup"/></svg><span id="best' +
    id +
    '">' +
    book[id].best +
    '</span></span></div><p>' +
    info.hint +
    '</p><button class="play" aria-label="开始游戏 · ' +
    info.name +
    '"><svg viewBox="0 0 16 18"><path d="M1 2Q1 0 3 1L15 8Q16 9 15 10L3 17Q1 18 1 16Z" fill="currentColor"/></svg>开始游戏</button></div>'
  grid.appendChild(card)
  thumb(card.querySelector('canvas')!, id)
  card.querySelector('canvas')!.onclick = card.querySelector('button')!.onclick = () => openGame(id)
})
function panel(stats: boolean) {
  $('.panelTitle h2').textContent = stats ? '我的战绩' : '玩法说明'
  const records = $('#records')
  records.innerHTML = ''
  games.forEach((info, id) => {
    const row = document.createElement('div'),
      s = book[id]
    row.className = 'record'
    row.innerHTML =
      '<canvas></canvas><div><strong>' +
      info.name +
      '</strong><p>' +
      (stats ? '最高 ' + s.best + ' 分　已玩 ' + s.rounds + ' 局' : info.hint + '。' + info.help + '。') +
      '</p></div>'
    thumb(row.querySelector('canvas')!, id)
    records.appendChild(row)
  })
  records.insertAdjacentHTML(
    'beforeend',
    '<p class="small">' +
      (stats
        ? '战绩保存在当前浏览器中。'
        : '网页版可以模拟看完或跳过广告。每局限领一次奖励，随时可以免费重开。') +
      '</p>',
  )
  details.showModal()
}
$('#stats').onclick = () => panel(true)
$('#help').onclick = () => panel(false)
$('#random').onclick = () => openGame(Math.floor(Math.random() * 3))
let current: ReturnType<typeof mount> | null = null,
  playHeight = 648
const phone = matchMedia('(max-width:750px), (pointer:coarse)')
function fitGame(initial = false) {
  if (!phone.matches) {
    screen.style.width = ''
    if (initial) playHeight = 648
    else
      screen.style.width =
        Math.min(420, innerWidth - 20, ((innerHeight * 0.97 - 60) * 360) / playHeight) + 'px'
    return
  }
  const style = getComputedStyle(game)
  const w = game.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
  const h =
    game.clientHeight -
    parseFloat(style.paddingTop) -
    parseFloat(style.paddingBottom) -
    $('.modalbar').offsetHeight
  if (initial) playHeight = Math.max(520, Math.min(840, Math.round((h * 360) / w)))
  screen.style.width = Math.min(w, (h * 360) / playHeight) + 'px'
}
window.addEventListener('resize', () => {
  if (current) fitGame()
})
function openGame(id: number) {
  $('.modalbar strong').textContent = games[id].name
  document.body.classList.add('playing')
  game.showModal()
  fitGame(true)
  screen.width = 720
  screen.height = playHeight * 2
  current = mount(id, {
    width: 360,
    height: playHeight,
    canvas: screen,
    demo: true,
    frame: (f) => requestAnimationFrame(f),
    stats: () => book[id],
    save: (s) => {
      book[id] = s
      $('#best' + id).textContent = String(s.best)
      try {
        localStorage.setItem('pocket_' + id, JSON.stringify(s))
      } catch (e) {}
    },
    exit: () => game.close(),
    layer: () => document.createElement('canvas'),
  })
}
function send(event: PointerEvent | Touch, move: boolean) {
  if (!current) return
  const b = screen.getBoundingClientRect()
  current.touch(
    ((event.clientX - b.left) * 360) / b.width,
    ((event.clientY - b.top) * playHeight) / b.height,
    move,
  )
}
function release() {
  if (current) current.release()
}
if (window.PointerEvent) {
  screen.onpointerdown = (e) => {
    e.preventDefault()
    if (screen.setPointerCapture) screen.setPointerCapture(e.pointerId)
    send(e, false)
  }
  screen.onpointermove = (e) => {
    if (e.buttons || e.pointerType === 'touch') send(e, true)
  }
  screen.onpointerup = screen.onpointercancel = release
} else {
  for (const name of ['touchstart', 'touchmove'] as const)
    screen.addEventListener(
      name,
      (e) => {
        e.preventDefault()
        send(e.changedTouches[0], name === 'touchmove')
      },
      { passive: false },
    )
  screen.ontouchend = screen.ontouchcancel = release
}
game.onclose = () => {
  if (current) current.stop()
  current = null
  document.body.classList.remove('playing')
}
document
  .querySelectorAll<HTMLElement>('.close')
  .forEach((btn) => (btn.onclick = () => btn.closest('dialog')!.close()))
details.onclick = (e) => {
  if (e.target === details) details.close()
}
document.addEventListener('visibilitychange', () => {
  if (current && document.hidden) current.pause()
})
window.addEventListener('blur', () => {
  if (current) current.pause()
})
document.addEventListener('keydown', (e) => {
  if (!current || !game.open || ![' ', 'ArrowLeft', 'ArrowRight', 'p'].includes(e.key)) return
  e.preventDefault()
  if (!e.repeat || e.key.startsWith('Arrow')) current.key(e.key)
})
function landscape() {
  const d = $<HTMLCanvasElement>('#decor')
  const w = (d.width = Math.round(innerWidth / 4)),
    h = (d.height = Math.round(innerHeight / 4))
  const c = d.getContext('2d')!
  function r(x: number, y: number, a: number, b: number, f: string | CanvasGradient) {
    c.fillStyle = f
    c.fillRect(Math.round(x), Math.round(y), a, b)
  }
  function cloud(x: number, y: number) {
    const line = '#d7d5d6',
      fill = '#fffefa'
    for (let i = 0; i < 2; i++) {
      const a = i ? 1 : 0,
        k = i ? fill : line
      r(x + a, y + a, 32 - 2 * a, 5 - 2 * a, k)
      r(x + 3 + a, y - 3 + a, 11 - 2 * a, 7 - a, k)
      r(x + 10 + a, y - 6 + a, 13 - 2 * a, 10 - a, k)
      r(x + 13 + a, y - 9 + a, 7 - 2 * a, 12 - a, k)
      r(x + 21 + a, y - 2 + a, 8 - 2 * a, 6 - a, k)
    }
  }
  if (w > 220) {
    cloud(w * 0.105, h * 0.23)
    cloud(w * 0.8, h * 0.19)
    cloud(-11, h * 0.68)
    cloud(w - 17, h * 0.59)
  }
  for (let i = 0; i < w; i++) {
    const dist = Math.min(i, w - i)
    const y = h - 6 - Math.max(0, Math.floor((30 - dist * 0.55 + 5 * Math.sin(i / 6)) / 3)) * 2
    r(i, y, 1, h - y, '#bbd9bc')
    r(i, y + 1, 1, h - y, '#d1edc7')
    const y2 = h - 5 - Math.max(0, Math.floor((20 - dist * 0.4 + 4 * Math.sin(i / 4)) / 3)) * 2
    r(i, y2, 1, h - y2, '#97c995')
    r(i, y2 + 1, 1, h - y2, '#bbdf9f')
    if (i % 6 === 2) r(i, y2 + 3, 1, 2, '#97c995')
  }
  r(0, h - 5, w, 5, '#98c579')
  r(0, h - 4, w, 1, '#c6ee8e')
  for (let i = 0; i < w; i += 4) r(i, h - 2, 2, 1, '#b4dd7c')
  for (const x of [7, 16, 37, w - 20, w - 43, w - 9]) {
    r(x, h - 8, 1, 3, '#6ca077')
    r(x - 1, h - 9, 3, 1, '#fffdf3')
    r(x, h - 10, 1, 3, '#fffdf3')
    r(x, h - 9, 1, 1, '#ffb42f')
  }
}
landscape()
window.addEventListener('resize', landscape)
