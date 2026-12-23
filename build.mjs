// Slijpe Streets local build. Run with Node.js 22+ from any working directory.
import { readFileSync, writeFileSync, renameSync, rmSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { Script } from 'node:vm'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const source = path => readFileSync('src/' + path, 'utf8').replace(/\r\n?/g, '\n')
const compress = text => gzipSync(text, {level: 6}).toString('base64')
const version = source('version.txt').trim()
if (!/^[0-9]+(?:\.[0-9]+)+(?:[a-z0-9.-]*)$/i.test(version)) throw Error('Invalid src/version.txt')
const manifest = source('modules.json').trim()
const order = JSON.parse(manifest)
if (!Array.isArray(order) || !order.length || new Set(order).size !== order.length)
  throw Error('src/modules.json must list each active script exactly once')

function data(name) {
  const text = source('data/' + name + '.json').trim()
  try { JSON.parse(text) } catch (e) { throw Error(name + '.json: ' + e.message) }
  return text
}

const used = new Set()
function expand(text) {
  return text.replace(/\/\*@data ([\w-]+)\*\/null/g, (_, name) => {
    used.add(name)
    return data(name)
  }).replace(/@@asset:([\w.-]+)@@/g, (_, file) =>
    readFileSync('src/assets/' + file).toString('base64'))
}

function checked(name, text) {
  if (/@@[a-z]+[:@]|\/\*@(data|modules)/.test(text)) throw Error('Unresolved build marker in ' + name)
  new Script(text, {filename: name})
  return text
}

const modules = Object.create(null)
for (const name of order) {
  if (!/^(?:[\w-]+\/)*[\w-]+\.js$/.test(name)) throw Error('Unexpected module path ' + name)
  modules[name] = checked(name, expand(source(name)))
}

const scripts = compress(JSON.stringify(modules))
const core = compress(source('data/core.json'))
JSON.parse(source('data/core.json'))
const html = expand(source('shell.html')).replaceAll('@@version@@',version)
  .replace(/@@include:([\w/.-]+)@@/g, (_, file) => {
    const text = expand(source(file))
      .replace('/*@modules*/[]', () => manifest)
      .replace('@@core@@', () => core)
      .replace('@@scripts@@', () => scripts)
    if (file.endsWith('.js')) {
      if (/<\/script\b/i.test(text)) throw Error('Unsafe closing tag in ' + file)
      checked(file, text)
    }
    return text
  })
if (html.includes('@@include:') || !html.includes(scripts) || !html.includes(core) || !html.includes(manifest))
  throw Error('Check shell, loader and boot markers')
checked('scenery.js', readFileSync('scenery.js','utf8'))
const missing = JSON.parse(data('packs')).filter(k => !existsSync('map/' + k + '.js'))
if (missing.length) throw Error('Missing ' + missing.length + ' map files including map/' + missing[0] + '.js. Run from the complete game repository.')

const target = 'index.html'
if (process.argv.includes('--check')) {
  if (!existsSync(target) || readFileSync(target, 'utf8').replace(/\r\n/g,'\n') !== html)
    throw Error('index.html is out of date. Run node build.mjs')
  console.log('Build is current.')
} else {
  const temp = target + '.' + process.pid + '.tmp'
  try {
    writeFileSync(temp, html, {flag:'wx'})
    renameSync(temp, target)
  } finally { rmSync(temp,{force:true}) }
  console.log('Built index.html. Open it to play.')
}
console.log('Slijpe Streets ' + version + ' | ' + order.length + ' modules | ' + used.size + ' embedded data tables')
