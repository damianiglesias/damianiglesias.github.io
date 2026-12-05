// Post-build optimisations for dist/index.html:
//  1. inline the stylesheet (no render-blocking request; font URLs rewritten to ./assets/)
//  2. preload the main (latin) font file
//  3. add a Content-Security-Policy <meta> whose script hash is computed from the real inline script
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { buildPages } from './pages.mjs'

const assets = 'dist/assets'
const files = readdirSync(assets)
const cfg = JSON.parse(readFileSync('site.config.json', 'utf8'))
let html = readFileSync('dist/index.html', 'utf8')

const css = files.find((n) => /^index-.*\.css$/.test(n))
if (css) {
  const code = readFileSync(`${assets}/${css}`, 'utf8').replace(/url\(\.\//g, 'url(./assets/')
  html = html.replace(new RegExp(`<link rel="stylesheet"[^>]*${css}[^>]*>`), () => `<style>${code}</style>`)
}
const font = files.find((n) => /^inter-latin-opsz-normal-.*\.woff2$/.test(n))
if (font) html = html.replace('</head>', () => `<link rel="preload" href="./assets/${font}" as="font" type="font/woff2" crossorigin>\n</head>`)

const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`)
const gc = cfg.goatcounter
const csp = [
  "default-src 'self'",
  `script-src 'self' ${hashes.join(' ')}${gc ? ' https://gc.zgo.at' : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data:${gc ? ` https://${gc}.goatcounter.com` : ''}`,
  "font-src 'self'",
  `connect-src 'self'${gc ? ` https://${gc}.goatcounter.com` : ''}`,
  "object-src 'none'", "base-uri 'self'", "form-action 'self'", "manifest-src 'self'",
].join('; ')
if (!html.includes('<!--CSP-->')) throw new Error('CSP placeholder missing')
html = html.replace('<!--CSP-->', () => `<meta http-equiv="Content-Security-Policy" content="${csp}">`)
if (!hashes.length) throw new Error('no inline script found for the CSP hash')

writeFileSync('dist/index.html', html)
if (font) console.log(`pages: ${buildPages({ font, gc: cfg.goatcounter }).join(', ')}`)
console.log(`CSP ok (${hashes.length} inline script hash${hashes.length > 1 ? 'es' : ''}${gc ? `, goatcounter: ${gc}` : ', no analytics'})`)
