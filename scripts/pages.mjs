// Generates one static, crawlable HTML page per project (dist/<slug>/index.html), without JavaScript apart from the theme switch.
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { SITE, projects } from './projects.mjs'

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const THEME = 'try{var t=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.dataset.theme=t}catch(e){}'
const sha = (s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`

const css = (font) => `
@font-face{font-family:'Inter Variable';font-style:normal;font-display:swap;font-weight:100 900;src:url(../assets/${font}) format('woff2')}
:root{--bg:#0a0a0a;--panel:#121212;--line:#262626;--ink:#f4f4f5;--muted:#8b8b92;color-scheme:dark}
html[data-theme=light]{--bg:#fafafa;--panel:#fff;--line:#e4e4e7;--ink:#0a0a0a;--muted:#5a5a62;color-scheme:light}
*{box-sizing:border-box;margin:0}
body{background:var(--bg);color:var(--ink);font:400 17px/1.65 'Inter Variable',-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:760px;margin:0 auto;padding:72px 24px 96px}
a{color:inherit}
.back{display:inline-block;margin-bottom:48px;padding:8px 18px;border:1px solid var(--line);border-radius:999px;text-decoration:none;font-size:15px;color:var(--muted);transition:color .2s,border-color .2s}
.back:hover,.back:focus-visible{color:var(--ink);border-color:var(--ink)}
.kind{color:var(--muted);font-size:15px;font-weight:500}
h1{font-size:clamp(40px,8vw,72px);line-height:1.02;letter-spacing:-.03em;font-weight:700;margin:8px 0 20px}
.lead{font-size:20px;color:var(--muted);max-width:56ch}
h2{font-size:22px;letter-spacing:-.01em;margin:44px 0 14px}
ul.points{padding-left:1.1em;display:grid;gap:8px}
ul.points li::marker{color:var(--muted)}
ul.tags{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px;margin:32px 0}
.tags li{border:1px solid var(--line);border-radius:999px;padding:3px 12px;font-size:14px;color:var(--muted)}
.links{display:flex;flex-wrap:wrap;gap:12px;margin-top:8px}
.links a{padding:10px 20px;border:1px solid var(--line);border-radius:999px;text-decoration:none;font-weight:500;transition:background .2s,color .2s,border-color .2s}
.links a:hover,.links a:focus-visible{background:var(--ink);color:var(--bg);border-color:var(--ink)}
section.es{margin-top:64px;padding-top:8px;border-top:1px solid var(--line)}
footer{margin-top:72px;color:var(--muted);font-size:15px}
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
