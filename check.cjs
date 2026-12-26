// Check the same assembled scripts the browser will see, without running the game.
const fs = require('node:fs')
const { Script } = require('node:vm')
const html = fs.readFileSync('dist/index.html', 'utf8')
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
if (scripts.length !== 3 || !html.includes('<canvas ')) throw Error('Incomplete game page')
for (const [i, match] of scripts.entries()) new Script(match[1], { filename: 'inline-' + i + '.js' })
if (/@(?:game|assets|matter|pixel|text)\b/.test(html)) throw Error('Unfilled template placeholder')
for (const name of ['square','harbor','park','fair','shwimp','theme','pixel','text']) {
  if (!html.includes('"' + name + '":"data:')) throw Error('Missing embedded asset: ' + name)
}
console.log('Standalone game built and checked.')
