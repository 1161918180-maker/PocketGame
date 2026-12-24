import type { Course } from './course'
import type { RunState, Item } from './types'
const games = [
  {
    name: '萝卜蹦蹦',
    color: '#ffda49',
    hint: '点击跳跃，躲开尖刺，收集果蔬',
    help: '空中再点一次可以二段跳',
    reward: '原地复活',
  },
  {
    name: '星球闪避',
    color: '#bca4ff',
    hint: '拖动飞船，躲避陨石，收集星际道具',
    help: '横向拖动，碰到陨石损失一颗心',
    reward: '补满生命',
  },
  {
    name: '泡泡渔场',
    color: '#54e8bf',
    hint: '戳破宝物泡泡，避开红色刺球',
    help: '限时 20 秒，连续命中有加分',
    reward: '加时 10 秒',
  },
]
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(v, b))
function session(id: number, h: number, top: number, rand = Math.random, route: Course | null = null) {
  const g: RunState = {
    id,
    h,
    top,
    phase: 'ready',
    score: 0,
    age: 0,
    used: false,
    items: [],
    effects: [],
    lives: 3,
    x: id === 0 ? 80 : 180,
    y: id === 0 ? h - 54 : h - 100,
    target: 180,
    z: 0,
    v: 0,
    jumps: 0,
    shield: 0,
    next: id === 2 ? 0 : 0.5,
    left: 20,
    combo: 0,
    flash: 0,
    scroll: 0,
    happy: 0,
    limit: 0,
    reason: '',
    press() {},
    revive() {},
    step() {},
    done: 0,
    sent: 0,
    picked: 0,
    peak: 0,
    mistakes: 0,
    stars: 0,
    won: false,
  }
  if (route) {
    g.limit = route.count
    g.next = id === 2 ? 0 : 0.36
    g.left = route.seconds
  }
  let serial = 0
  function loot(b: Item) {
    b.item = id * 3 + (serial++ % 3)
    g.items.push(b)
  }
  function collect(b: Item) {
    g.picked++
    if (g.onItem) g.onItem(b.item!)
    g.happy = 0.43
  }
  function points(x: number, y: number, n: number) {
    const actual = Math.max(-g.score, n)
    g.score += actual
    g.effects.push({ x, y, n: actual, time: 0.65, bad: n < 0 })
  }
  function moreFish(initial = false) {
    const size = 28 + Math.floor(rand() * 11)
    for (let i = 0; i < 22; i++) {
      const x = 43 + rand() * 274,
        y = initial ? top + 96 + rand() * (h - top - 196) : h + size
      if (g.items.some((t) => Math.hypot(x - t.x, y - t.y) < size + t.radius! + 12)) continue
      const bad = (!initial || g.items.length > 1) && rand() < 0.22
      const item = {
        x,
        y,
        radius: bad ? 26 : size,
        bad,
        speed: 82 + rand() * 54 + Math.min(50, g.age * 2),
        wave: rand() * 6,
      }
      if (bad) g.items.push(item)
      else loot(item)
      break
    }
  }
  if (id === 2 && !route) for (let i = 0; i < 5; i++) moreFish(true)
  g.press = (x, y) => {
    if (g.phase === 'ready') g.phase = 'play'
    if (g.phase !== 'play') return
    if (id === 0) {
      if (g.jumps < 2) {
        g.v = 545
        g.jumps++
      }
    } else if (id === 1) {
      g.target = clamp(x, 26, 334)
    } else {
      // Choose the visible top sprite before testing the larger touch margins.
      let index = -1
      for (let i = g.items.length - 1; i >= 0; i--) {
        const b = g.items[i],
          d = Math.hypot(b.x - x, b.y - y)
        if (d <= b.radius!) {
          index = i
          break
        }
        if (index < 0 && d <= b.radius! + 5) index = i
      }
      if (index < 0) return
      if (g.items[index].armor) {
        g.items[index].armor = false
        g.happy = 0.2
        return
      }
      const b = g.items.splice(index, 1)[0]
      if (b.bad) {
        g.mistakes++
        g.combo = 0
        g.flash = 0.18
        points(b.x, b.y, -5)
      } else {
        collect(b)
        g.combo++
        g.peak = Math.max(g.peak, g.combo)
        points(b.x, b.y, 2 + Math.min(5, Math.floor(g.combo / 3)))
      }
    }
  }
  g.revive = () => {
    if (g.phase !== 'end' || g.used || g.won) return
    g.used = true
    g.flash = 0
    g.reason = ''
    if (route && id !== 2) {
      g.sent = g.done
      // Extra attempts are only needed after completing the course short of pickups.
      const missing = Math.ceil((route.need - g.picked) / (id ? 1 : 3))
      if (missing > g.limit - g.done) g.limit = g.done + missing + 2
    }
    if (id === 2) g.left = 10
    else {
      g.lives = 3
      g.shield = 2
      g.items = []
      g.next = 0.65
      g.z = g.v = g.jumps = 0
    }
    g.phase = 'resume'
  }
  function run(dt: number) {
    const speed = route ? route.speed : Math.min(356, 205 + g.age * 4)
    g.scroll += speed * dt
    g.v -= 1390 * dt
    g.z += g.v * dt
    if (g.z <= 0) {
      g.z = g.v = g.jumps = 0
    }
    if (route) {
      if (g.next <= 0 && g.sent < g.limit) route.spawn(g, loot)
    } else if (g.next <= 0) {
      const bad = rand() < 0.72
      if (bad) g.items.push({ x: 400, y: g.y - 15, bad: true })
      for (let i = -1; i <= 1; i++)
        loot({ x: 400 + i * 38, y: g.y - (bad ? 113 : 58) + (i ? 14 : 0), bad: false })
      g.next = (294 + rand() * 98) / speed
    }
    for (const b of g.items) {
      b.x -= speed * dt
      if (b.marker) {
        if (b.x <= g.x) {
          g.done++
          b.gone = true
        }
        continue
      }
      if (b.bad) {
        if (Math.abs(b.x - g.x) < 27 && g.z < 25 && g.shield <= 0) {
          g.mistakes++
          g.phase = 'end'
          return
        }
        if (!b.pass && b.x < g.x - 27) {
          b.pass = true
          points(g.x, g.y - 72 - g.z, 3)
        }
      } else if (Math.abs(b.x - g.x) < 25 && Math.abs(b.y - (g.y - g.z - 26)) < 35) {
        b.gone = true
        collect(b)
        points(b.x, b.y, 1)
      }
      if (b.x < -36) b.gone = true
    }
  }
  function fly(dt: number) {
    g.x += clamp(g.target - g.x, -620 * dt, 620 * dt)
    if (route) {
      if (g.next <= 0 && g.sent < g.limit) route.spawn(g, loot)
    } else if (g.next <= 0) {
      const free = Math.floor(rand() * 5)
      for (let i = 0; i < 5; i++) {
        if (i !== free && rand() < Math.min(0.78, 0.4 + g.age * 0.013))
          g.items.push({ x: 36 + i * 72, y: -20, bad: true })
      }
      loot({ x: 36 + free * 72, y: -20, bad: false })
      g.next = Math.max(0.61, 1.02 - 0.013 * g.age)
    }
    for (const b of g.items) {
      b.y += dt * (route ? route.speed : Math.min(375, 176 + g.age * 6))
      if (b.marker) {
        if (b.y >= g.y) {
          g.done++
          b.gone = true
        }
        continue
      }
      if (Math.hypot(g.x - b.x, g.y - b.y) < (b.bad ? 33 : 38)) {
        b.gone = true
        if (!b.bad) {
          collect(b)
          points(b.x, b.y, 5)
        } else if (g.shield <= 0) {
          g.mistakes++
          g.flash = 0.2
          g.shield = 1.4
          if (--g.lives === 0) {
            g.phase = 'end'
            return
          }
        }
      }
      if (b.y > h + 28) b.gone = true
    }
    if (Math.floor(g.age) !== Math.floor(g.age - dt)) g.score++
  }
  function fish(dt: number) {
    g.left = Math.max(0, g.left - dt)
    if (!g.left) {
      g.phase = 'end'
      return
    }
    if (g.next <= 0) {
      if (route) route.bubble(g, loot)
      else {
        moreFish()
        g.next = 0.35
      }
    }
    for (const b of g.items) {
      b.y -= b.speed! * dt
      b.x = route
        ? b.home! + Math.sin(b.wave! + g.age * 2) * (4 + route.chapter * 3)
        : clamp(b.x + Math.cos(b.wave! + g.age * 2) * dt * 16, b.radius! + 3, 357 - b.radius!)
      if (b.y < top + (route ? 99 : 52)) {
        if (!b.bad) {
          g.combo = 0
          g.mistakes++
        }
        b.gone = true
      }
    }
  }
  g.step = (dt) => {
    if (g.phase !== 'play') return
    g.happy = Math.max(0, (g.happy || 0) - dt)
    g.age += dt
    g.next -= dt
    g.flash = Math.max(0, g.flash - dt)
    g.shield = Math.max(0, g.shield - dt)
    if (id === 0) run(dt)
    else if (id === 1) fly(dt)
    else fish(dt)
    if (route) route.check(g)
    g.items = g.items.filter((t) => !t.gone)
    g.effects = g.effects.filter((t) => (t.time -= dt) > 0)
  }
  return g
}
export { games, session }
