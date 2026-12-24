import type { LobbyHost, SaveData, Profile, Stats } from './types'
import { games } from './play'

export const names = ['月亮兔', '小飞鱼', '星空猫']
export const POWER_INTERVAL_MS = 5 * 60 * 1000

/** 在同一平台沿用旧版玩家与战绩，补齐后续版本新增的字段。 */
export function openProfiles(p: Pick<LobbyHost, 'read' | 'write'>) {
  const saveKey = 'pixel.local.profiles.v1'
  const empty = (i: number): Profile => ({
    levels: [],
    max: [],
    stars: [],
    colors: [],
    bag: [],
    coins: 0,
    bonus: 0,
    revives: 0,
    power: 10,
    next: 0,
    day: 0,
    claims: 0,
    kind: i,
    suit: i,
    stats: games.map(() => ({ best: 0, rounds: 0 })),
  })
  const previous = p.read(saveKey) as SaveData | undefined
  let store: SaveData
  if (!previous || !Array.isArray(previous.players) || previous.players.length !== 3) {
    store = { mode: 0, maps: [], active: 0, players: names.map((n, i) => empty(i)) }
    games.forEach((_, i) => {
      const v = (p.read('pocket_' + i) || p.read('arcade_' + i)) as Stats | undefined
      if (v && Number.isInteger(v.best) && Number.isInteger(v.rounds)) store.players[0].stats[i] = v
    })
  } else store = previous
  store.players.forEach((u, i) => {
    if (u.kind == null) u.kind = i
    if (u.suit == null) u.suit = i
  })
  store.maps = store.maps || []
  for (const u of store.players) {
    Object.assign(u, {
      levels: games.map((_, i) => (u.levels || [])[i] || 1),
      max: games.map((_, i) => (u.max || [])[i] || 1),
      stats: games.map((_, i) => u.stats?.[i] || { best: 0, rounds: 0 }),
      bag: Array.from({ length: 9 }, (_, i) => u.bag?.[i] || 0),
      coins: u.coins || 0,
      colors: u.colors || [],
      bonus: u.bonus || 0,
      revives: u.revives || 0,
    })
  }
  // Preserve unlocked stages from the score-only version. Stars require a new clear.
  for (const u of store.players) {
    u.stars = games.map((_, i) =>
      Array.from({ length: 15 }, (_, j) => (u.stars && u.stars[i] && u.stars[i][j]) || 0),
    )
  }
  const me = () => store.players[store.active]
  const save = () => p.write(saveKey, store)

  const dayKey = () => Math.floor((Date.now() + 28800000) / 86400000)
  function updatePower() {
    const u = me(),
      now = Date.now(),
      day = dayKey()
    if (u.day !== day) {
      u.day = day
      u.claims = 0
      u.revives = 0
      u.bonus = 0
      save()
    }
    if (u.power < 10 && u.next <= now) {
      const amount = Math.floor((now - u.next) / POWER_INTERVAL_MS) + 1
      u.power = Math.min(10, u.power + amount)
      u.next = u.power === 10 ? 0 : u.next + amount * POWER_INTERVAL_MS
      save()
      return true
    }
    return false
  }
  return { store, me, save, refreshPower: updatePower }
}
