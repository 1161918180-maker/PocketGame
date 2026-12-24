'use strict'
// TS is the single source of truth. Keep the historical output paths for existing launchers.
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const root = path.join(__dirname, 'PocketCreator')
execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '-p', 'tsconfig.game.json'], {
  stdio: 'inherit',
  cwd: __dirname,
})
for (const folder of ['assets/scripts/arcade', 'platform']) {
  for (const file of fs.readdirSync(path.join(root, folder))) {
    if (!file.endsWith('.ts') || file.endsWith('.d.ts')) continue
    const output = file.slice(0, -3) + '.js'
    const compiled = path.join(root, 'temp/compiled', folder, output)
    const code = fs.readFileSync(compiled, 'utf8').replaceAll('../assets/scripts/arcade/', './')
    // Existing metrics and test scripts call require('./src/course') directly.
    const compat = code.includes('exports.default =')
      ? '\nmodule.exports = Object.assign(exports.default, { default: exports.default });\n'
      : ''
    fs.writeFileSync(
      path.join(__dirname, 'src', output),
      '// Generated from PocketCreator/' + folder + '/' + file + '\n' + code + compat,
    )
  }
}
for (const file of ['home.jpg', 'gates.png'])
  fs.copyFileSync(path.join(root, 'assets/resources', file), path.join(__dirname, 'src', file))
