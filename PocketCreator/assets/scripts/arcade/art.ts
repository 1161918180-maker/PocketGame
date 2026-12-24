// All art is drawn on a small integer grid. The same sprites power the covers and the games.
function artist(c: CanvasRenderingContext2D) {
  const ink = '#161832',
    white = '#fffdf1',
    floor = Math.floor
  function r(x: number, y: number, w: number, h: number, f: string | CanvasGradient) {
    c.fillStyle = f
    c.fillRect(floor(x), floor(y), Math.ceil(w), Math.ceil(h))
  }
  function grad(w: number, h: number, colors: string[]) {
    const g = c.createLinearGradient(0, 0, 0, h)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    r(0, 0, w, h, g)
  }
  function disk(x: number, y: number, rx: number, ry: number, col: string) {
    for (let j = -ry; j <= ry; j++) {
      const half = Math.round(rx * Math.sqrt(1 - (j * j) / (ry * ry)))
      r(x - half, y + j, half * 2 + 1, 1, col)
    }
  }
  function spark(x: number, y: number, s: number, color = white) {
    r(x - s, y, s * 2 + 1, 1, color)
    r(x, y - s, 1, s * 2 + 1, color)
    if (s >= 3) r(x - 1, y - 1, 3, 3, color)
  }
  function seed(n: number) {
    return () => {
      n = (n * 16807) % 2147483647
      return n / 2147483647
    }
  }
  function sprite(rows: string, colors: Record<string, string>, outline: string | null = ink) {
    const a = rows.trim().split('/'),
      w = Math.max(...a.map((l) => l.length)),
      h = a.length
    const points: [number, number, string][] = []
    a.forEach((line, j) =>
      line.split('').forEach((v, i) => {
        if (colors[v]) points.push([i, j, colors[v]])
      }),
    )
    return function (x: number, y: number, s = 1, flip = false) {
      c.save()
      c.translate(Math.round(x), Math.round(y))
      c.scale(flip ? -s : s, s)
      c.translate(-floor(w / 2), -floor(h / 2))
      if (outline)
        for (const [i, j] of points) {
          r(i - 1, j, 3, 1, outline)
          r(i, j - 1, 1, 3, outline)
        }
      for (const [i, j, f] of points) r(i, j, 1, 1, f)
      c.restore()
    }
  }
  const basic = {
    k: ink,
    w: white,
    s: '#d3d9fb',
    p: '#ff89a1',
    r: '#ee4861',
    y: '#ffcd27',
    l: '#fff685',
    o: '#fb8423',
    b: '#6663b5',
    a: '#53407f',
    t: '#22cfea',
    u: '#9fffff',
    g: '#63dc42',
    d: '#15894c',
  }
  const star = sprite('....l/....l/...lll/...lyy/lllyyyyyy/.lyyyyyy/..yyyyy/..yyoyy/.yyo.oyy/.o.....o', basic)
  const carrot = sprite(
    '.....gg.g/.....gdgg/......ddg/....oo.ddgg/..olyyo.d/.olyoyyo/.oyyyyo/.yyoyo/oyyyo/oyo/oo',
    basic,
  )
  const bunny = sprite(
    '....www....www/...wwwww..wwwww/...wppww..wppww/...wppww..wppww/...wppww..wppww/....wppww.wppww/....wppww.wwww/.....wwwwwwwww/....wwwwwwwwwwww/...wwwwwwwwwwwwww/..wwwwwwwwwwwwwwww/..wwwwwwwkkwwwwkkw/..wwwwwwwkkwwwwkkw/..wwwwwwwkkwwwwkkw/..wwwwwpppwwwwwwppw/..swwwwpppwwkwkwww/..sswwwwwwwwwkwwww/rr.ssswwwwwwwwwww/rrr.rrrrrrrrrrrr/.rrrrrrrrrrrrrr/.rrr.swwwwwwwwww/rr..wwwwwwwwwswww/..swwwwwswwwwsssw/wwswwwwswwwwwwww/wwswwwwwwwwwwwsww/ss.sswwwwwwwwwsww/...wwwsssssssssss/..swwws/..ssss',
    basic,
  )
  const spike = sprite(
    '.....a.....a/.....ba...ba/..a..bba.bba.a/..ba.bbbbbbbba/.abbbbbbbbbbbba/.abbbwwbbbwwbba/abbwwwkwbwkwwbba/abbwwwkwbwkwwbba/.abbbbbbbbbbbaa/..aaaaaaaaaaaa/..kk........kk',
    basic,
  )
  const rocket = sprite(
    '...................www/................wwwwww/..............wwwwwrrr/............wwwwwrrrrr/..........wwwwwwrrrrrs/.........wwwwwwrrrrrss/.......wwwwwwwwwrrrss/...rrrrwwwwkkkkwwrsss/..rrrrwwwwkuttkkwwss/.rrrswwwwkuwtttkwwss/rrr.swwwkuttteekwss/rr..swwwkttteekwsss/r...sswwkkteekwwss/....ssswwkkkkwwsss/.....ssswwwwwwsss/..bb..ssswwwwrrss/.bssb..ssswwrrrs/..bssb..sssrrrr/...bssb..srrrr/....bssb.rrrr/.....bb..rrr/.........rr/.........r',
    { ...basic, e: '#4173bf' },
  )
  const fire = sprite(
    '.......u/......uuuu/....ttwwuuw/..ttuuwwwuuu/....uuwwwwut/..uuwwwwwut/.tuwwwuuutt/...uwuuttt/.tuuut..t/uut.t/t',
    basic,
    null,
  )
  const rock = sprite(
    '....bbbbba/..bbssbbbba/.bssbbbbbbba/.bsbbbbaabbaa/bsbbbbaaabbaaa/bbbbbbbaabbaaa/bbbaabbbbbbbaa/abbaabbbbaaaaa/.abbbbbbaaaaa/.aabbbaaaaaa/...aaaaaaaa',
    { ...basic, s: '#d1a1ce', b: '#9266a0', a: '#533d7c' },
  )
  const fish = sprite(
    '.......ooo/......olyyoo/.....olyyyyo/....oyyyyyyyoo/..oyyllllyyyyyoo....y/.oyllwwlyyyyyyyyoo.yy/.oylwwwwyyyywwyyyo.lyy/oylywwwwyyyywwwyyolyy/oyywwkkwwyyywwwyyoyyy/oywwkkkkwyyyywwyyoyyo/oywwkwkkwyooyywyyooyo/oyywwkkwwoyyoyyyooyyo/oypywwwwooyyyooyoo.oo/.oyppyyyooooyooyo...o/.ooyyyyyyyoooyoo/..oowwwwwwwoooo/....owwwwwooo/......ooooo',
    { ...basic, p: '#ff795a', o: '#f97822', y: '#ffbd13' },
  )
  const mine = sprite(
    '......r/..r...r...r/...r.rrr.r/...rrppprr/.rrpprrrrrrr/..rkrprprkr/rrrwwkrrkwwrr/..rwwkrrkww/.rrrrrrrrrrr/...rrrkkrr/..r.rrrrr.r/.r....r....r/......r',
    { ...basic, r: '#e83356', p: '#ff8f91' },
  )
  const heart = sprite('.rrr.rrr/rpprrrrrr/rprrrrrrr/rrrrrrrrr/.rrrrrrr/..rrrrr/...rrr/....r', basic)
  function bubble(x: number, y: number, s = 1) {
    c.save()
    c.translate(Math.round(x), Math.round(y))
    c.scale(s, s)
    disk(0, 0, 15, 15, '#baffff')
    disk(0, 0, 14, 14, '#5bdcf8')
    disk(0, -1, 13, 13, '#93f5f7')
    disk(2, 1, 11, 11, '#73e7ff')
    r(-10, -9, 3, 3, 'white')
    r(-8, -11, 4, 2, 'white')
    r(7, 9, 3, 2, '#fff')
    r(5, 11, 3, 1, '#fff')
    fish(0, 1, 1)
    c.restore()
  }
  function cloud(x: number, y: number, col: string) {
    r(x, y, 35, 2, col)
    r(x + 4, y - 3, 29, 4, col)
    r(x + 6, y - 5, 6, 3, col)
    r(x + 13, y - 9, 12, 8, col)
    r(x + 16, y - 11, 6, 3, col)
    r(x + 24, y - 6, 5, 5, col)
  }
  function grass(x: number, y: number, w: number, h: number) {
    r(x, y, w, h, ink)
    r(x + 1, y + 1, w - 2, h - 2, '#9d5646')
    r(x + 1, y + 1, w - 2, 5, '#5abc36')
    r(x + 1, y + 1, w - 2, 2, '#bcff49')
    for (let i = 1; i < w - 4; i += 5) {
      r(x + i, y + 5, 3, 2, '#6fc62f')
      r(x + i + 1, y + 3, 2, 1, '#96f528')
      for (let j = 8; j < h - 2; j += 5)
        r(x + i + ((j + i) % 2), y + j, 2, 2, (i + j) % 3 ? '#c67b45' : '#783d43')
    }
  }
  function flower(x: number, y: number, col: string) {
    r(x, y - 4, 1, 5, '#278846')
    r(x - 2, y - 2, 2, 1, '#278846')
    r(x - 1, y - 6, 3, 5, col)
    r(x - 2, y - 5, 5, 3, col)
    r(x, y - 4, 1, 1, '#ffb02a')
  }
  function meadow(w: number, h: number) {
    const rand = seed(331)
    grad(w, h, ['#4eb7ff', '#89e7ff', '#ffffc3'])
    cloud(1, h * 0.37, '#d9faff')
    cloud(-2, h * 0.34, white)
    cloud(w - 43, h * 0.25, '#d9faff')
    cloud(w - 40, h * 0.22, white)
    cloud(w * 0.32, h * 0.15, '#c0f4ff')
    for (let i = -10; i < w + 40; i += 14) {
      const y = h * 0.63 + rand() * 9
      disk(i, y, 18, 14, white)
      r(i - 18, y, 32, h - y, white)
    }
    for (let k = 0; k < 3; k++) {
      for (let i = -10; i < w + 33; i += 23 + rand() * 13) {
        const y = h * (0.66 + 0.078 * k) + rand() * 14,
          ry = 9 + floor(rand() * 16),
          rx = 14 + floor(rand() * 10)
        const col = ['#79dedb', '#41c8ae', '#70d34a'][k]
        disk(i, y, rx, ry, col)
        r(i - rx, y, rx * 2 + 1, h - y, col)
        r(i - 6, y - ry + 4, 3, 3, ['#a6f3db', '#78edb0', '#b8f445'][k])
        r(i - 9, y - ry + 8, 2, 4, ['#a6f3db', '#78edb0', '#b8f445'][k])
      }
    }
    for (let x = 0; x <= w + 8; x += 6) disk(x, h - 11, 7, 5 + floor(rand() * 7), '#339e48')
    grass(0, h - 12, w, 30)
    for (let x = 4; x < w; x += floor(8 + rand() * 15)) flower(x, h - 12, rand() < 0.5 ? white : '#ff9097')
  }
  function galaxy(w: number, h: number) {
    const rand = seed(987)
    grad(w, h, ['#231968', '#6535b4', '#ed70bf', '#ffbf76'])
    for (let i = 0; i < (w * h) / 115; i++)
      r(rand() * w, rand() * h * 0.77, 1, 1, rand() < 0.5 ? '#d2bcff' : '#fff8d9')
    const rad = floor(w * 0.18)
    for (let j = -rad; j <= rad; j++) {
      if (j > 0 && j % 5 < 1 + j / 14) continue
      const l = floor(Math.sqrt(rad * rad - j * j))
      r(
        w * 0.72 - l,
        h * 0.6 + j,
        2 * l + 1,
        1,
        j < -rad * 0.33 ? '#fff7aa' : j < 0 ? '#ffe88d' : j < rad * 0.42 ? '#ffb77b' : '#ff967f',
      )
    }
    for (let n = 0; n < 7; n++) {
      const x = rand() * w,
        y = rand() * h * 0.56
      for (let i = 0; i < 9; i++) r(x + i * 2, y - i, 2, 1, i < 2 ? '#ffebb9' : '#cb93ff')
    }
    for (let k = 0; k < 3; k++) {
      for (let x = 0; x < w; ) {
        const width = floor(6 + rand() * 11),
          y = floor(h * (0.66 + k * 0.11) + rand() * h * 0.15)
        const col = ['#9752ae', '#503385', '#24184f'][k]
        r(x, y, width, h - y, col)
        r(x + 2, y - 3, width - 4, 4, col)
        if (rand() < 0.5) {
          r(x + 3, y - 9, 1, 8, col)
          r(x + 3, y - 10, 1, 1, '#ffe7ba')
        }
        for (let j = x + 2; j < x + width - 1; j += 3)
          for (let t = y + 2; t < h; t += 4)
            if (rand() < 0.5) r(j, t, 1, 2, rand() < 0.6 ? '#ff98c2' : '#9b85ff')
        x += width + 1
      }
    }
  }
  function ocean(w: number, h: number) {
    const rand = seed(619)
    grad(w, h, ['#37eddc', '#02bde1', '#167cd0', '#294497'])
    for (let k = 0; k < 10; k++) {
      let x = rand() * w * 1.55,
        width = 1 + floor(rand() * 14)
      for (let y = 0; y < h * 0.8; y++)
        r(x - y * 0.52, y, width, 1, 'rgba(206,255,245,' + 0.26 * (1 - y / (h * 0.8)) + ')')
    }
    for (let i = 0; i < 50; i++) r(rand() * w, rand() * 8, 2 + rand() * 9, 1, '#92ffef')
    for (let i = 0; i < 22; i++) {
      const x = rand() * w,
        y = rand() * h
      disk(x, y, 2, 2, '#8dedff')
      disk(x, y, 1, 1, '#29bde3')
      r(x - 1, y - 1, 1, 1, '#fff')
    }
    for (let x = 0; x <= w + 4; x += 8) disk(x, h - 2, 13, floor(8 + rand() * 22), '#1267a4')
    for (let x = 0; x <= w + 6; x += 7) disk(x, h, 10, floor(6 + rand() * 14), '#153e87')
    function coral(x: number, y: number, n: number, col: string, light: string) {
      r(x, y - n, 3, n, col)
      r(x, y - n, 2, n - 1, light)
      for (let j = 4, dir = 1; j < n - 1; j += 5, dir *= -1) {
        r(x + (dir < 0 ? -5 : 0), y - j, 7, 3, col)
        r(x + dir * 5, y - j - 5, 3, 6, col)
        r(x + dir * 5, y - j - 5, 2, 5, light)
      }
    }
    for (let i = 0; i < 14; i++) {
      const x = rand() * w,
        n = 0.45 - Math.abs(0.5 - x / w) < 0.13 ? 30 : 12
      coral(x, h, 6 + floor(rand() * n), '#085895', '#09acac')
    }
    coral(13, h, 26, '#cd387e', '#ff7291')
    coral(w - 22, h, 20, '#df4972', '#ff9861')
    coral(w - 8, h, 32, '#704fdf', '#be87fe')
    for (let x = -5; x < w + 5; x += 9) disk(x, h + 2, 9, 4 + floor(rand() * 6), '#14296b')
  }
  function cover(id: number) {
    if (id === 0) {
      meadow(160, 114)
      grass(-5, 84, 67, 40)
      flower(14, 84, white)
      flower(22, 84, '#ff7b89')
      grass(107, 76, 60, 42)
      flower(147, 76, white)
      flower(137, 76, '#ffe82a')
      carrot(116, 43, 2)
      carrot(140, 32, 1.3)
      r(23, 56, 16, 2, white)
      r(29, 62, 14, 2, white)
      r(32, 51, 7, 1, white)
      bunny(68, 48, 2)
      spark(104, 27, 3, '#fff765')
      spark(36, 33, 3)
      spark(98, 61, 2)
      spark(126, 55, 2)
    } else if (id === 1) {
      galaxy(160, 114)
      for (let i = 0; i < 3; i++) for (let j = 0; j < 19; j++) r(14 + j * 2, 95 - i * 6 - j, 3, 1, '#a5acff')
      rock(22, 36, 1.65)
      rock(134, 78, 1.35)
      rock(51, 14, 0.7)
      fire(54, 74, 2.5)
      rocket(82, 46, 2.35)
      star(131, 24, 1.6)
      star(39, 55, 1.1)
      spark(19, 15, 3)
      spark(106, 78, 3)
      spark(123, 48, 2)
      spark(64, 28, 2)
    } else {
      ocean(160, 114)
      bubble(80, 54, 2.29)
      bubble(26, 35, 1)
      bubble(135, 63, 0.83)
      mine(36, 83, 1.4)
      star(128, 25, 1.4)
      spark(111, 26, 3)
      spark(50, 67, 3)
      spark(123, 85, 2)
      spark(18, 56, 2)
    }
  }
  const lootSprites = [
    carrot,
    sprite('.....dgg/...dg.g/.rrrgrrr/rppprrrrr/rwprrrrrr/rwrrrrrrr/rrrrrrrrr/.rrrrrrr/..rr.rr', basic),
    sprite('..ddddg/.ggdgggg/ggggggggg/.ppppppp/.rpyrpyr/.rrrprrr/..ryryr/..rrrrr/...ryr/....r', basic),
    star,
    sprite('...ttt/..tuuut/.tuwwwut/tuwwwuuut/ttuuuuttt/.tttttta/..tbbba/...aba/....a', basic),
    sprite('...bbb/..bwsbb/.bwssbbb/..sssbbb/llllyyyyo/yyooooo/.ssbbb/..bbb', basic),
    fish,
    sprite('...www/..wuusw/.wuuuusw/wwuwuusss/wuuuussss/wuuussssb/.wussssb/..wsssb/...bbb', basic),
    sprite('....p/.ppppppp/ppwpwpwpp/ppwpwpwpp/rrpwpwprr/.rrppprr/..rrprr/...ppp', basic),
  ]
  function treasure(i: number, x: number, y: number, width: number) {
    lootSprites[i](x, y, width / [14, 11, 11, 12, 11, 11, 27, 11, 11][i])
  }
  return {
    treasure,
    cover,
    meadow,
    galaxy,
    ocean,
    bunny,
    carrot,
    spike,
    star,
    rocket,
    rock,
    fire,
    bubble,
    fish,
    mine,
    spark,
    heart,
  }
}
export default artist
