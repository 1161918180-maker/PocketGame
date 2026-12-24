import type { GameHost, Action, AdResult } from './types'
import artist from './art'
import { games, session } from './play'
function mount(id: number, p: GameHost) {
  const info = games[id],
    c = p.canvas.getContext('2d')!,
    art = artist(c),
    ink = '#181930'
  const h = Math.ceil((360 * p.height) / p.width),
    top = p.top || 16,
    scale = p.canvas.width / 360
  const route = p.course && p.course()
  const startSession = () => session(id, h, top, Math.random, route)
  let g = startSession(),
    stats = p.stats(),
    buttons: { x: number; y: number; w: number; h: number; action: Action }[] = [],
    closed = false,
    now = 0,
    last = 0,
    drag = false
  let note = '',
    started = false,
    dirty = true,
    prevFrame = 0,
    lockUntil = 0
  let shown = false,
    bonus = false,
    won = false,
    goal = 0
  function bind() {
    goal = p.goal ? p.goal() : 0
    won = false
    bonus = false
    shown = false
    note = ''
    g.onItem = p.collect
  }
  bind()
  const bg = p.layer()
  bg.width = 180
  bg.height = Math.ceil(h / 2)
  const painter = artist(bg.getContext('2d')!)
  ;[painter.meadow, painter.galaxy, painter.ocean][id](bg.width, bg.height)
  // Cache only the active game's sprites on one small transparent canvas.
  const atlas = p.layer()
  atlas.width = 3 * 40
  atlas.height = 40
  const cached = artist(atlas.getContext('2d')!)
  const names = (
    [
      ['bunny', 'spike', 'carrot'],
      ['rock', 'star', 'rocket'],
      ['mine', 'bubble'],
    ] as const
  )[id]
  names.forEach((name, i) => {
    cached[name](20 + i * 40, 20)
    art[name] = (x: number, y: number, s = 1) =>
      c.drawImage(atlas, i * 40, 0, 40, 40, Math.round(x - 20 * s), Math.round(y - 20 * s), 40 * s, 40 * s)
  })
  c.scale(scale, p.canvas.height / h)
  c.imageSmoothingEnabled = false
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function box(x: number, y: number, w: number, height: number, radius: number, color: string, border = 0) {
    const a = x + w,
      b = y + height,
      k = radius
    c.beginPath()
    c.moveTo(x + k, y)
    c.lineTo(a - k, y)
    c.quadraticCurveTo(a, y, a, y + k)
    c.lineTo(a, b - k)
    c.quadraticCurveTo(a, b, a - k, b)
    c.lineTo(x + k, b)
    c.quadraticCurveTo(x, b, x, b - k)
    c.lineTo(x, y + k)
    c.quadraticCurveTo(x, y, x + k, y)
    c.closePath()
    c.fillStyle = color
    c.fill()
    if (border) {
      c.lineWidth = border
      c.strokeStyle = ink
      c.stroke()
    }
  }
  function label(s: string | number, x: number, y: number, size = 16, color = ink, bold = true) {
    c.font = (bold ? 'bold ' : '') + size + 'px "Microsoft YaHei",sans-serif'
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.fillStyle = color
    c.fillText(String(s), x, y)
  }
  function button(s: string, y: number, action: Action, color = info.color) {
    box(55, y + 3, 250, 46, 12, ink, 2)
    box(55, y, 250, 46, 12, color, 2.5)
    label(s, 180, y + 23, 16)
    buttons.push({ x: 55, y, w: 250, h: 49, action })
  }
  function objectives() {
    if (!route) return
    const done = id === 2 ? g.picked : g.done
    const second = id === 2 ? g.peak : g.picked
    const phase = Math.min(3, 1 + Math.floor((done * 3) / route.count))
    const col = ['#ffbd47', '#b9a5ff', '#58d6cd'][id]
    box(10, top, 284, 67, 12, '#fffaf0', 2)
    label(route.name, 56, top + 17, 14)
    label('阶段 ' + phase + '/3', 137, top + 17, 12, '#825741')
    if (id === 1) for (let i = 0; i < g.lives; i++) art.heart(210 + i * 25, top + 17, 1.7)
    else
      label(
        id === 0 ? g.score + ' 分' : Math.ceil(g.left) + ' 秒  ' + g.combo + ' 连击',
        232,
        top + 17,
        13,
        g.left < 6 ? '#bd3b3b' : ink,
      )
    for (let i = 0; i < 3; i++) {
      const x = 22 + i * 88
      const f = Math.min(1, Math.max(0, (done * 3) / route.count - i))
      rect(x, top + 30, 84, 7, '#e6dbce')
      if (f) rect(x, top + 30, f * 84, 7, col)
    }
    label(
      ['刺丛', '陨石阵', '泡泡'][id] + '  ' + Math.min(done, route.count) + ' / ' + route.count,
      80,
      top + 52,
      14,
    )
    label(
      ['果蔬', '道具', '最高连击'][id] + '  ' + second + ' / ' + route.need,
      222,
      top + 52,
      14,
      second >= route.need ? '#187858' : '#814333',
    )
    if (id !== 0) {
      box(301, top + 47, 49, 20, 6, '#251f3c')
      label(g.score + ' 分', 325, top + 57, 11, '#fff')
    }
  }
  function hud() {
    if (route) objectives()
    else {
      box(14, top, 118, 42, 13, '#fffdf8', 2.5)
      label(goal ? '目标 ' + goal : '得分', 45, top + 21, 13)
      label(g.score, 92, top + 20, 20)
      if (id === 1) for (let i = 0; i < g.lives; i++) art.heart(161 + i * 27, top + 21, 2)
      if (id === 2) {
        box(141, top, 82, 42, 13, g.left <= 5 ? '#ff9086' : '#fffdf8', 2.5)
        label(Math.ceil(g.left) + ' 秒', 182, top + 21, 17)
        if (g.combo >= 3) label(g.combo + ' 连击', 266, top + 22, 14)
      }
    }
    if (g.phase === 'play') {
      box(304, top, 42, 42, 13, '#fffdf8', 2.5)
      rect(318, top + 13, 5, 16, ink)
      rect(327, top + 13, 5, 16, ink)
      buttons.push({ x: 300, y: top - 3, w: 50, h: 48, action: pause })
    }
  }
  function actor(x: number, y: number, size: number) {
    const pulse = Math.sin(((g.happy || 0) / 0.43) * Math.PI)
    p.actor?.(
      c,
      x + (g.flash ? Math.sin(g.flash * 100) * 3 : 0),
      y - 4 * pulse,
      size * (1 + 0.09 * pulse),
      !!g.flash,
    )
    if (pulse > 0.2) art.spark(x + size * 0.43, y - size * 0.45, 4, p.glow || '#fff67b')
  }
  function scene() {
    c.drawImage(bg, 0, 0, 360, h)
    const t = now / 1000
    if (id === 0) {
      rect(0, h - 55, 360, 55, ink)
      rect(0, h - 52, 360, 52, '#a3593e')
      rect(0, h - 52, 360, 15, '#4eba42')
      rect(0, h - 52, 360, 6, '#beff58')
      for (let i = -1; i < 16; i++) {
        const x = Math.floor(i * 24 - (g.scroll % 24))
        rect(x, h - 46, 10, 5, '#95e836')
        rect(x + 8, h - 38, 10, 7, '#7fd239')
        rect(x + 4, h - 24, 8, 6, '#d78b4b')
        rect(x + 14, h - 10, 6, 5, '#703c47')
      }
      for (const b of g.items) {
        if (b.marker) continue
        if (p.collect && !b.bad) art.treasure(b.item!, b.x, b.y, 26)
        else (b.bad ? art.spike : art.carrot)(b.x, b.y, b.bad ? 2.4 : 2)
      }
      if (g.phase === 'ready') {
        art.carrot(189, h - 145, 2.1)
        art.carrot(234, h - 159, 2.1)
        art.spike(230, h - 69, 2.4)
      }
      rect(g.x - 20, g.y + 3, 40, 4, '#348647')
      const ry = g.y - 30 - g.z - (g.z === 0 ? Math.abs(Math.sin(t * 10)) * 4 : 0)
      if (p.actor) actor(g.x, ry, 60)
      else art.bunny(g.x, ry, 2)
    } else if (id === 1) {
      for (let i = 0; i < 22; i++) rect((i * 79) % 360, (i * 43 + g.age * 120) % h, 2, 7, '#ffffff73')
      for (const b of g.items) {
        if (b.marker) continue
        if (p.collect && !b.bad) art.treasure(b.item!, b.x, b.y, 30)
        else (b.bad ? art.rock : art.star)(b.x, b.y, b.bad ? 3 : 2.6)
      }
      if (g.phase === 'ready') {
        art.rock(66, h - 162, 3.3)
        art.star(258, h - 192, 2.3)
      }
      c.save()
      c.translate(g.x, g.y)
      c.rotate(-Math.PI / 4 + Math.max(-0.24, Math.min(0.24, (g.target - g.x) * 0.007)))
      art.fire(-23, 23, 1.6 + 0.3 * Math.sin(t * 29))
      art.rocket(0, 0, 1.85)
      c.restore()
      if (p.actor) actor(g.x, g.y - 10, 45)
    } else {
      for (const b of g.items) {
        const size = b.radius! * (1 + 0.025 * Math.sin(t * 4 + b.wave!))
        if (b.bad) art.mine(b.x, b.y, size / 7)
        else if (p.actor) {
          c.beginPath()
          c.arc(b.x, b.y, size, 0, Math.PI * 2)
          c.fillStyle = '#76ecff'
          c.fill()
          c.lineWidth = 3
          c.strokeStyle = '#d5ffff'
          c.stroke()
          art.treasure(b.item!, b.x, b.y, size * 1.44)
          if (b.armor) {
            c.beginPath()
            c.arc(b.x, b.y, size - 3, 0, Math.PI * 2)
            c.lineWidth = 4
            c.strokeStyle = '#ffc636'
            c.stroke()
            box(b.x + size - 15, b.y - size, 18, 18, 8, '#ffda54', 1)
            label('2', b.x + size - 6, b.y - size + 9, 12)
          }
          rect(b.x - size * 0.69, b.y - size * 0.68, 6, 6, '#fff')
        } else art.bubble(b.x, b.y, size / 15)
      }
    }
    if (id === 2 && p.actor) {
      const lastHit = g.effects[g.effects.length - 1]
      const px = lastHit ? Math.max(30, Math.min(330, lastHit.x)) : 180 + Math.sin(t * 2) * 40
      if (lastHit && lastHit.time > 0.32) {
        const reach = (lastHit.time - 0.32) / 0.33
        for (let k = 1; k < 7; k++)
          art.spark(px + Math.sin(k) * 4, top + 91 + ((lastHit.y - top - 91) * k * reach) / 7, 2, '#fffee3')
      }
      actor(px, top + (route ? 91 : 68), 44)
    }
    if (g.shield > 0) {
      c.beginPath()
      c.arc(g.x, g.y - g.z - (id === 0 ? 29 : 0), 40, 0, Math.PI * 2)
      c.lineWidth = 3
      c.strokeStyle = '#aaffff'
      c.stroke()
    }
    for (const e of g.effects) {
      const q = 1 - e.time / 0.65,
        col = e.bad ? '#ff8483' : '#fff991'
      for (let j = 0; j < 5; j++)
        art.spark(e.x + Math.sin(j * 1.257) * q * 47, e.y + Math.cos(j * 1.257) * q * 47, 2, col)
      label((e.n > 0 ? '+' : '') + e.n, e.x, e.y - 18 - q * 44, 21, ink)
      label((e.n > 0 ? '+' : '') + e.n, e.x, e.y - 20 - q * 44, 20, col)
    }
    if (g.flash) rect(0, 0, 360, h, 'rgba(255,72,81,.25)')
  }
  function draw() {
    dirty = false
    buttons = []
    scene()
    const state = g.phase
    if (state === 'play') {
      hud()
      return
    }
    const center = Math.max(top + 148, Math.round(h * 0.465))
    if (state === 'ready' || state === 'resume') {
      const y = center - 105
      rect(0, 0, 360, h, 'rgba(20,16,55,.16)')
      if (route) {
        const base = y - 51
        box(25, base + 5, 310, 253, 17, ink)
        box(25, base, 310, 253, 17, '#fffaf1', 3)
        box(43, base + 14, 274, 31, 9, info.color)
        label(
          route.world + '   /   第 ' + route.n + ' 关' + (route.finale ? ' · 章末' : ''),
          180,
          base + 30,
          14,
        )
        label(state === 'ready' ? route.name : '继续挑战', 180, base + 68, 24)
        label(route.objective, 180, base + 100, 15)
        label(route.hint, 180, base + 127, 13, '#6c443a')
        const extra =
          id === 2
            ? '连击达到 ' + Math.ceil(route.need * 1.4)
            : '收集 ' + Math.ceil(route.count * (id === 0 ? 2.5 : 0.9)) + ' 个'
        label(
          state === 'ready' ? '三星目标 · 无失误，' + extra : info.reward + ' · 保留本局进度',
          180,
          base + 158,
          13,
          '#8c5520',
        )
      } else {
        box(27, y + 5, 306, 200, 19, ink)
        box(27, y, 306, 200, 19, '#fffdf7', 3)
        label(state === 'ready' ? info.name : '奖励已领取', 180, y + 36, 24)
        if (goal) label('目标 ' + goal + ' 分', 180, y + 61, 14, '#955137')
        label(p.hint || info.hint, 180, y + 86, 15)
        label(state === 'ready' ? info.help : '准备好后再继续', 180, y + 108, 14, '#545571', false)
      }
      button(state === 'ready' ? (p.begin ? '开始挑战 · 1 格' : '开始挑战') : '继续游戏', y + 134, () => {
        const start = () => {
          g.phase = 'play'
          dirty = true
          last = Date.now()
        }
        if (state === 'ready' && p.begin) p.begin(start)
        else start()
      })
      if (p.begin && state === 'ready') {
        box(113, y + 226, 134, 38, 12, '#fffdf6', 2)
        label('返回大厅', 180, y + 245, 15)
        buttons.push({ x: 109, y: y + 222, w: 142, h: 46, action: p.exit! })
      }
      return
    }
    rect(0, 0, 360, h, 'rgba(13,14,44,.53)')
    const paused = state === 'pause',
      waiting = state === 'ad',
      demo = state === 'demo'
    const training = p.practice && p.practice()
    const available = p.eligible ? p.eligible(won) : p.demo || p.ad
    const canGet = waiting || demo || (!paused && !training && !bonus && !g.used && available)
    if (canGet && !shown) {
      if (p.expose) p.expose(won)
      shown = true
    }
    const y = center - (canGet ? 146 : 116),
      high = canGet ? 307 : 248
    const lift = route && !waiting && !demo ? 39 : 0
    box(26, y + 5 - lift, 308, high + lift, 20, ink)
    box(26, y - lift, 308, high + lift, 20, '#fffdf7', 3)
    if (demo || waiting) {
      label(demo ? '模拟激励视频' : '正在请求广告', 180, y + 59, 24)
      label(demo ? '仅供试玩，不展示真实广告' : '请稍候…', 180, y + 103, 15)
      if (demo) {
        button('模拟看完 · ' + (won ? '金币 +20' : info.reward), y + 148, () => reward('earned'))
        button('提前关闭', y + 210, () => reward('skipped'), '#ffffff')
      }
      return
    }
    if (route) {
      label('第 ' + route.n + ' 关  ·  ' + route.name, 180, y - 15, 14, '#815143')
      const title = paused
        ? '游戏暂停'
        : won
          ? route.n === 15
            ? '全章通关'
            : route.finale
              ? '章节通关'
              : '挑战成功'
          : '挑战未完成'
      label(title, 181, y + 15, 23)
      if (won)
        for (let i = 0; i < 3; i++) {
          c.save()
          if (i >= g.stars) c.globalAlpha = 0.2
          art.star(148 + i * 32, y + 48, 2.1)
          c.restore()
        }
      else label(paused ? route.objective : g.reason, 183, y + 49, 13, '#924122')
    } else
      label(paused ? '游戏暂停' : won ? '挑战成功！' : id === 2 ? '时间到！' : '本局结束', 180, y + 37, 24)
    if (p.actor) p.actor(c, route ? 62 : 78, y + (route ? 12 : 49), route ? 42 : 49, !paused && !won)
    if (route) {
      const progress =
        id === 2
          ? '收集 ' + g.picked + ' 个   ·   最高 ' + g.peak + ' 连击'
          : '通过 ' +
            Math.min(g.done, route.count) +
            ' / ' +
            route.count +
            '   ·   收集 ' +
            g.picked +
            ' / ' +
            route.need
      label(g.score + ' 分', 180, y + 77, 22)
      label(progress, 180, y + 99, 12, '#674e3f')
    } else label(g.score + ' 分', 180, y + 83, 32)
    label(
      training
        ? '练习模式 · 不计战绩'
        : note || (won ? '过关奖励  +20 金币' : '最高纪录  ' + stats.best + ' 分'),
      180,
      y + 119,
      14,
      note ? '#b43557' : '#565877',
    )
    const advance = won && !training && p.next && p.next()
    const restart = () => (advance ? p.advance?.() : p.begin ? p.begin(() => reset()) : reset())
    const forward = route && route.finale ? '进入下一章' : '下一关'
    button(
      paused
        ? '继续游戏'
        : training
          ? '再练一局'
          : advance
            ? forward
            : p.begin
              ? won
                ? '重玩本关 · 1 格'
                : '重试本关 · 1 格'
              : '再来一局',
      y + 141,
      () => {
        if (paused) g.phase = 'play'
        else restart()
      },
    )
    if (canGet)
      button(
        (p.demo ? '模拟广告' : '看广告') + ' · ' + (won ? '额外 20 金币' : info.reward),
        y + 201,
        showAd,
        '#fff',
      )
    const by = y + high - 27
    label(paused && !p.begin ? '重新开始' : p.exit ? '返回大厅' : '返回首页', 180, by, 15)
    buttons.push({
      x: 62,
      y: by - 20,
      w: 236,
      h: 40,
      action: () => {
        if (paused && !p.begin) reset()
        else if (p.exit) p.exit()
        else reset(true)
      },
    })
  }
  function reward(result: AdResult) {
    if (closed || !['demo', 'ad'].includes(g.phase)) return
    g.phase = 'end'
    if (p.finishAd) p.finishAd(result, won)
    if (result === 'earned') {
      if (won) {
        bonus = true
        note = '本关共获得 40 金币'
      } else {
        note = ''
        g.revive()
      }
    } else note = result === 'skipped' ? '未看完，未领取奖励' : '广告暂不可用，请稍后重试'
    dirty = true
  }
  function showAd() {
    if (p.eligible && !p.eligible(won)) {
      dirty = true
      return
    }
    if (p.requestAd) p.requestAd(won)
    if (p.demo) g.phase = 'demo'
    else if (p.ad) {
      g.phase = 'ad'
      p.ad(p.shownAd).then(reward, () => reward('error'))
    }
  }
  function reset(ready = false) {
    note = ''
    started = false
    drag = false
    g = startSession()
    bind()
    if (!ready) g.phase = 'play'
    dirty = true
  }
  function pause() {
    drag = false
    if (g.phase === 'play') {
      g.phase = 'pause'
      dirty = true
    }
  }
  function touch(x: number, y: number, move = false) {
    if (closed || Date.now() < lockUntil) return
    if (move) {
      if (drag && id === 1 && g.phase === 'play') g.press(x, y)
      return
    }
    if (dirty) draw()
    const hit = buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)
    if (hit) {
      hit.action()
      dirty = true
      drag = false
      return
    }
    if (g.phase === 'play') {
      drag = true
      g.press(x, y)
    }
  }
  function frame() {
    if (closed) return
    now = Date.now()
    if (!last) last = now
    let dt = Math.min(0.08, Math.max(0, (now - last) / 1000))
    last = now
    if (g.phase === 'play') {
      while (dt > 0) {
        if (goal && g.score >= goal) {
          won = true
          g.phase = 'end'
          break
        }
        const tick = Math.min(dt, 1 / 90)
        g.step(tick)
        dt -= tick
        if (goal && g.score >= goal) {
          won = true
          g.phase = 'end'
          break
        }
      }
      if (g.phase === 'end') {
        if (route) won = g.won
        lockUntil = now + 350
        if (!p.practice || !p.practice()) {
          stats = { best: Math.max(g.score, stats.best), rounds: stats.rounds + (started ? 0 : 1) }
          started = true
          p.save(stats, won, g.score, g.used, {
            stars: g.stars,
            picked: g.picked,
            done: g.done,
            peak: g.peak,
            mistakes: g.mistakes,
            elapsed: Math.round(g.age),
            reason: g.reason || '',
          })
        }
      }
      dirty = true
    }
    if (
      !dirty &&
      g.phase === 'end' &&
      !shown &&
      !g.used &&
      !bonus &&
      p.eligible &&
      p.eligible(won) &&
      !p.practice?.()
    )
      dirty = true
    if (dirty || (g.phase === 'ready' && now - prevFrame > 60)) {
      draw()
      prevFrame = now
    }
    p.frame(frame)
  }
  frame()
  return {
    touch,
    pause,
    busy() {
      return g.phase === 'ad'
    },
    release() {
      drag = false
    },
    stop() {
      closed = true
    },
    key(key: string) {
      if (key === 'Escape' || key === 'p') {
        if (g.phase === 'pause') {
          g.phase = 'play'
          dirty = true
        } else pause()
      } else if (key === ' ' || key === 'Enter') {
        if (['ready', 'pause', 'resume', 'end'].includes(g.phase)) {
          if (dirty) draw()
          const b = buttons[0]
          if (b) {
            b.action()
            dirty = true
          }
        } else if (id === 0) g.press(0, 0)
      } else if (id === 1 && g.phase === 'play' && ['ArrowLeft', 'ArrowRight'].includes(key)) {
        g.press(g.target + (key === 'ArrowLeft' ? -60 : 60), 0)
      }
    },
  }
}
export default mount
