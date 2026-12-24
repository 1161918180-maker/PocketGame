const { chromium } = require('playwright')
const path = require('node:path'),
  fs = require('node:fs'),
  assert = require('node:assert/strict')
const root = path.resolve('PocketCreator/build/pocket')
const mime = {
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
}
const dir = 'preview/creator'
fs.mkdirSync(dir, { recursive: true })
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    for (const [width, height] of [
      [360, 640],
      [390, 844],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      })
      const errors = []
      page.on('pageerror', (e) => {
        errors.push(e.message)
        console.log(e.message)
      })
      page.on('console', (m) => {
        if (['warning', 'error'].includes(m.type())) console.log(m.text().slice(0, 260))
        if (m.type() === 'error') errors.push(m.text())
      })
      await page.route('**/*', async (route) => {
        const url = new URL(route.request().url())
        const file = path.resolve(root, '.' + decodeURIComponent(url.pathname))
        if (url.hostname !== 'pocket.test' || !file.startsWith(root + path.sep) || !fs.existsSync(file)) {
          return route.abort()
        }
        return route.fulfill({
          path: file,
          contentType: mime[path.extname(file)] || 'application/octet-stream',
        })
      })
      await page.goto('http://pocket.test/index.html')
      const shot = (name) => page.screenshot({ path: dir + '/' + name + width + '.png', scale: 'css' })
      try {
        await page.waitForFunction(() => !!localStorage.getItem('pixel.local.profiles.v1'), null, {
          timeout: 15000,
        })
        await page.waitForTimeout(650)
        const home = await shot('home')
        // A broken sprite decoder leaves only the solid brown outline of the calico.
        const orange = await page.evaluate(async (png) => {
          const image = new Image()
          image.src = 'data:image/png;base64,' + png
          await image.decode()
          const layer = document.createElement('canvas')
          const c = layer.getContext('2d')
          c.drawImage(
            image,
            (image.width * 45) / 360 - 16,
            (image.height * 1170) / 1280 - 16,
            32,
            32,
            0,
            0,
            32,
            32,
          )
          const data = c.getImageData(0, 0, 32, 32).data
          let n = 0
          for (let i = 0; i < data.length; i += 4) {
            if (data[i] > 215 && data[i + 1] > 120 && data[i + 1] < 185 && data[i + 2] < 100) n++
          }
          return n
        }, home.toString('base64'))
        assert.ok(orange > 12, 'Missing calico sprite')
        const tap = async (x, y) => {
          await page.touchscreen.tap((x * width) / 360, y)
          await page.waitForTimeout(420)
        }
        const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('pixel.local.profiles.v1')))
        for (let i of [1, 2, 0]) {
          await tap(308, (height * 1170) / 1280)
          if (i === 1) await shot('picker')
          await tap(
            103 + (i % 2) * 154,
            (height - (412 * width) / 360) / 2 + ((135 + Math.floor(i / 2) * 168) * width) / 360,
          )
          assert.equal((await read()).mode, i)
          await tap(180, (height * 938) / 1280)
          await tap(180, height * 0.465 + (51 * width) / 360)
          assert.equal((await read()).players[0].power, 10 - [1, 2, 0].indexOf(i) - 1)
          await shot('play' + i + '-')
          await tap(325, (25 * width) / 360)
        }
        assert.deepEqual(errors, [])
        console.log('Cocos mobile built page switched and started all games:', width, height)
      } catch (e) {
        await shot('failure')
        throw e
      }
      await page.close()
    }
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
