// Original tiny sprites. One art pixel stays one cell at every display size.
function pocket(c: CanvasRenderingContext2D) {
  const brown = '#683d37',
    nut = '#9c5742',
    w = '#fffaf0',
    pink = '#ff98a1',
    honey = '#ffc34e',
    red = '#eb635d'
  const r = (x: number, y: number, width: number, height: number, color: string) => {
    c.fillStyle = color
    c.fillRect(x, y, width, height)
  }
  function draw(
    lines: string,
    palette: Record<string, string>,
    x: number,
    y: number,
    unit: number,
    border?: string | null,
  ) {
    const rows = lines.split('/'),
      width = Math.max(...rows.map((a) => a.length))
    c.save()
    c.translate(x, y)
    c.scale(unit, unit)
    c.translate(-width / 2, -rows.length / 2)
    if (border)
      rows.forEach((row, i) =>
        row.split('').forEach((ch, j) => {
          if (palette[ch]) {
            r(j - 1, i, 3, 1, border)
            r(j, i - 1, 1, 3, border)
          }
        }),
      )
    rows.forEach((row, i) =>
      row.split('').forEach((ch, j) => {
        if (palette[ch]) r(j, i, 1, 1, palette[ch])
      }),
    )
    c.restore()
  }
  function oval(x: number, y: number, a: number, b: number, f: string) {
    for (let j = -b; j <= b; j++) {
      const i = Math.round(a * Math.sqrt(1 - (j * j) / ((b + 0.22) * (b + 0.22))))
      r(x - i, y + j, i * 2 + 1, 1, f)
    }
  }
  function dot(x: number, y: number, a: number, b: number, f: string, outline = brown) {
    oval(x, y, a, b, outline)
    oval(x, y, a - 1, b - 1, f)
  }
  function spark(x: number, y: number, z: number, col: string) {
    draw('..y/..y/ywowy/..y/..y', { y: col, w: col, o: w }, x, y, z)
  }
  // Fixed portrait for the wardrobe entry, independent of the equipped hero.
  const calicoRows = [
    '..oo.............dd..',
    '..olo...........dsd..',
    '..oloo.........dssd..',
    '..oppoooooowwwddppd..',
    '..oppoooooowwddpppd..',
    '..oooooloowwwwddddd..',
    '.woolloooowwwwdddddw.',
    '.wooooooowwwwwwdddsw.',
    'wwwooowwwwwwwwwwwwwoo',
    'wwwwwkkwwwwwwwkkwwwoo',
    'wwwwwkkwwwwwwwkkwwwoo',
    'kkwwwkkwwwpwwwkkwwwkk',
    'wwpppwwwwwkwwwwwpppww',
    'wkpppwwwkwkwkwwwpppkw',
    '.wwwwwwwwkwkwwwwwwww.',
    '.hhwwwwwwwwwwwwwwwhh.',
    '...hhhhwwwwwwwhhhh...',
    '......hhhhhhhhh......',
  ].join('/')
  const calicoColors: Record<string, string> = {
    o: '#f49c41',
    l: '#ffc468',
    d: '#40353a',
    s: '#645258',
    w: '#fffdf2',
    h: '#ffdfbf',
    k: '#452321',
    p: '#ff9595',
  }
  function calico(x: number, y: number) {
    const left = x - 21,
      top = y - 18
    calicoRows.split('/').forEach((row, i) => {
      for (let j = 0; j < row.length; j++)
        if (row[j] !== '.') r(left + 2 * j - 2, top + 2 * i - 2, 6, 6, '#552917')
    })
    draw(calicoRows, calicoColors, x, y, 2)
  }
  const pal = {
    k: brown,
    p: pink,
    h: '#ffcec4',
    w,
    y: honey,
    d: '#eca239',
    l: '#ffef92',
    r: red,
    b: '#9970b5',
    v: '#dfbcff',
    m: '#87c9ae',
    g: '#408878',
    s: '#f3d7ab',
    n: '#ca7757',
    a: '#ff9d89',
    u: '#83cbe2',
  }
  function glyph(id: string, x: number, y: number, n: number) {
    const grid: Record<string, string> = {
      heart: '.hhh..hhh/hwwphpppp/hwppppppp/ppppppppr/.ppppppr/..ppppr/...ppr/....r',
      gear: '.....sss/.....sss/.sss.sss.sss/.sssssssssss/.ssssswwssss/..sswwwwwss/ssswskkkswsss/ssswskkkswsss/ssswskkkswsss/..sswwwwwss/.ssssswwssss/.sssssssssss/.sss.sss.sss/.....sss/.....sss',
      tee: '...hhh.....hhh/..hhphh...hhphh/.hhppphhhhhppphh/hhppppphhhppppphh/ppppppppppppppppa/apphpppppppppphaa/.aa.ppppwwwppp.aa/....pppwwwwwpp/....pppwwywwpp/....pppwwwwwpp/....ppppwwwppp/....pppppppppp/....pppppppppp/....aaaaaaaaaa',
      cup: '...lllllllllll/...yyyyyyyyyyd/yyykywyyyyyydkyyy/y..kywyyyyyydk..y/y..kyyyyyyyydk..y/yy.kyywwwyyydk.yy/.yykyywwwyyydkyy/..yykyywyyydkyy/....kyyyyydk/.....kddddk/.......yy/.......yd/......yyd/....nnnnnnnn/...nnyyyynnn/...nnnnnnnnn',
      album:
        '..nnnnnnnnnnnnn/.nwwwwwwwwwwwwn/nnnnnnnnnnnnnnn/bvvvvvvvvvvvvvb/bvvbbbbbbbbbbvb/bvvbvvvvvvvvbvb/bvvbvvvyyvvvbvb/bvvbvvvyyvvvbvb/bvvbvyyyyyyvbvb/bvvbvlyyyylvbvb/bvvbvvyyyyvvbvb/bvvbvvyvvyvvbvb/bvvbvvvvvvvvbvb/bvvbbbbbbbbbbvb/bvvvvvvvvvvvvvb/bbbbbbbbbbbbbbb',
      chart:
        '...nnnnnnnnnnn/..nwwwsssssswwn/..nwwwnnnnnnwwn/..nwwwwwwwwwwwn/..nwwwwwwmwwwwn/..nwwwwwwmwwwwn/..nwwwwwwmwuwwn/..nwwwpwwmwuwwn/..nwwwpwwmwuwwn/..nwwwpwwmwuwwn/..nwwwwwwwwwwwn/..nwwwwwwwwwwwn/..nsssssssssssn',
      arrow: '...k/..kk/.kk/kk/.kk/..kk/...k',
    }
    draw(grid[id], pal, x, y, n, id === 'arrow' ? null : brown)
  }
  function hero(x: number, y: number, unit: number, kind: number, outfit: number, blink = false) {
    c.save()
    c.translate(Math.round(x), Math.round(y))
    c.scale(unit, unit)
    // Tiny ears and a soft, oversized hood.
    const fur = [w, '#ffd79b', '#ecad73', '#aff1ec'][kind],
      shade = ['#ffdacc', '#ffa15f', '#cb7952', '#83cace'][kind]
    const hood = ['#ff9997', '#f7c04c', '#c9a4ee', '#8ed6b4', '#72cafa', '#ff9266'][outfit],
      dim = ['#e56a71', '#e58934', '#9e70ce', '#58a58b', '#4875c4', '#be4349'][outfit]
    const light = ['#ffd6be', '#fff19f', '#f0d9ff', '#d7f5c9', '#ddfaff', '#ffd296'][outfit]
    for (const side of [-1, 1]) {
      let a = side * 7
      if (kind === 0) {
        for (let j = 0; j <= 12; j++) {
          const half = [1, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3][j]
          const mx = a + (j < 4 ? side : 0)
          r(mx - half, -20 + j, half * 2 + 1, 1, brown)
          if (j) r(mx - half + 1, -20 + j, half * 2 - 1, 1, fur)
          if (j >= 3 && j < 11) r(mx - 1, -20 + j, j === 3 ? 1 : 2, 1, '#ffafa9')
        }
      } else if (kind === 1) {
        for (let i = 0; i < 10; i++) {
          const dx = 10 * side
          r(dx - Math.floor(i * 0.72), i - 16, 1 + Math.floor(i * 0.72) * 2, 1, brown)
          if (i >= 2) r(dx - Math.floor(i * 0.72) + 1, i - 16, Math.floor(i * 0.72) * 2 - 1, 1, fur)
          if (i >= 4) r(dx - 1, i - 16, 3, 1, pink)
        }
      } else if (kind === 2) {
        dot(10 * side, -11, 5, 5, fur)
        oval(10 * side, -11, 2, 2, pink)
      } else {
        dot(10 * side, -10, 4, 5, fur)
        dot(10 * side, -11, 2, 2, w)
        r(10 * side, -12, 1, 2, brown)
      }
    }
    // Feet, suit and round face.
    dot(-5, 17, 4, 3, fur)
    dot(5, 17, 4, 3, fur)
    r(-7, 19, 5, 1, shade)
    r(3, 19, 5, 1, shade)
    dot(0, 12, 10, 6, hood)
    oval(0, 14, 7, 3, dim)
    dot(0, -2, 15, 12, dim)
    oval(0, -3, 14, 10, hood)
    oval(-5, -9, 6, 2, light)
    r(-11, -7, 3, 1, light)
    r(5, -10, 2, 1, light)
    oval(0, 1, 13, 9, brown)
    oval(0, 1, 12, 8, shade)
    oval(0, 0, 12, 8, fur)
    r(-8, 6, 17, 2, fur)
    if (kind === 2 || kind === 1 || kind === 3) oval(0, 4, 7, 4, w)
    // Head accessory.
    if (outfit === 0) {
      draw('...g..g/..mmggm/...ggg/.rrr.rrr/rpprrrppr/rppryrppr/rrr.r.rrr', pal, 0, -13, 1, nut)
      r(-9, -8, 1, 2, w)
      r(8, -9, 1, 2, w)
      r(5, -11, 1, 1, w)
    } else if (outfit === 1) {
      draw('..l..l..l/..ylllyly/.lyyyyyyl/.yddddddy', pal, 0, -13, 1, nut)
    } else if (outfit === 2) {
      draw('.....y/....yyy/..yyyyyyy/...yyyyy/....y.y/..y/..y', pal, 6, -10, 1, nut)
    } else if (outfit === 4) {
      draw('..w....w/.www..www/wwwwwuwwww/.wwuuuuww/..wuuuuw', pal, 0, -13, 1, '#46679f')
    } else if (outfit === 5) {
      draw('....l/...lyl/.lyyyyyyl/..yyyyyy/...yrry/..yy..yy', pal, 0, -13, 1, nut)
    } else {
      draw('....g/.mm.g.mm/..mmgmm/...ggg/....g', pal, 0, -14, 1, '#346854')
    }
    for (const side of [-1, 1]) {
      if (blink) r(side * 6 - 1, 2, 3, 1, brown)
      else {
        r(side * 6 - 1, -2, 3, 5, brown)
        r(side * 6 - 1, -1, 1, 1, '#ffffff')
      }
      r(side * 9 - 1, 3, 3, 2, pink)
      r(side * 9 - 1, 3, 1, 1, '#ffd2bd')
    }
    if (kind === 3) dot(0, 3, 3, 1, honey)
    else {
      r(-1, 2, 3, 1, nut)
      r(0, 3, 1, 1, brown)
      r(-2, 4, 2, 1, brown)
      r(1, 4, 2, 1, brown)
      r(-3, 3, 1, 1, brown)
      r(3, 3, 1, 1, brown)
    }
    if (kind === 1) {
      r(10, 2, 4, 1, brown)
      r(-14, 2, 4, 1, brown)
    }
    // The character holds a little handheld.
    r(-9, 9, 19, 8, brown)
    r(-8, 8, 17, 10, brown)
    r(-8, 9, 17, 7, honey)
    r(-7, 16, 15, 1, '#ef8b46')
    r(-7, 9, 15, 1, '#fff49e')
    r(-3, 10, 7, 6, brown)
    r(-2, 11, 5, 4, '#80b49a')
    r(-2, 11, 3, 1, '#c3efae')
    r(-6, 11, 1, 3, brown)
    r(-7, 12, 3, 1, brown)
    r(5, 13, 1, 1, brown)
    r(6, 11, 1, 1, red)
    for (const side of [-1, 1]) {
      dot(side * 10, 13, 3, 3, shade)
      oval(side * 10, 12, 2, 1, fur)
    }
    c.restore()
  }
  return { hero, glyph, spark, calico }
}
export default pocket
