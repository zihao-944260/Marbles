const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const root = path.resolve(__dirname, '..')
const output = path.join(root, 'build/wechatgame')
const mainLimit = 4_000_000
const totalLimit = 30_000_000
const packages = require('../build/wechatgame/game.json').subpackages
const { assets } = require('../build/wechatgame/src/settings.json')
const expected = ['collection', 'common', 'chapter1', 'chapter2', 'chapter3', 'chapter4']
for (const name of expected) {
  if (!packages?.some(pkg => pkg.name === name && pkg.root === 'subpackages/' + name + '/') ||
      !assets.subpackages.includes(name) || assets.preloadBundles.some(pkg => pkg.bundle === name)) {
    throw new Error('微信分包配置错误 ' + name)
  }
}

function totalBytes(dir) {
  let total = 0
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name)
    total += entry.isDirectory() ? totalBytes(file) : fs.statSync(file).size
  }
  return total
}

// Only re-encode opaque backgrounds and cover art. Keep colour-key atlases untouched.
function packBackground(bundle, name, quality = 6) {
  const source = path.join(root, 'assets', bundle, name + '.jpg')
  const { uuid } = JSON.parse(fs.readFileSync(source + '.meta', 'utf8'))
  const dir = bundle === 'resources' ? 'assets/resources' : 'subpackages/' + bundle
  const target = path.join(output, dir, 'native', uuid.slice(0, 2), uuid + '.jpg')
  const originalSize = fs.statSync(target).size
  // Always read the original and replace only the build copy, even on repeat runs.
  const encoded = execFileSync('ffmpeg', [
    '-nostdin', '-v', 'error', '-i', source, '-frames:v', '1',
    '-c:v', 'mjpeg', '-q:v', String(quality), '-huffman', 'optimal', '-f', 'image2pipe', '-'
  ], { maxBuffer: 16 * 1024 * 1024 })
  if (!encoded.length) throw new Error('背景压缩失败 ' + name)
  if (encoded.length >= originalSize) return
  const tmp = target + '.' + process.pid + '.tmp'
  try {
    fs.writeFileSync(tmp, encoded, { flag: 'wx' })
    fs.renameSync(tmp, target)
  } finally {
    fs.rmSync(tmp, { force: true })
  }
}

packBackground('resources', 'room')
// Preserve the cover dimensions and 4:4:4 sampling for lettering and mesh UVs.
packBackground('resources', 'home-art', 8)
packBackground('resources', 'home-classroom', 8)
packBackground('chapter2', 'shop')
packBackground('chapter3', 'court')
packBackground('chapter4', 'yard')

// Keep the interior artwork and both animated rigs in the optional bundle.
for (const file of ['inclusions.jpg', 'shark.bin', 'phantom.bin']) {
  const source = path.join(root, 'assets/collection', file)
  const id = JSON.parse(fs.readFileSync(source + '.meta', 'utf8')).uuid
  const native = path.join('native', id.slice(0, 2), id + path.extname(file))
  const built = path.join(output, 'subpackages/collection', native)
  if (!fs.readFileSync(built).equals(fs.readFileSync(source)) ||
      fs.existsSync(path.join(output, 'assets/resources', native))) {
    throw new Error('珠芯资源已变更或重复打入主包 ' + file)
  }
}

const total = totalBytes(output)
let main = total
for (const pkg of packages) {
  const dir = path.join(output, pkg.root)
  const config = JSON.parse(fs.readFileSync(path.join(dir, 'config.json'), 'utf8'))
  if (config.name !== pkg.name || !fs.existsSync(path.join(dir, 'game.js'))) {
    throw new Error('分包入口或清单错误 ' + pkg.name)
  }
  const bytes = totalBytes(dir)
  console.log(`分包 ${pkg.name}  ${bytes} 字节`)
  main -= bytes
}
console.log(`主包 ${main} / ${mainLimit} 字节，全部 ${total} / ${totalLimit} 字节`)
if (main > mainLimit || total > totalLimit) throw new Error('微信包超出体积预算，请检查新增资源')
