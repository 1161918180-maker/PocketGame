import { openProfiles, names, POWER_INTERVAL_MS } from './profiles'
import type { Action, AdResult, LobbyHost } from './types'
import pocket from './pocket'
import course from './course'
import wardrobe from './wardrobe'
import artist from './art'
import mount from './display'
import { games } from './play'
function island(p: LobbyHost) {
  const c = p.canvas.getContext('2d')!,
    H = Math.round((p.height / p.width) * 360),
    safe = p.safe || 0
  const ink = '#592e23',
    cream = '#fff8df',
    navy = '#252048',
    muted = '#765a58',
    yellow = '#ffd747',
    blue = '#87dcff'
  const mini = pocket(c),
    { icon } = wardrobe(c),
    art = artist(c)
  const critters = ['奶糖兔', '橘子猫', '焦糖熊', '海盐企鹅'],
    suits = ['草莓', '蜜糖', '星芋', '薄荷', '晴空', '星耀']
  const { store, me, save, refreshPower } = openProfiles(p)
  let mode = games[store.mode] ? store.mode : 0,
    view = 'home',
    hits: { x: number; y: number; w: number; h: number; fn: Action }[] = [],
    t = 0,
    game: ReturnType<typeof mount> | null = null,
    queue: Action | null = null,
    powerShown = false
  let trial = 0,
    look = 0,
    tab = 0,
    selected = 0,
    backPage = 'home',
    resume: Action | null = null,
    practice = false,
    tip = '',
    tipEnd = 0,
    adBusy = false,
    dirty = true
  const hint = (i: number) => games[i].hint
  function hero(x: number, y: number, z: number, kind: number, suit: number) {
    mini.hero(x, y, z * 1.5, kind, suit)
  }
  const ch = games.map((g, i) => {
    const layer = p.layer()
    layer.width = 320
    layer.height = 228
    const a = layer.getContext('2d')!
    a.scale(2, 2)
    artist(a).cover(i)
    return layer
  })
  c.scale(p.canvas.width / 360, p.canvas.height / H)
  c.imageSmoothingEnabled = false
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    col: string | CanvasGradient,
    border = 0,
    stroke = ink,
  ) {
    r = Math.min(w / 2, h / 2, r)
    c.beginPath()
    c.moveTo(x + r, y)
    c.lineTo(x + w - r, y)
    c.quadraticCurveTo(x + w, y, x + w, y + r)
    c.lineTo(x + w, y + h - r)
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    c.lineTo(x + r, y + h)
    c.quadraticCurveTo(x, y + h, x, y + h - r)
    c.lineTo(x, y + r)
    c.quadraticCurveTo(x, y, x + r, y)
    c.closePath()
    c.fillStyle = col
    c.fill()
    if (border) {
      c.lineWidth = border
      c.strokeStyle = stroke
      c.stroke()
    }
  }
  function text(
    s: string | number,
    x: number,
    y: number,
    size = 15,
    col = ink,
    stroke = 0,
    line = ink,
    bold = true,
  ) {
    c.font = (bold ? 'bold ' : '') + size + 'px "PingFang SC","Microsoft YaHei",sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineJoin = 'round'
    if (stroke) {
      c.strokeStyle = line
      c.lineWidth = stroke
      c.strokeText(String(s), x, y)
    }
    c.fillStyle = col
    c.fillText(String(s), x, y)
  }
  function gradient(y: number, h: number, a: string, b: string) {
    const g = c.createLinearGradient(0, y, 0, y + h)
    g.addColorStop(0, a)
    g.addColorStop(1, b)
    return g
  }
  function hit(x: number, y: number, w: number, h: number, fn: Action) {
    hits.push({ x, y, w, h, fn })
  }
  function plate(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    col: string | CanvasGradient,
    low = '#b48668',
  ) {
    box(x, y + 3, w, h, r, low, 2.5)
    box(x, y, w, h - 2, r, col, 2.5)
    box(x + 4, y + 2, w - 8, Math.min(h / 3, 12), r, 'rgba(255,255,255,.32)')
  }
  function btn(x: number, y: number, w: number, h: number, s: string, fn: Action, color = yellow, size = 16) {
    plate(x, y, w, h, 12, color, color === yellow ? '#e88a36' : '#af9484')
    text(s, x + w / 2, y + h / 2 - 1, size)
    hit(x - 1, y - 2, w + 2, h + 5, fn)
  }
  function go(v: string) {
    if (v === 'power') powerShown = false
    view = v
    dirty = true
    hits = []
    tip = ''
  }
  function notify(s: string) {
    tip = s
    tipEnd = Date.now() + 1750
    dirty = true
  }
  function updatePower() {
    if (refreshPower()) dirty = true
  }
  function costume() {
    trial = me().kind
    look = me().suit
    go('dress')
  }
  function portrait(x: number, y: number, a: number, kind: number, suit: number) {
    mini.hero(x, y, a / 44, kind, suit)
  }
  const items = ['甜萝卜', '红苹果', '草莓', '星星', '蓝晶石', '环形星', '小金鱼', '珍珠', '贝壳']
  const rewards = ['金币 +50', '晴空套装', '星耀套装']
  const unlocked = () => me().bag.filter(Boolean).length
  const suitsOpen = (i: number) => i < 4 || unlocked() >= (i === 4 ? 6 : 9)
  const level = () => me().levels[mode]
  // Existing local maps keep their saved score. New ones use longer targets.
  const goals = (id: number) =>
    [
      [45, 90, 150],
      [55, 100, 150],
      [65, 120, 175],
    ][id]
  const theme = ['#ffdc69', '#c8b0ff', '#6be7d2']

  let round = '',
    custom = 0,
    design = 0,
    difficulty = 0,
    currentLevel = 1,
    request = '',
    placement = '',
    seq = 0
  const sessionId = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7)
  let events = (p.read('pocket.events.v2') as Record<string, unknown>[]) || []
  if (!Array.isArray(events)) events = []
  function track(event: string, extra: Record<string, unknown> = {}) {
    const stamp = Date.now()
    events.push({
      event,
      at: stamp,
      id: sessionId + '-' + ++seq,
      env: p.demo ? 'demo' : 'wx',
      player: store.active,
      game: mode,
      level: game ? currentLevel : level(),
      round: game ? round : '',
      practice: !!practice,
      ...extra,
    })
    if (events.length > 300) events = events.slice(-300)
    p.write('pocket.events.v2', events)
  }
  // The picker reads the same ordered catalog as the game sessions and saves.
  const pageSize = 4
  let pickerPage = 0
  function openPicker() {
    pickerPage = Math.floor(mode / pageSize)
    go('picker')
  }
  function selectGame(id: number) {
    if (!games[id]) return
    go('home')
    if (mode === id) return
    const previous = mode
    mode = id
    store.mode = id
    save()
    track('game_switch', { previous })
  }
  function picker() {
    hits = []
    const pages = Math.ceil(games.length / pageSize),
      start = pickerPage * pageSize
    const h = pages > 1 ? 459 : 412
    const y = Math.max(4, Math.min(H - h - 9, Math.round((H + safe - h) / 2)))
    const edge = '#592b1e',
      paper = '#fff7e8'
    const rect = (x: number, v: number, w: number, h: number, color: string) => {
      c.fillStyle = color
      c.fillRect(x, v, w, h)
    }
    function cut(x: number, v: number, w: number, h: number, f: string, n = 4) {
      rect(x + n * 2, v, w - 4 * n, h, f)
      rect(x + n, v + n, w - 2 * n, h - 2 * n, f)
      rect(x, v + n * 2, w, h - 4 * n, f)
    }
    rect(0, 0, 360, H, 'rgba(44,25,37,.56)')
    hit(0, 0, 360, H, back)
    hit(16, y, 328, h + 6, () => {})
    cut(16, y, 328, h + 5, edge, 6)
    cut(19, y + 3, 322, h - 1, '#df9c65', 6)
    cut(19, y + 3, 322, h - 6, paper, 6)
    text('选择小游戏', 180, y + 34, 22, edge)
    mini.spark(107, y + 33, 2.6, '#ffad1b')
    mini.spark(253, y + 33, 2.6, '#ffad1b')
    cut(296, y + 17, 31, 31, edge, 3)
    cut(298, y + 19, 27, 26, '#ff977b', 3)
    for (let j = -2; j <= 2; j++)
      for (const sign of [-1, 1]) rect(310 + j * 3, y + 30 + sign * j * 3, 3, 3, '#fffdf0')
    hit(286, y + 5, 52, 51, back)
    function cell(index: number, game: (typeof games)[number] | null) {
      const x = 32 + (index % 2) * 154,
        v = y + 64 + Math.floor(index / 2) * 168
      const cx = x + 71,
        id = start + index,
        active = mode === id
      if (!game) {
        cut(x, v, 142, 156, '#d9c6a9')
        cut(x + 2, v + 2, 138, 152, '#f5ead6')
        cut(cx - 25, v + 35, 50, 45, '#ad8e70', 3)
        cut(cx - 22, v + 38, 44, 39, '#fffaec', 2)
        text('?', cx, v + 58, 27, '#ad8e70')
        for (let i = -2; i <= 2; i++) rect(cx + i * 6 - 2, v + 82, 4, 5, '#ad8e70')
        mini.spark(cx - 43, v + 48, 2, '#d8b886')
        mini.spark(cx + 40, v + 67, 1.7, '#d8b886')
        text('敬请期待', cx, v + 117, 16, '#93775f')
        return
      }
      cut(x, v, 142, 157, edge)
      cut(x + 2, v + 2, 138, 151, active ? '#ffdf79' : '#fffdfa')
      const left = x + 6,
        top = v + 6
      c.save()
      c.beginPath()
      c.rect(left + 4, top, 122, 92)
      c.rect(left, top + 4, 130, 84)
      c.clip()
      c.drawImage(ch[id], left, top, 130, 92)
      c.restore()
      if (active) {
        cut(x + 9, v + 9, 39, 19, edge, 2)
        text('当前', x + 28.5, v + 19, 11, '#ffe48a')
      }
      text(game.name, cx, v + 116, Math.min(18, 124 / game.name.length), edge)
      text('第 ' + me().levels[id] + ' 关', cx, v + 139, 13, active ? edge : muted)
      hit(x, v, 142, 157, () => selectGame(id))
    }
    const entries = games.slice(start, start + pageSize)
    entries.forEach((g, i) => cell(i, g))
    if (entries.length < pageSize) cell(entries.length, null)
    if (pages > 1) {
      const row = y + 420
      text(pickerPage + 1 + ' / ' + pages, 180, row, 15)
      for (const dir of [-1, 1]) {
        const next = pickerPage + dir,
          x = 180 + dir * 94,
          ok = next >= 0 && next < pages
        text(dir < 0 ? '上一页' : '下一页', x, row, 14, ok ? edge : '#c1ab96')
        if (ok)
          hit(x - 46, row - 21, 92, 42, () => {
            pickerPage = next
            dirty = true
          })
      }
    }
  }
  let focus = 1
  function openRoute() {
    focus = level()
    go('routeMap')
  }
  function routeMap() {
    const y = panel('关卡地图', 514),
      u = me(),
      record = u.stars[mode],
      plan = course(mode, focus)
    const total = record.reduce((a, b) => a + b, 0)
    text(games[mode].name, 79, y + 80, 17)
    art.star(248, y + 79, 1.45)
    text(total + ' / 45', 291, y + 80, 15)
    for (let chapter = 0; chapter < 3; chapter++) {
      const row = y + 103 + chapter * 80
      const world = course(mode, chapter * 5 + 1).world
      text(['第一章', '第二章', '第三章'][chapter] + '  ' + world, 104, row, 13, muted)
      for (let j = 0; j < 5; j++) {
        const i = chapter * 5 + j,
          n = i + 1,
          x = 37 + j * 58
        const locked = n > u.max[mode],
          active = n === focus
        box(
          x,
          row + 13,
          52,
          50,
          8,
          locked ? '#ece4d7' : active ? theme[mode] : '#fffef5',
          active ? 2.5 : 1.2,
          active ? ink : '#ccb491',
        )
        text(n, x + 26, row + 29, 16, locked ? '#a99a89' : ink)
        if (locked) {
          box(x + 22, row + 42, 8, 7, 2, 'transparent', 1.7, '#b6a48f')
          box(x + 20, row + 45, 12, 9, 2, '#b6a48f')
        } else
          for (let k = 0; k < 3; k++) {
            c.save()
            if (record[i] <= k) c.globalAlpha = 0.17
            art.star(x + 13 + 13 * k, row + 48, 0.9)
            c.restore()
          }
        hit(x - 1, row + 10, 55, 56, () => {
          if (locked) {
            notify('先通过第 ' + (n - 1) + ' 关')
            return
          }
          focus = n
          dirty = true
        })
      }
    }
    box(33, y + 342, 294, 98, 13, '#ffeac3')
    text('第 ' + focus + ' 关  ·  ' + plan.name + (plan.finale ? '  ★' : ''), 180, y + 364, 17)
    text(plan.objective, 180, y + 390, 14)
    text(plan.hint, 180, y + 416, 12, muted)
    const start = (training: boolean) => {
      if (!training) {
        u.levels[mode] = focus
        save()
        track('level_select')
      }
      play(training, 0, focus)
    }
    btn(34, y + 454, 124, 40, '免费练习', () => start(true), cream, 15)
    btn(168, y + 454, 157, 40, '挑战第 ' + focus + ' 关', () => start(false), theme[mode], 15)
  }
  function changeLevel(dir: number) {
    const u = me(),
      next = level() + dir
    if (next < 1 || next > u.max[mode]) {
      notify(next < 1 ? '已经是第一关' : u.max[mode] === 15 ? '已到最后一关' : '通过当前关卡后解锁下一关')
      return
    }
    u.levels[mode] = next
    save()
    dirty = true
    track('level_select')
  }
  function collect(i: number) {
    if (practice || !Number.isInteger(i)) return
    const u = me(),
      first = !u.bag[i]
    u.bag[i]++
    if (first) {
      harvested++
      const n = unlocked()
      track('item_new', { item: i, count: n })
      let message = '新收藏 · ' + items[i] + '  ' + n + '/9'
      if (n % 3 === 0) {
        if (n === 3) u.coins += 50
        message = '集齐 ' + n + ' 种 · 获得' + rewards[n / 3 - 1]
        track('album_reward', { count: n, reward: rewards[n / 3 - 1] })
      }
      notify(message)
    }
    save()
  }
  const slot = (win: boolean) => (win ? 'RV05' : 'RV0' + (mode + 1))
  const hasAd = (k: string) => !!(p.demo || (p.slots && p.slots[k]))
  function eligible(win: boolean) {
    const u = me()
    return hasAd(slot(win)) && (win ? u.bonus < 3 : u.revives < 5 && Date.now() - (u.last || 0) >= 60000)
  }
  function expose(k: string) {
    track('ad_entry', { placement: k })
  }
  function startAd(k: string) {
    placement = k
    request = sessionId + '-ad-' + ++seq
    track('ad_click', { placement, request })
    track('ad_request', { placement, request })
    if (p.demo) adShown()
  }
  function adShown() {
    if (request) track('ad_show', { placement, request })
  }
  function finishAd(result: AdResult) {
    if (!request) return
    const u = me()
    updatePower()
    track('ad_close', { placement, request, result })
    if (result === 'earned') {
      if (placement === 'RV04') {
        u.power = Math.min(10, u.power + 3)
        if (u.power === 10) u.next = 0
        u.claims++
      } else if (placement === 'RV05') {
        u.coins += 20
        u.bonus++
      } else {
        u.revives++
        u.last = Date.now()
      }
      save()
      track('ad_reward', { placement, request, power: u.power, coins: u.coins })
    }
    request = ''
  }
  function home() {
    const u = me(),
      a = p.homeArt,
      b = p.gateArt,
      coffee = '#582817'
    const inset = Math.max(0, safe - 34),
      span = H - inset
    const Y = (v: number) => Math.round(inset + (v * span) / 1280)
    const rect = (x: number, y: number, w: number, h: number, f: string) => {
      c.fillStyle = f
      c.fillRect(x, y, w, h)
    }
    rect(0, 0, 360, H, '#fefaf3')
    for (let x = 5; x < 360; x += 10.5) for (let y = 5; y < H; y += 10.5) rect(x, y, 1, 1, '#ded6c8')
    const part = (
      x: number,
      y: number,
      w: number,
      h: number,
      cx = x + w / 2,
      cy = y + h / 2,
      width = w / 2,
      height = h / 2,
    ) => {
      if (!a || !a.width) return
      c.drawImage(a, x, y, w, h, cx / 2 - width / 2, Y(cy) - height / 2, width, height)
    }
    const tap = (x: number, y: number, w: number, h: number, fn: Action) =>
      hit((x - w / 2) / 2, Y(y) - h / 4, w / 2, h / 2, fn)
    c.imageSmoothingEnabled = true
    if (!a || !a.width) {
      text('像素口袋掌机', 180, H / 2, 23, coffee)
      return
    }
    part(15, 16, 81, 82)
    tap(55, 57, 96, 95, () => go('settings'))
    function meter(x: number, w: number, isHeart: boolean) {
      const y = Y(57),
        left = x + 12,
        right = x + w
      // The rim follows the pixel steps at both ends of the vertical edge.
      const bars = (inset: number, rows: number[][], col: string) => {
        for (const [half, cut] of rows) rect(left, y - half, right - left - inset - cut, half * 2, col)
      }
      bars(
        0,
        [
          [9.5, 5],
          [8, 3],
          [6, 1.5],
          [4, 0],
        ],
        coffee,
      )
      bars(
        2,
        [
          [7.5, 4],
          [6, 2],
          [4, 0],
        ],
        isHeart ? '#ffe9e6' : '#ffecbb',
      )
      if (isHeart) {
        const fraction = Math.min(1, Math.max(0, u.power / 10))
        const end = x + 24 + (right - 2 - x - 24) * fraction
        c.save()
        c.beginPath()
        c.rect(left, y - 6, end - left, 12)
        c.clip()
        if (fraction > 0)
          bars(
            2,
            [
              [6, 3],
              [4, 0],
            ],
            '#ffbfc1',
          )
        c.restore()
      }
      // Draw a complete icon over the bar so the rim never has a sprite seam.
      if (isHeart) {
        const row = (dy: number, h: number, l: number, r: number, col: string) =>
          rect(x + l, y + dy, r - l, h, col)
        for (const side of [0, 12]) {
          row(-11, 2, side + 4, side + 9, coffee)
          row(-9, 2, side + 2, side + 11, coffee)
          row(-9, 2, side + 4, side + 9, '#ffafb0')
        }
        row(-7, 7, 0, 25, coffee)
        row(-7, 7, 2, 23, '#ff969e')
        row(-7, 2, 9, 16, coffee)
        row(-5, 2, 11, 14, coffee)
        for (let i = 0; i < 6; i++) {
          row(i * 2, 2, i * 2, 25 - i * 2, coffee)
          if (i < 5) row(i * 2, 2, i * 2 + 3, 22 - i * 2, i === 4 ? '#ed626b' : '#ff9098')
        }
        row(-7, 2, 4, 9, '#ffcdce')
        row(-5, 3, 4, 7, '#fff5e8')
        row(-7, 2, 17, 21, '#ffc7c8')
      } else {
        const disk = (r: number, col: string) => {
          for (let j = -r; j < r; j++) {
            const half = Math.round(Math.sqrt(r * r - (j + 0.5) * (j + 0.5)))
            rect(x + 13 - half, y + j, half * 2, 1, col)
          }
        }
        disk(13, coffee)
        disk(11, '#f19a14')
        disk(10, '#ffdd55')
        disk(8, '#ffb514')
        for (const [dy, width] of [
          [-6, 2],
          [-4, 4],
          [-2, 12],
          [0, 8],
          [2, 8],
          [4, 10],
        ])
          rect(x + 13 - width / 2, y + dy, width, 2, '#fff9c6')
        rect(x + 11, y + 4, 4, 2, '#ffb514')
        rect(x + 6, y - 7, 3, 2, '#fff8d4')
      }
      const value = isHeart ? u.power + '/10' : String(u.coins)
      text(value, (x + 22 + right) / 2, y + 0.5, Math.min(13.5, 96 / value.length), coffee)
    }
    meter(56, 90, true)
    meter(155, 99, false)
    tap(202, 57, 196, 89, () => {
      resume = null
      go('power')
    })
    tap(409, 57, 214, 89, () => go('shop'))
    part(8, 120, 94, 96)
    part(10, 229, 90, 89)
    part(605, 123, 102, 91)
    part(605, 228, 102, 91)
    tap(55, 168, 105, 98, () => go('shop'))
    tap(55, 274, 108, 98, () => {
      tab = mode
      go('rank')
    })
    tap(656, 168, 114, 98, () => go('subscribe'))
    tap(656, 274, 114, 98, () => go('invite'))
    const ty = Y(354),
      cy = Y(640)
    if (!mode) part(160, 310, 401, 86)
    else {
      mini.spark(88, ty, 3, '#ffb525')
      mini.spark(274, ty, 3, '#ffb525')
      for (let i = 0; i < 4; i++) {
        const x = 181 + (i - 1.5) * 39
        text(games[mode].name[i], x, ty + 3, 35, theme[mode])
        text(games[mode].name[i], x, ty, 35, coffee, 1, coffee)
      }
    }
    part(77, 610, 42, 62)
    part(609, 610, 42, 62)
    for (const dir of [-1, 1]) tap(dir === 1 ? 628 : 97, 640, 108, 140, () => changeLevel(dir))
    const bob = store.still ? 0 : Math.round(Math.sin(t * 2.6) * 2)
    c.save()
    c.translate(0, bob)
    if (!mode) part(177, 449, 373, 380, 363, 640)
    else if (b && b.width) {
      c.drawImage(b, mode === 1 ? 62 : 527, 28, 410, 460, 95, cy - 96, 172, 193)
    } else art[mode === 1 ? 'rocket' : 'fish'](180, cy, 4)
    if (mode || level() !== 1) {
      box(132, cy + 35, 99, 30, 8, mode === 1 ? '#e0cfff' : mode === 2 ? '#c0fff4' : '#ffcf8e', 3, coffee)
      text('第 ' + level() + ' 关', 181, cy + 51, 19, coffee)
    }
    if (!store.still && mode) {
      mini.spark(127, cy - 72, 2.1 + Math.sin(t * 3) * 0.62, '#ffbe29')
      mini.spark(237, cy - 63, 1.8, '#ffbe29')
    }
    c.restore()
    const guide = course(mode, level())
    const myStars = u.stars[mode][level() - 1]
    const ly = Y(839)
    text(guide.name + '  ·  选关', 181, ly, 12.5, coffee, 3, '#fffaf2')
    if (myStars) for (let i = 0; i < myStars; i++) art.star(229 + i * 11, ly, 0.85)
    tap(362, 640, 375, 371, openRoute)
    tap(362, 839, 312, 64, openRoute)
    part(164, 874, 396, 129)
    tap(362, 938, 390, 126, () => play(false))
    part(572, 886, 108, 110)
    tap(626, 938, 119, 123, () => go('community'))
    const footer = Y(1170)
    mini.calico(45, footer - 9)
    text('角色', 45, footer + 22, 15, coffee)
    part(214, 1103, 104, 129)
    part(377, 1101, 127, 131)
    part(552, 1103, 132, 93)
    text('切换小游戏', 309, footer + 22, 13, coffee)
    if (unlocked() > (u.seen || 0)) box(149, footer - 29, 10, 10, 5, '#ff5852', 1.5, coffee)
    tap(90, 1170, 150, 140, costume)
    tap(266, 1170, 150, 140, () => {
      u.seen = unlocked()
      save()
      track('album_open')
      go('cards')
    })
    tap(441, 1170, 150, 140, () => {
      design = mode
      difficulty = 0
      go('creator')
    })
    tap(617, 1170, 150, 140, openPicker)
    c.drawImage(a, 0, 1233, 720, 47, 0, H - 23.5, 360, 23.5)
    c.imageSmoothingEnabled = false
  }
  function panel(label: string, h: number) {
    hits = []
    box(0, 0, 360, H, 0, 'rgba(26,18,53,.57)')
    const y = Math.max(4, Math.min(H - h - 7, Math.max(safe + 3, Math.round((H + safe - h) / 2))))
    plate(16, y, 328, h, 21, cream, '#99583e')
    box(21, y + 5, 318, 49, 16, '#ffe4a9')
    text(label, 180, y + 29, 21)
    box(297, y + 12, 33, 32, 10, '#ff876c', 2)
    text('×', 313.5, y + 27, 25, 'white', 2, '#982f31')
    hit(290, y + 4, 48, 48, back)
    return y
  }
  function back() {
    if (adBusy) return
    if (view === 'card') {
      go('cards')
      return
    }
    if (view === 'help' || view === 'stats') {
      go('settings')
      return
    }
    if (view === 'ad') {
      finishAd('skipped')
      go('power')
      return
    }
    if (view === 'players' && backPage === 'rank') {
      backPage = 'home'
      go('rank')
      return
    }
    if (game) {
      resume = null
      go('play')
      return
    }
    backPage = 'home'
    go('home')
  }
  function tabs(y: number, fn: (i: number) => void) {
    games.forEach((g, i) => {
      const x = 30 + i * 102
      btn(x, y, 96, 35, g.name, () => fn(i), tab === i ? g.color : '#fffdf5', 14)
    })
  }
  function face(i: number, x: number, y: number) {
    const u = store.players[i]
    box(x - 21, y - 21, 42, 42, 10, ['#a9e6ff', '#ffdea3', '#ceb6ff'][i], 1.8)
    portrait(x, y, 38, u.kind, u.suit)
  }
  function dress() {
    const y = panel('角色换装', 510),
      u = me()
    box(32, y + 65, 296, 139, 15, '#ffe7ce', 1.5)
    const step = store.still ? 0 : Math.sin(t * 4)
    hero(180, y + 133 + step * 3, 1.9, trial, look)
    art.spark(87, y + 108, 5, '#ffad26')
    art.spark(260, y + 151, 4, '#f89085')
    text(critters[trial] + ' · ' + suits[look] + '   /   三款游戏共用', 180, y + 221, 14)
    function option(
      x: number,
      cy: number,
      w: number,
      active: boolean,
      kind: number,
      suit: number,
      label: string,
      fn: Action,
    ) {
      box(x, cy, w, 73, 9, active ? '#ffe694' : '#fffdf7', active ? 2 : 1.3, active ? '#c55919' : '#d5b997')
      portrait(x + w / 2, cy + 23, 44, kind, suit)
      text(label, x + w / 2, cy + 58, 11.5)
      hit(x, cy, w, 75, fn)
    }
    for (let i = 0; i < 4; i++)
      option(33 + i * 75, y + 239, 69, trial === i, i, look, critters[i], () => {
        trial = i
        dirty = true
      })
    for (let i = 0; i < 6; i++)
      option(
        32 + i * 50,
        y + 331,
        46,
        look === i,
        trial,
        i,
        suitsOpen(i) ? suits[i] : [6, 9][i - 4] + '种',
        () => {
          if (!suitsOpen(i)) {
            notify('收藏 ' + [6, 9][i - 4] + ' 种道具后解锁')
            return
          }
          look = i
          dirty = true
        },
      )
    text('拾取时欢跳，挑战失败时眨眼', 180, y + 425, 13, muted)
    btn(44, y + 449, 272, 42, '保存穿搭', () => {
      u.kind = trial
      u.suit = look
      save()
      track('hero_save', { kind: trial, suit: look })
      go('home')
      notify('已换上' + suits[look] + '套装')
    })
  }
  function album() {
    const y = panel('收藏册', 512),
      u = me(),
      n = unlocked()
    text('已收集 ' + n + ' / 9 种 · 正式挑战拾取后点亮', 180, y + 79, 14)
    games.forEach((g, j) => {
      const cy = y + 103 + j * 91
      box(28, cy, 304, 83, 10, theme[j] + '55')
      text(g.name, 64, cy + 40, 13)
      for (let k = 0; k < 3; k++) {
        const i = j * 3 + k,
          x = 133 + k * 77
        box(x - 35, cy + 5, 70, 73, 8, '#fffef6')
        c.save()
        if (!u.bag[i]) c.globalAlpha = 0.32
        art.treasure(i, x, cy + 29, 30)
        c.restore()
        text(items[i] + (u.bag[i] ? ' ×' + u.bag[i] : ''), x, cy + 60, 11, u.bag[i] ? ink : muted)
        hit(x - 36, cy, 72, 83, () => {
          selected = i
          go('card')
        })
      }
    })
    text('集齐后自动发放', 180, y + 394, 14)
    rewards.forEach((r, i) => {
      const need = i * 3 + 3,
        x = 79 + 101 * i
      box(x - 46, y + 414, 92, 73, 9, n >= need ? '#b7ebcd' : '#ffe6b4', 1.3, '#d3aa73')
      text(need + ' 种', x, y + 429, 12)
      text(r, x, y + 450, 14)
      text(n >= need ? '已获得' : '还差 ' + (need - n) + ' 种', x, y + 472, 11, muted)
    })
  }
  function card() {
    const i = selected,
      d = Math.floor(i / 3),
      y = panel(items[i], 355)
    art.treasure(i, 180, y + 125, 79)
    text(games[d].name + ' · 已拾取 ' + me().bag[i] + ' 次', 180, y + 197, 17)
    text(['跳起接住果蔬', '拖动飞船接住道具', '点破对应的宝物泡泡'][d], 180, y + 231, 14, muted)
    btn(50, y + 282, 260, 44, '前往' + games[d].name, () => selectGame(d), theme[d])
  }
  function shop() {
    const y = panel('金币商店', 360),
      u = me()
    text('可用金币  ' + u.coins, 180, y + 86, 18)
    text('每次通关获得 20 金币', 180, y + 116, 14, muted)
    ;['桃粉', '晴蓝', '薄荷'].forEach((name, i) => {
      const x = 83 + i * 97,
        color = ['#ff9093', '#73caff', '#83dab4'][i],
        owned = u.colors.includes(i)
      box(x - 39, y + 149, 78, 66, 16, color, 2)
      art.star(x, y + 180, 3)
      text(name + '星光', x, y + 235, 14)
      btn(
        x - 42,
        y + 258,
        84,
        39,
        u.glow === i ? '已装备' : owned ? '装备' : '100 金币',
        () => {
          if (!owned) {
            if (u.coins < 100) {
              notify('金币不足，通关可获得金币')
              return
            }
            u.coins -= 100
            u.colors.push(i)
          }
          u.glow = i
          save()
          dirty = true
          notify('已装备' + name + '星光')
        },
        owned ? '#bdeed2' : yellow,
        13,
      )
    })
    text('星光效果会在主角拾取道具时出现', 180, y + 329, 12, muted)
  }
  function gift() {
    const sub = view === 'subscribe',
      y = panel(sub ? '订阅礼包' : '邀请礼包', 286)
    art.heart(180, y + 103, 5)
    text('活动暂未开放', 180, y + 156, 19)
    text(sub ? '订阅服务尚未接入' : '好友邀请服务尚未接入', 180, y + 188, 14, muted)
    btn(53, y + 215, 254, 41, '返回大厅', back)
  }
  function creator() {
    const y = panel('自建关卡', 395)
    text('选择小游戏', 180, y + 82, 15)
    games.forEach((g, i) =>
      btn(
        30 + 102 * i,
        y + 106,
        96,
        38,
        g.name,
        () => {
          design = i
          dirty = true
        },
        i === design ? theme[i] : cream,
        14,
      ),
    )
    text('设置通关目标', 180, y + 181, 15)
    goals(design).forEach((v, i) =>
      btn(
        30 + 102 * i,
        y + 205,
        96,
        38,
        v + ' 分',
        () => {
          difficulty = i
          dirty = true
        },
        i === difficulty ? yellow : cream,
        14,
      ),
    )
    text('保存在本机，三位玩家都能免费挑战', 180, y + 281, 13, muted)
    btn(43, y + 318, 274, 44, '保存到玩家关卡', () => {
      const score = goals(design)[difficulty]
      store.maps = store.maps.filter(
        (m) => m.player !== store.active || m.mode !== design || m.score !== score,
      )
      store.maps.unshift({ player: store.active, mode: design, score })
      store.maps = store.maps.slice(0, 5)
      save()
      go('community')
    })
  }
  function community() {
    const y = panel('玩家关卡', 480)
    text('最近 5 个本机关卡 · 免费练习，不计成绩', 180, y + 81, 13, muted)
    if (!store.maps.length) text('还没有关卡，先创建一个吧', 180, y + 232, 16)
    store.maps.forEach((m, i) => {
      const cy = y + 109 + 56 * i
      box(32, cy, 296, 47, 9, theme[m.mode] + '77')
      text(games[m.mode].name + ' · ' + m.score + ' 分', 108, cy + 23, 14)
      text(names[m.player], 208, cy + 23, 12)
      btn(
        246,
        cy + 5,
        73,
        34,
        '挑战',
        () => {
          mode = m.mode
          store.mode = mode
          save()
          play(true, m.score)
        },
        cream,
        13,
      )
    })
    btn(43, y + 413, 274, 43, '自建关卡', () => {
      design = mode
      difficulty = 0
      go('creator')
    })
  }
  function rank() {
    const y = panel('排行榜', 421)
    tabs(y + 69, (i) => {
      tab = i
      dirty = true
    })
    const rows = store.players
      .map((u, i) => ({ i, ...u.stats[tab] }))
      .filter((s) => s.rounds > 0)
      .sort((a, b) => b.best - a.best)
    text('本机玩家', 98, y + 131, 13, muted)
    text('最高分', 284, y + 131, 13, muted)
    if (!rows.length) {
      icon('cup', 180, y + 202, 62)
      text('完成一局正式挑战即可上榜', 180, y + 267, 15)
    }
    rows.forEach((s, j) => {
      const cy = y + 172 + j * 55
      box(32, cy - 25, 296, 50, 11, s.i === store.active ? '#ffe693' : '#f7e8cc')
      text(1 + rows.findIndex((v) => v.best === s.best), 55, cy, 20)
      face(s.i, 100, cy)
      text(names[s.i] + (s.i === store.active ? ' · 我' : ''), 176, cy, 15)
      text(s.best + ' 分', 280, cy, 16)
    })
    text('仅统计本机正式挑战，同分并列', 180, y + 331, 13, muted)
    btn(44, y + 358, 272, 42, '切换本机玩家', () => {
      backPage = 'rank'
      go('players')
    })
  }
  function gamesList() {
    const stats = view === 'stats',
      help = view === 'help',
      y = panel(stats ? '我的战绩' : help ? '玩法说明' : '选择游戏', 433)
    games.forEach((g, i) => {
      const cy = y + 117 + i * 99
      box(31, cy - 45, 298, 88, 12, '#fffdf6', 1.5, '#d8b988')
      c.drawImage(ch[i], 37, cy - 33, 91, 65)
      text(g.name, 223, cy - 21, 17)
      text(stats ? '最高 ' + me().stats[i].best + ' 分' : hint(i), 224, cy + 3, stats ? 15 : 11.2)
      text(
        stats
          ? '已完成 ' + me().stats[i].rounds + ' 局'
          : ['越过刺丛，并收够果蔬', '穿越陨石阵，并接住道具', '限时收集，达成最高连击'][i],
        224,
        cy + 23,
        12,
        muted,
      )
    })
    if (help) btn(46, y + 370, 268, 41, '返回设置', back)
    else if (stats) text(names[store.active] + ' · 仅记录正式挑战', 180, y + 391, 14)
  }
  function settings() {
    const y = panel('设置', 457)
    const items = [
      ['still', '主页动态效果'],
      ['vibrateOff', '操作震动'],
      ['hideHint', '开局玩法提示'],
    ] as const
    items.forEach(([key, label], i) => {
      const cy = y + 98 + i * 57
      text(label, 107, cy, 16)
      box(239, cy - 15, 65, 30, 15, store[key] ? '#c6b8ad' : '#5ed895', 2)
      box(store[key] ? 242 : 277, cy - 12, 24, 24, 12, cream, 1.4)
      text(store[key] ? '关' : '开', store[key] ? 283 : 258, cy, 12)
      hit(40, cy - 23, 280, 48, () => {
        store[key] = !store[key]
        save()
        dirty = true
        if (key === 'vibrateOff' && !store[key]) p.buzz()
      })
    })
    btn(45, y + 255, 270, 42, '玩法说明', () => go('help'), blue)
    btn(45, y + 314, 270, 42, '切换本机玩家', () => go('players'))
    btn(45, y + 373, 270, 42, '我的战绩', () => go('stats'), cream)
  }
  function players() {
    const y = panel('切换本机玩家', 354)
    names.forEach((n, i) => {
      const cy = y + 104 + i * 76
      box(32, cy - 31, 296, 62, 13, i === store.active ? '#ffe488' : '#fffcf3', 2)
      face(i, 73, cy)
      text(n, 149, cy, 17)
      text(i === store.active ? '使用中' : '切换', 271, cy, 14)
      hit(32, cy - 31, 296, 62, () => {
        store.active = i
        save()
        updatePower()
        backPage = 'home'
        go('home')
        notify('当前玩家 · ' + n)
      })
    })
    text('每位玩家的穿搭、收藏与战绩单独保存', 180, y + 313, 13, muted)
  }
  function power() {
    const y = panel('共享体力', 416),
      u = me()
    art.heart(131, y + 97, 3.4)
    text(u.power + ' / 10', 200, y + 98, 25)
    for (let i = 0; i < 10; i++)
      box(49 + i * 26.5, y + 130, 23, 24, 5, i < u.power ? '#56d79a' : '#e1d3c0', 1.5)
    const sec = Math.ceil((u.next - Date.now()) / 1000)
    const clock = (v: number) => ('0' + v).slice(-2)
    text(u.power ? '正式挑战每局消耗 1 格' : '体力不足，可以免费练习', 180, y + 183, 15)
    text(
      u.power === 10 ? '体力已满' : clock(Math.floor(sec / 60)) + ':' + clock(sec % 60) + ' 后恢复 1 格',
      180,
      y + 208,
      14,
      muted,
    )
    text('每 5 分钟恢复 1 格，离线也能恢复', 180, y + 233, 13, muted)
    if (u.power) {
      text('三种玩法共享，练习不计成绩', 180, y + 275, 14)
      btn(43, y + 335, 274, 48, resume ? '开始挑战 · 1 格' : '知道了', () => {
        if (resume) {
          const f = resume
          resume = null
          begin(f)
        } else back()
      })
    } else {
      if (hasAd('RV04') && u.claims < 3) {
        if (!powerShown) {
          expose('RV04')
          powerShown = true
        }
        btn(43, y + 260, 274, 45, (p.demo ? '模拟视频' : '看视频') + ' · 补充 3 格体力', () => {
          updatePower()
          if (!me().power) {
            startAd('RV04')
            if (p.demo) go('ad')
            else replenish()
          }
        })
      } else text(u.claims >= 3 ? '今日补充次数已用完' : '等待自然恢复或先练一局', 180, y + 280, 15)
      btn(
        43,
        y + 321,
        274,
        42,
        '免费练习 · 不计战绩',
        () => {
          if (resume) {
            const f = resume
            resume = null
            practice = true
            begin(f)
          } else play(true)
        },
        blue,
      )
      text('今日剩余补充次数 ' + (3 - u.claims) + '/3', 180, y + 390, 12, muted)
    }
    if (adBusy) {
      hits = []
      box(0, 0, 360, H, 0, '#33213ea8')
      text('正在加载视频…', 180, H / 2, 20, 'white')
    }
  }
  async function replenish() {
    if (adBusy || !request) return
    adBusy = true
    dirty = true
    let res: AdResult = 'error'
    try {
      res = p.demo ? 'earned' : await (p.slots?.RV04?.(adShown) ?? 'error')
    } catch {}
    adBusy = false
    finishAd(res)
    go('power')
    if (res === 'earned') {
      notify('体力已补充 +3')
    } else notify(res === 'skipped' ? '未看完，未领取' : '广告暂不可用')
  }
  function ad() {
    const y = panel('模拟激励视频', 262)
    text('仅供本地试玩，不播放真实广告', 180, y + 95, 14)
    btn(44, y + 126, 272, 44, '模拟看完 · 补充 3 格', replenish)
    btn(44, y + 188, 272, 42, '提前关闭', back, cream)
  }
  function begin(fn: Action) {
    updatePower()

    if (!practice && !me().power) {
      resume = fn
      go('power')
      return
    }
    if (!practice) {
      if (me().power === 10) me().next = Date.now() + POWER_INTERVAL_MS
      me().power--
      save()
    }
    round = sessionId + '-round-' + ++seq
    track('round_start', { power: me().power, target: custom || course(mode, currentLevel).objective })
    go('play')
    fn()
  }
  const stage = p.layer()
  stage.width = p.canvas.width
  stage.height = p.canvas.height
  let harvested = 0
  function play(training: boolean, score = 0, n = level()) {
    custom = score
    currentLevel = n
    round = ''
    practice = training
    resume = null
    harvested = 0
    const u = me(),
      sprite = p.layer()
    sprite.width = 64
    sprite.height = 70
    pocket(sprite.getContext('2d')!).hero(31, 35, 1.6, u.kind, u.suit)
    const hurt = p.layer()
    hurt.width = 64
    hurt.height = 70
    pocket(hurt.getContext('2d')!).hero(31, 35, 1.6, u.kind, u.suit, true)
    stage.width = p.canvas.width
    const id = mode
    go('play')
    game = mount(id, {
      canvas: stage,
      width: 360,
      height: H,
      top: Math.max(61, 53 + safe),
      hint: hint(id),
      layer: p.layer,
      frame: (f) => {
        queue = f
      },
      stats: () => u.stats[id],
      goal: () => custom,
      course: () => (custom ? null : course(id, currentLevel)),
      save: (s, won, score, continued, result) => {
        u.stats[id] = s
        if (won) {
          u.coins += 20
          u.stars[id][currentLevel - 1] = Math.max(u.stars[id][currentLevel - 1], result.stars)
          u.levels[id] = Math.min(15, currentLevel + 1)
          u.max[id] = Math.max(u.max[id], u.levels[id])
        }
        save()
        track('round_end', { won, score, continued, ...result, best: s.best, coins: u.coins })
      },
      next: () => currentLevel < 15,
      advance: () => {
        game?.stop()
        queue = null
        play(false)
      },
      collect,
      glow: ['#ff9093', '#73caff', '#83dab4'][u.glow ?? -1],
      practice: () => practice,
      begin,
      actor: (ct, x, y, h, blink) =>
        ct.drawImage(blink ? hurt : sprite, x - h * 0.457, y - h * 0.5, h * 0.914, h),
      eligible,
      expose: (win) => expose(slot(win)),
      requestAd: (win) => startAd(slot(win)),
      shownAd: adShown,
      finishAd,
      exit: leave,
      ad: (shown) => p.slots?.[placement]?.(shown) ?? Promise.resolve<AdResult>('error'),
      demo: p.demo,
    })
    if (store.hideHint || training) game.key('Enter')
  }
  function leave() {
    if (game) game.stop()
    game = null
    queue = null
    resume = null
    practice = false
    go('home')
    if (harvested) notify('收藏册新增 ' + harvested + ' 种道具')
  }
  function render() {
    hits = []
    if (game) {
      c.drawImage(stage, 0, 0, 360, H)
      const y = safe + 7
      box(9, y, 342, 39, 13, '#fff9ed', 2.2)
      portrait(33, y + 21, 32, me().kind, me().suit)
      text(critters[me().kind] + ' · ' + suits[me().suit], 107, y + 20, 13)
      text(games[mode].name + (practice ? ' · 练习' : ' · 第' + currentLevel + '关'), 238, y + 20, 13)
      box(311, y + 4, 34, 31, 10, '#ff9979', 1.8)
      text('×', 328, y + 18, 24)
      if (view === 'play' && !request) hit(303, y - 3, 54, 45, leave)
    } else home()
    const routes: Record<string, Action> = {
      routeMap,
      picker,
      shop,
      creator,
      community,
      subscribe: gift,
      invite: gift,
      dress,
      cards: album,
      card,
      settings,
      players,
      rank,
      help: gamesList,
      stats: gamesList,
      power,
      ad,
    }
    if (routes[view]) routes[view]()
    if (tip && tipEnd > Date.now()) {
      if (game && view === 'play') {
        box(12, safe + 10, 287, 33, 10, '#35253b')
        text(tip, 155, safe + 27, 13, '#fff8d6')
      } else {
        box(31, H * 0.61, 298, 41, 13, 'rgba(35,27,60,.96)')
        text(tip, 180, H * 0.61 + 21, 14, '#fff8d6')
      }
    }
    dirty = false
    p.present?.()
  }
  let prev = 0,
    clock = 0
  function frame() {
    const now = Date.now()
    if (now - clock > 500) {
      clock = now
      updatePower()
      if (view === 'power') dirty = true
    }
    if (tip && now > tipEnd) {
      tip = ''
      dirty = true
    }
    if (view === 'play' && queue) {
      const f = queue
      queue = null
      f()
      dirty = true
    }
    if (dirty || (!store.still && ['home', 'dress'].includes(view) && now - prev >= 80)) {
      prev = now
      t = now / 1000
      render()
    }
    p.frame(frame)
  }
  function touch(x: number, y: number, move = false) {
    if (adBusy || (game && game.busy())) return
    if (dirty) render()
    if (!move) {
      const item = hits
        .slice()
        .reverse()
        .find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)
      if (item) {
        if (!store.vibrateOff) p.buzz()
        item.fn()
        return
      }
    }
    if (game && view === 'play') game.touch(x, y, move)
  }
  updatePower()
  frame()
  return {
    touch,
    release() {
      if (game) game.release()
    },
    pause() {
      if (game) game.pause()
    },
    redraw() {
      dirty = true
    },
    key(k: string) {
      if (adBusy || request) return
      if (view === 'play') {
        game?.key(k)
        return
      }
      if (view === 'home') {
        if (k === 'ArrowLeft' || k === 'ArrowRight') changeLevel(k === 'ArrowLeft' ? -1 : 1)
        if (k === 'Enter' || k === ' ') play(false)
      } else if (k === 'Escape') back()
    },
  }
}
export default island
