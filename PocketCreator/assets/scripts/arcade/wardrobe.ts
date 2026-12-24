// Pixel coordinates are shared by the home character, portraits and playable sprites.
function wardrobe(ctx: CanvasRenderingContext2D) {
  const k = '#33213e',
    w = '#fff9e8',
    pink = '#ff8791',
    gold = '#ffca3b',
    red = '#ff5541'
  function r(x: number, y: number, a: number, b: number, t: string) {
    ctx.fillStyle = t
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b))
  }
  function oval(x: number, y: number, a: number, b: number, t: string) {
    for (let i = -b; i <= b; i++) {
      const j = Math.floor(a * Math.sqrt(1 - (i * i) / ((b + 0.35) * (b + 0.35))) + 0.3)
      r(x - j, y + i, 2 * j + 1, 1, t)
    }
  }
  function pill(x: number, y: number, a: number, b: number, s: number, f: string, light?: string) {
    oval(x, y, a, b, k)
    oval(x, y, a - s, b - s, f)
    if (light) oval(x - 1, y - 1, a - s - 1, b - s - 1, light)
  }
  function poly(points: number[][], col: string) {
    const ys = points.map((p) => p[1])
    for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
      let xs: number[] = []
      points.forEach(([a, b], i) => {
        const [u, v] = points[(i + 1) % points.length]
        if (Math.min(b, v) <= y && Math.max(b, v) > y) xs.push(Math.round(a + ((u - a) * (y - b)) / (v - b)))
      })
      xs.sort((a, b) => a - b)
      for (let j = 0; j < xs.length; j += 2) r(xs[j], y, xs[j + 1] - xs[j], 1, col)
    }
  }
  function star(x: number, y: number, fg: string) {
    r(x - 1, y - 3, 3, 7, fg)
    r(x - 3, y - 1, 7, 2, fg)
    r(x - 2, y, 5, 2, fg)
    r(x - 2, y + 2, 1, 2, fg)
    r(x + 2, y + 2, 1, 2, fg)
    r(x, y + 3, 1, 1, k)
  }
  function hero(
    x: number,
    y: number,
    scale: number,
    type: number,
    look: number,
    frame = 0,
    headOnly = false,
  ) {
    ctx.save()
    ctx.translate(Math.round(x), Math.round(y))
    ctx.scale(scale, scale)
    ctx.translate(-32, headOnly ? -30 : -35)
    const cream = [w, '#ffc15c', '#f5d0a1', '#8ae1f2'][type],
      shadow = ['#dcbcd2', '#eb7948', '#bc755b', '#409ad9'][type]
    const [coat, edge, trim, belt] = [
      ['#3598ef', '#304899', red, '#aa2642'],
      ['#1ac59d', '#197389', '#fffade', '#c6c9f2'],
      ['#9a69e9', '#633597', gold, '#ed7f28'],
      ['#ff7450', '#b8394e', '#fff0bd', '#ffba4c'],
    ][look]
    if (!headOnly) {
      if (type === 1) {
        pill(49, 52, 6, 7, 2, shadow, cream)
        pill(52, 47, 4, 5, 1, shadow, cream)
        r(50, 46, 5, 2, '#b04c39')
      } else pill(48, 52, 6, 6, 2, shadow, w)
      for (const sign of [-1, 1]) {
        const foot = 32 + sign * 8
        pill(foot, 61, 7, 5, 2, edge, coat)
        r(foot - 5, 62, 11, 2, w)
        r(foot - 3, 60, 5, 1, '#fff7bb')
      }
      pill(32, 50, 15, 11, 2, edge, coat)
      r(24, 52, 16, 4, edge)
      r(24, 52, 16, 2, '#603b42')
      r(29, 52, 6, 4, gold)
      r(30, 53, 4, 2, '#7c4635')
      for (const sign of [-1, 1]) {
        const i = 32 + sign * 13
        pill(i, 48, 6, 7, 2, edge, coat)
        pill(i + sign * 2, 52, 5, 5, 2, shadow, cream)
        r(32 + sign * 8, 48, 2, 4, '#fff8be')
      }
      poly(
        [
          [21, 42],
          [12, 43],
          [4, 39],
          [5, 50],
          [11, 54],
          [22, 52],
          [27, 44],
        ],
        k,
      )
      poly(
        [
          [20, 44],
          [12, 45],
          [6, 42],
          [7, 49],
          [13, 52],
          [21, 50],
        ],
        belt,
      )
      r(10, 46, 9, 3, trim)
      r(7, 44, 4, 4, trim)
      pill(32, 44, 15, 5, 2, belt, trim)
      pill(32, 47, 4, 4, 1, '#e48922', gold)
      r(30, 45, 3, 2, w)
    }
    ctx.translate(0, frame === 1 ? 1 : 0)
    if (type === 0) {
      for (const side of [-1, 1]) {
        const u = 32 + side * 11
        pill(u, 14, 7, 13, 2, shadow, cream)
        oval(u, 14, 3, 9, '#ff8997')
        oval(u - 1, 13, 1, 7, '#ffc2b9')
      }
    } else if (type === 1) {
      for (const side of [-1, 1]) {
        const u = 32 + side * 17
        poly(
          [
            [u, 6],
            [u + side * 6, 23],
            [u - side * 15, 19],
          ],
          k,
        )
        poly(
          [
            [u, 10],
            [u + side * 3, 21],
            [u - side * 10, 19],
          ],
          cream,
        )
        poly(
          [
            [u, 14],
            [u + side, 19],
            [u - side * 6, 19],
          ],
          pink,
        )
      }
    } else if (type === 2) {
      for (const u of [16, 48]) pill(u, 16, 8, 8, 2, '#bd7450', '#ff9d88')
    } else {
      for (const u of [15, 49]) pill(u, 19, 6, 6, 2, '#2192b7', cream)
      for (const u of [15, 49]) pill(u, 17, 4, 4, 1, '#1b7da0', w)
    }
    pill(32, 29, 23, 16, 2, shadow, cream)
    oval(32, 34, 20, 8, cream)
    if (type === 1 || type === 3) oval(32, 35, 17, 7, w)
    if (type === 2) oval(32, 36, 9, 6, w)
    for (const a of [22, 42]) {
      if (frame === 2) {
        r(a - 3, 31, 7, 2, k)
        r(a - 2, 30, 5, 1, k)
      } else {
        oval(a, 31, 3, 4, k)
        r(a - 2, 29, 2, 2, 'white')
        r(a, 33, 2, 1, '#98504f')
      }
      r(a + (a === 22 ? -6 : 1), 35, 6, 2, pink)
      r(a + (a === 22 ? -5 : 2), 35, 2, 1, '#ffbec0')
    }
    if (type === 3) {
      pill(32, 36, 5, 3, 1, '#ff9138', gold)
    } else {
      r(30, 33, 4, 2, k)
      r(31, 35, 2, 2, k)
      r(29, 36, 6, 2, k)
      r(28, 35, 2, 2, k)
      r(34, 35, 2, 2, k)
      r(30, 38, 4, 2, k)
      r(31, 38, 2, 1, pink)
    }
    if (type === 1) {
      r(13, 34, 4, 1, k)
      r(47, 34, 4, 1, k)
      r(14, 38, 4, 1, k)
      r(46, 38, 4, 1, k)
    }
    if (look === 0) {
      // Enamel pilot goggles with amber rims.
      r(10, 19, 45, 6, k)
      r(10, 21, 45, 2, '#956344')
      for (const a of [22, 42]) {
        pill(a, 20, 9, 7, 2, '#e37821', gold)
        pill(a, 20, 6, 5, 1, '#36458e', '#39ace2')
        r(a - 3, 18, 3, 2, '#b9fff7')
        r(a - 1, 17, 3, 2, '#e3ffff')
        r(a + 2, 21, 1, 2, '#60ebfb')
      }
    } else if (look === 1) {
      pill(31, 16, 19, 8, 2, '#aeddda', w)
      r(13, 18, 38, 6, k)
      r(15, 19, 34, 3, '#139595')
      pill(32, 18, 5, 5, 1, '#ffac32', gold)
      r(31, 15, 2, 6, k)
      r(29, 17, 6, 2, k)
    } else if (look === 2) {
      poly(
        [
          [8, 19],
          [16, 10],
          [26, 4],
          [47, 2],
          [42, 9],
          [53, 20],
        ],
        k,
      )
      poly(
        [
          [13, 18],
          [19, 11],
          [27, 6],
          [43, 4],
          [39, 9],
          [48, 18],
        ],
        coat,
      )
      pill(31, 20, 26, 5, 2, edge, coat)
      r(15, 16, 32, 3, gold)
      star(32, 16, gold)
      pill(46, 5, 3, 3, 1, '#ff832a', gold)
    } else {
      pill(32, 17, 20, 9, 2, edge, coat)
      pill(37, 21, 19, 4, 2, edge, coat)
      star(30, 14, '#fff290')
      r(15, 17, 8, 2, w)
      r(15, 15, 6, 1, w)
    }
    ctx.restore()
  }
  function icon(name: string, x: number, y: number, size: number) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(size / 32, size / 32)
    ctx.translate(-16, -16)
    if (name === 'shirt') {
      poly(
        [
          [9, 3],
          [13, 3],
          [16, 6],
          [19, 3],
          [23, 3],
          [32, 10],
          [27, 18],
          [25, 17],
          [25, 30],
          [7, 30],
          [7, 17],
          [5, 18],
          [0, 10],
        ],
        k,
      )
      poly(
        [
          [9, 5],
          [13, 6],
          [16, 9],
          [20, 5],
          [23, 5],
          [30, 10],
          [26, 15],
          [23, 13],
          [23, 28],
          [9, 28],
          [9, 13],
          [6, 15],
          [2, 10],
        ],
        '#46b9f7',
      )
      r(10, 25, 13, 3, '#3466cc')
      r(21, 13, 2, 13, '#317de1')
      r(9, 6, 3, 5, '#c7fcff')
      r(12, 6, 2, 3, w)
      r(14, 8, 4, 2, w)
      r(18, 6, 2, 3, w)
      star(16, 17, '#fff377')
    } else if (name === 'cards') {
      poly(
        [
          [0, 7],
          [19, 1],
          [26, 25],
          [6, 31],
        ],
        k,
      )
      poly(
        [
          [2, 8],
          [17, 4],
          [23, 24],
          [7, 29],
        ],
        '#ff785c',
      )
      r(9, 3, 22, 28, k)
      r(11, 5, 18, 24, '#ffe077')
      r(13, 7, 14, 20, '#7541bd')
      r(14, 8, 12, 15, '#a46afa')
      r(15, 8, 5, 2, '#edc3ff')
      r(15, 24, 10, 1, '#fac6ff')
      star(20, 16, '#fff489')
      r(24, 11, 1, 2, w)
    } else if (name === 'cup') {
      for (const u of [6, 26]) {
        pill(u, 12, 5, 7, 2, '#ee9534', gold)
        oval(u, 12, 2, 4, k)
      }
      r(13, 17, 6, 10, k)
      r(15, 17, 2, 10, gold)
      r(6, 25, 20, 6, k)
      r(8, 26, 16, 3, '#bf6930')
      r(12, 26, 8, 2, gold)
      pill(16, 12, 10, 10, 2, '#ef8520', gold)
      r(5, 2, 22, 6, k)
      r(7, 4, 18, 3, '#ffda24')
      r(8, 4, 15, 1, '#ffffbc')
      r(9, 8, 2, 6, '#fffa9d')
      star(16, 12, '#fff9cb')
    } else if (name === 'stats') {
      r(3, 5, 26, 26, k)
      r(5, 7, 22, 22, '#e78039')
      r(7, 8, 18, 18, w)
      r(10, 1, 12, 7, k)
      r(12, 3, 8, 3, '#ffb43d')
      r(9, 17, 4, 7, '#f55966')
      r(14, 11, 4, 13, '#55b0ed')
      r(19, 14, 4, 10, '#24be8e')
    } else if (name === 'gear') {
      for (let j = 0; j < 8; j++) {
        ctx.save()
        ctx.translate(16, 16)
        ctx.rotate((j * Math.PI) / 4)
        r(-4, -15, 8, 9, k)
        r(-2, -13, 4, 9, '#8daedf')
        ctx.restore()
      }
      pill(16, 16, 12, 12, 2, '#6a86b3', '#cce6ff')
      pill(16, 16, 5, 5, 2, '#fbf7dc')
    } else if (name === 'coin') {
      pill(16, 16, 14, 14, 2, '#e77c25', '#ffce22')
      oval(16, 16, 9, 9, '#ed9320')
      star(16, 16, '#fff79a')
      r(8, 7, 6, 2, w)
    }
    ctx.restore()
  }
  return { hero, icon }
}
export default wardrobe
