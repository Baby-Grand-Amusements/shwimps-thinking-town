const fs = require('node:fs')
process.chdir(__dirname)
const read = (name) => fs.readFileSync(name, 'utf8')
const assets = {}
for (const file of [
  'square.png',
  'fair.png',
  'balloons.png',
  'tickets.png',
  'circus.png',
  'park.png',
  'ranger.png',
  'lockers.png',
  'mill.png',
  'factory.png',
  'lab.png',
  'harbor.png',
  'post.png',
  'light.png',
  'ferry.png',
  'bakery.png',
  'shwimp.png',
  'pixel.woff2',
  'text.woff2',
  'theme.mp3',
]) {
  const [name, type] = file.split('.')
  const mime = { png: 'image/png', woff2: 'font/woff2', mp3: 'audio/mpeg' }[type]
  assets[name] = 'data:' + mime + ';base64,' + fs.readFileSync('assets/' + file).toString('base64')
}
const html = read('src/index.html')
  .replace('@pixel', () => assets.pixel)
  .replace('@text', () => assets.text)
  .replace('@assets', () => JSON.stringify(assets))
  .replace('@matter', () => read('src/matter.min.js'))
  .replace(
    '@game',
    () =>
      read('src/bakery.js') +
      '\n' +
      read('src/square.js') +
      '\n' +
      read('src/lab.js') +
      '\n' +
      read('src/park.js') +
      '\n' +
      read('src/fair.js') +
      '\n' +
      read('src/harbor.js') +
      '\n' +
      read('src/sounds.js') +
      '\n' +
      read('src/guide.js') +
      '\n' +
      read('src/game.js')
  )
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync(
  'dist/index.html',
  html +
    '\n<!--\n' +
    ['NOTICE.md', 'LICENSE', 'licenses/jersey.txt', 'licenses/nunito.txt', 'licenses/matter.txt']
      .map(read)
      .join('\n\n')
      .replaceAll('-->', '-- >') +
    '\n-->'
)
