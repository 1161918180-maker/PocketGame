import { worlds, names, count as counts, need as requirements, patterns, lanes } from './levels'
import type { RunState, Loot } from './types'
// Each route uses a fixed, replayable pattern. Scores still drive the local leaderboard.
function course(id: number, n: number) {
  const chapter = Math.floor((n - 1) / 5),
    finale = n % 5 === 0
  const count = counts[id][n - 1],
    need = requirements[id][n - 1]
  const seconds = 25 + chapter * 3 + (finale ? 3 : 0)
  const high = id === 0 && chapter > 0
  const words = ['组尖刺', '波陨石', '个泡泡']
  const objective =
    id === 2
      ? seconds + ' 秒内收集 ' + count + ' 个，最高连击 ≥ ' + need
      : '通过 ' + count + ' ' + words[id] + '，收集 ' + need + ' 个' + (id ? '道具' : '果蔬')
  const hint =
    id === 0
      ? high
        ? '高处果蔬需要二段跳，长刺丛要提前起跳'
        : '点按跳跃，沿着果蔬弧线越过尖刺'
      : id === 1
        ? '拖动飞船跟随道具，保住至少一颗心'
        : n >= 7
          ? '金环泡泡点两次，漏掉宝物或碰刺会断连'
          : '点击宝物泡泡，漏掉宝物或碰刺会断连'
  const speed = id === 0 ? 214 + 8 * n : 180 + 10 * n
  // Packs are spaced by time, so later levels remain jumpable at higher speed.
  const route = lanes[chapter]
  function spawn(g: RunState, loot: Loot) {
    const i = g.sent++
    const phase = Math.min(2, Math.floor((i * 3) / count))
    const offset = (i + n) % 5
    if (id === 0) {
      const pack = patterns[n - 1]
      const size = Number(pack[i % pack.length])
      const gap = (size - 1) * 39
      const tall = high && (i + n) % [4, 4, 3][chapter] === 0
      for (let j = 0; j < size; j++) g.items.push({ x: 400 + j * 39, y: g.y - 15, bad: true })
      for (let j = -1; j <= 1; j++)
        loot({ x: 400 + gap / 2 + j * 39, y: g.y - (tall ? 200 : 128) + Math.abs(j) * 17, bad: false })
      g.items.push({ marker: true, y: 0, bad: false, x: 400 + gap + 42 })
      g.next =
        1.54 - 0.032 * n - 0.044 * phase + (tall ? 0.26 : 0) + (offset === 0 ? 0.18 : 0) + (size - 1) * 0.048
    } else {
      const lane = route[(i + n - 1) % route.length]
      const free = n % 2 ? lane : 4 - lane
      const full = phase === 2 || chapter === 2 || i % 3 === 2
      for (let j = 0; j < 5; j++) {
        const x = 36 + j * 72
        if (j === free) loot({ x, y: -20, bad: false })
        else if (full || Math.abs(j - free) === 1 || (i + j) % 3 === 0) g.items.push({ x, y: -20, bad: true })
      }
      g.items.push({ marker: true, x: 0, bad: false, y: -61 })
      g.next = 1.14 - 0.027 * n - 0.046 * phase + (offset === 1 ? 0.13 : 0)
    }
  }
  function bubble(g: RunState, loot: Loot) {
    const index = g.sent++,
      phase = Math.min(2, Math.floor((g.age / seconds) * 3))
    // Non-adjacent spawn lanes leave room for the next bubble and its touch area.
    const lane = (index * 2 + Math.floor(index / 5) * 2 + n) % 5
    const bad = index % [6, 5, 4][chapter] === 3
    const size = bad ? 23 : 32 - chapter * 3
    const x = 36 + lane * 72
    const item = {
      x,
      home: x,
      y: g.h + size,
      radius: size,
      bad,
      speed: (g.h - g.top - 90) / (4.1 - 0.105 * n - 0.2 * phase),
      wave: index * 1.76,
      armor: !bad && n >= 7 && index % (chapter === 2 ? 5 : 7) === 1,
    }
    if (bad) g.items.push(item)
    else loot(item)
    g.next = 0.64 - 0.023 * n - 0.027 * phase
  }
  function check(g: RunState) {
    const done = id === 2 ? g.picked : g.done
    const extra = id === 2 ? g.peak : g.picked
    if (done >= count && extra >= need) {
      g.won = true
      const excellent =
        id === 2 ? g.peak >= Math.ceil(need * 1.4) : g.picked >= Math.ceil(count * (id === 0 ? 2.5 : 0.9))
      g.stars = 1 + Number(!g.used && !g.mistakes) + Number(excellent)
      g.phase = 'end'
    } else if (id !== 2 && g.done >= g.limit) {
      g.reason = '还差 ' + (need - g.picked) + ' 个' + (id ? '道具' : '果蔬')
      g.phase = 'end'
    } else if (g.phase === 'end') {
      g.reason =
        id === 0
          ? '碰到尖刺，试试提前起跳'
          : id === 1
            ? '生命耗尽，跟随道具换道'
            : g.picked < count
              ? '还差 ' + (count - g.picked) + ' 个泡泡'
              : '最高连击 ' + g.peak + ' / ' + need
    }
  }
  return {
    id,
    n,
    chapter,
    world: worlds[id][chapter],
    name: names[id][n - 1],
    finale,
    count,
    need,
    seconds,
    speed,
    objective,
    hint,
    spawn,
    bubble,
    check,
  }
}
export default course
export type Course = ReturnType<typeof course>
