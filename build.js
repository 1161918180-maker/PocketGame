'use strict'
const fs = require('node:fs'),
  path = require('node:path')
require('./compile.cjs')
const { games } = require('./src/play')
const src = (file) => fs.readFileSync(path.join('src', file), 'utf8')
const dirs = ['01-bunny', '02-rocket', '03-bubbles']
for (const [id, dir] of dirs.entries()) {
  const out = path.join('wechat', dir)
  fs.mkdirSync(out, { recursive: true })
  const write = (name, data, preserve = false) => {
    const dest = path.join(out, name)
    if (!preserve || !fs.existsSync(dest)) fs.writeFileSync(dest, data)
  }
  for (const name of ['art', 'play', 'display', 'ads']) write(name + '.js', src(name + '.js'))
  write('game.js', src('wechat.js'))
  write('config.js', 'module.exports = {game: ' + id + ", rewardedVideoId: ''}\n", true)
  write('game.json', JSON.stringify({ deviceOrientation: 'portrait', showStatusBar: false }, null, 2))
  write(
    'project.config.json',
    JSON.stringify(
      {
        description: games[id].name,
        compileType: 'game',
        appid: 'touristappid',
        projectname: dir,
        setting: { es6: true, minified: true, postcss: false, enhance: true },
        packOptions: { ignore: [] },
      },
      null,
      2,
    ),
    true,
  )
}
function bundleModules(ids) {
  const factories = ids
    .map((id) => JSON.stringify('./' + id) + ':function(module,exports,require){\n' + src(id + '.js') + '\n}')
    .join(',\n')
  return (
    'const modules={' +
    factories +
    '},cache={};\n' +
    'function require(id){if(!cache[id]){const m=cache[id]={exports:{}};modules[id](m,m.exports,require)}return cache[id].exports}\n' +
    "require('./" +
    ids[ids.length - 1] +
    "');"
  )
}
const bundle = bundleModules(['art', 'play', 'display', 'web'])
const html = src('lobby.tpl').replace('/*BUNDLE*/', () => '(function(){\n' + bundle + '\n})();')
// Keep the old launcher available for comparison with the three standalone projects.
fs.writeFileSync('经典三游戏.html', html)
const modules = [
  'art',
  'play',
  'display',
  'wardrobe',
  'pocket',
  'levels',
  'profiles',
  'course',
  'island',
  'arcade-web',
]
const scripts = bundleModules(modules)
const page = src('arcade.tpl')
  .replace('/*BUNDLE*/', () => '(function(){\n' + scripts + '\n})();')
  .replace('/*HOME*/', fs.readFileSync('src/home.jpg', 'base64'))
  .replace('/*GATES*/', fs.readFileSync('src/gates.png', 'base64'))
for (const entry of [
  'index.html',
  'src/preview.html',
  '口袋街机手机版.html',
  '像素口袋掌机.html',
  '三个系统功能/像素口袋掌机三系统试玩版.html',
]) {
  fs.mkdirSync(path.dirname(entry), { recursive: true })
  fs.writeFileSync(entry, page)
}
const wxRoot = 'wechat/pocket-arcade'
fs.mkdirSync(wxRoot, { recursive: true })
for (const name of [
  'home.jpg',
  'gates.png',
  'levels.js',
  'profiles.js',
  'course.js',
  'art.js',
  'play.js',
  'display.js',
  'ads.js',
  'island.js',
  'wardrobe.js',
  'pocket.js',
  'arcade-wx.js',
]) {
  fs.copyFileSync('src/' + name, wxRoot + '/' + (name === 'arcade-wx.js' ? 'game.js' : name))
}
const files = {
  'game.json': { deviceOrientation: 'portrait', showStatusBar: false },
  'project.config.json': {
    compileType: 'game',
    appid: 'touristappid',
    projectname: 'pocket-arcade',
    description: '像素口袋掌机',
    setting: { es6: true, minified: true, enhance: true },
  },
  'config.js': "module.exports={rewardedVideoId:'',placements:{}}\n",
}
for (const [name, value] of Object.entries(files)) {
  if (!fs.existsSync(wxRoot + '/' + name))
    fs.writeFileSync(wxRoot + '/' + name, typeof value === 'string' ? value : JSON.stringify(value, null, 2))
}
