// Generates one static, crawlable HTML page per project (dist/<slug>/index.html), without JavaScript apart from the theme switch.
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { SITE, projects } from './projects.mjs'

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const THEME = 'try{var t=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.dataset.theme=t}catch(e){}'
const sha = (s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`

// A noise texture matching the site's shader-grain hero, rendered here as a pure-CSS/SVG data URI
// (no WebGL, no extra JS, same "no-JS-except-theme" constraint as the rest of this page) so these
// static project pages don't feel like a completely different, unstyled site compared to the home page.
const GRAIN = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E"

const css = (font) => `
@font-face{font-family:'Inter Variable';font-style:normal;font-display:swap;font-weight:100 900;src:url(../assets/${font}) format('woff2')}
:root{--bg:#0a0a0a;--panel:#121212;--line:#262626;--ink:#f4f4f5;--muted:#8b8b92;--tc:color-mix(in srgb, var(--ink) 15%, transparent);color-scheme:dark}
html[data-theme=light]{--bg:#fafafa;--panel:#fff;--line:#e4e4e7;--ink:#0a0a0a;--muted:#5a5a62;color-scheme:light}
*{box-sizing:border-box;margin:0}
body{position:relative;background:var(--bg);color:var(--ink);font:400 17px/1.65 'Inter Variable',-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',system-ui,sans-serif;-webkit-font-smoothing:antialiased;min-height:100vh}
body::before{content:'';position:fixed;inset:0;z-index:0;pointer-events:none;background-image:url("${GRAIN}");background-size:180px 180px}
main{position:relative;z-index:1;max-width:760px;margin:0 auto;padding:72px 24px 96px}
a{color:inherit}
.back{display:inline-flex;align-items:center;gap:6px;margin-bottom:56px;padding:9px 20px 9px 16px;border:1px solid transparent;background:linear-gradient(var(--panel),var(--panel)) padding-box,var(--line) border-box;border-radius:999px;text-decoration:none;font-size:14px;font-weight:500;color:var(--muted);transition:color .25s,background .25s}
.back:hover,.back:focus-visible{color:var(--ink);background:linear-gradient(var(--panel),var(--panel)) padding-box,var(--ink) border-box}
.kind{display:inline-flex;align-items:center;gap:8px;color:var(--muted);font-size:14px;font-weight:600;letter-spacing:.02em;text-transform:uppercase}
.kind::before{content:'';width:7px;height:7px;border-radius:999px;background:#34d399;box-shadow:0 0 0 3px color-mix(in srgb, #34d399 20%, transparent)}
h1{font-size:clamp(42px,8vw,76px);line-height:1;letter-spacing:-.03em;font-weight:800;margin:14px 0 20px;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','Inter Variable',system-ui,sans-serif}
.lead{font-size:20px;color:var(--muted);max-width:56ch}
h2{font-size:15px;font-weight:600;letter-spacing:.02em;text-transform:uppercase;color:var(--muted);margin:48px 0 18px}
ul.points{list-style:none;padding:0;display:grid;gap:12px}
ul.points li{position:relative;padding-left:1.35em}
ul.points li::before{content:'';position:absolute;left:0;top:.65em;width:6px;height:6px;border-radius:999px;background:var(--muted)}
ul.tags{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px;margin:36px 0}
.tags li{border:1px solid transparent;background:linear-gradient(var(--panel),var(--panel)) padding-box,var(--tc) border-box;border-radius:999px;padding:5px 14px;font-size:13.5px;font-weight:500;color:var(--muted)}
.links{display:flex;flex-wrap:wrap;gap:12px;margin-top:4px}
.links a{padding:11px 22px;border:1px solid var(--line);border-radius:999px;text-decoration:none;font-weight:600;font-size:15px;transition:background-color .25s,border-color .25s,color .25s}
.links a:hover,.links a:focus-visible{border-color:var(--ink);background:color-mix(in srgb, var(--ink) 8%, transparent)}
section.es{margin-top:72px;padding-top:40px;position:relative}
section.es::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,var(--line),transparent 70%)}
footer{margin-top:80px;padding-top:28px;position:relative;color:var(--muted);font-size:14.5px;display:flex;gap:6px;flex-wrap:wrap}
footer::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,var(--line),transparent 70%)}
footer a{text-decoration:none;padding-bottom:1px;background:linear-gradient(var(--line),var(--line)) 0 100%/100% 1px no-repeat;transition:background-size .25s}
footer a:hover,footer a:focus-visible{background:linear-gradient(var(--ink),var(--ink)) 0 100%/100% 1px no-repeat}
:focus-visible{outline:2px solid var(--ink);outline-offset:3px;border-radius:6px}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`

export function buildPages({ font, gc, root = 'dist' }) {
  const out = []
  for (const p of projects) {
    const url = `${SITE}/${p.slug}/`
    const ld = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'SoftwareSourceCode', '@id': `${url}#project`, name: p.name, description: p.desc, url, codeRepository: p.repo, ...(p.lang ? { programmingLanguage: p.lang } : {}), author: { '@type': 'Person', name: 'Damián Iglesias Carstea', alternateName: 'Damian Iglesias', url: `${SITE}/` } },
        { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Damian Iglesias', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: p.name, item: url }] },
      ],
    })
    const csp = ["default-src 'self'", `script-src 'self' ${sha(THEME)}${gc ? ' https://gc.zgo.at' : ''}`, "style-src 'self' 'unsafe-inline'", `img-src 'self' data:${gc ? ` https://${gc}.goatcounter.com` : ''}`, "font-src 'self'", `connect-src 'self'${gc ? ` https://${gc}.goatcounter.com` : ''}`, "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join('; ')
    const block = (l) => `<p class="kind">${esc(p.kind[l])}</p>\n<p class="lead">${esc(p.lead[l])}</p>\n<ul class="points">${p.points[l].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
    const html = `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="strict-origin-when-cross-origin">
<script>${THEME}</script>
<title>${esc(p.title)} · Damian Iglesias</title>
<meta name="description" content="${esc(p.desc)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="color-scheme" content="dark light">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/svg+xml" href="../favicon.svg">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Damian Iglesias">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(p.title)}">
<meta name="twitter:description" content="${esc(p.desc)}">
<meta name="twitter:image" content="${SITE}/og.png">
<script type="application/ld+json">${ld}</script>
<link rel="preload" href="../assets/${font}" as="font" type="font/woff2" crossorigin>
<style>${css(font)}</style>
</head>
<body>
<main>
<a class="back" href="../">← damianiglesias.github.io</a>
<article>
<h1>${esc(p.name)}</h1>
${block('en')}
<ul class="tags" aria-label="Technologies">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
<nav class="links" aria-label="Links">${p.links.map(([l, h]) => `<a href="${esc(h)}" target="_blank" rel="noopener">${esc(l)}</a>`).join('')}</nav>
<section class="es" lang="es">
<h2>Resumen en español</h2>
${block('es')}
</section>
</article>
<footer><a href="../">Damian Iglesias</a> · <a href="https://github.com/damianiglesias" target="_blank" rel="noopener">GitHub</a> · <a href="https://www.linkedin.com/in/dami%C3%A1n-iglesias-804973407" target="_blank" rel="noopener">LinkedIn</a></footer>
</main>
${gc ? `<script data-goatcounter="https://${gc}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>` : ''}
</body>
</html>
`
    mkdirSync(`${root}/${p.slug}`, { recursive: true })
    writeFileSync(`${root}/${p.slug}/index.html`, html)
    out.push(p.slug)
  }
  return out
}
