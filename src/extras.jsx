import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { AnimatePresence, motion, useAnimationControls, useInView, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import Lenis from 'lenis'
import { LINKEDIN, useLang } from './i18n.jsx'
import cfg from '../site.config.json'

export const EMAIL = 'damian.iglcar@gmail.com'
export const GITHUB = 'https://github.com/damianiglesias'
export const PROJ = [['amnesiaos', 'AmnesiaOS', 'A'], ['omniform', 'Omniform', 'O'], ['filestudio', 'File Studio', 'F'], ['pihole', 'Pi-hole', 'P'], ['mchose', 'MCHOSE Linux Hub', 'M']]
export const WINDOWS = PROJ

/* ---------- icons ---------- */
export const Ic = ({ d, className = 'size-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>{d}</svg>
)
export const ICON = {
  home: <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  work: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  stack: <><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 13 9 5 9-5" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" /></>,
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
  github: <path d="M9 19c-4 1.5-4-2-6-2m12 4v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />,
  linkedin: <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>,
  lang: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></>,
  vcard: <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></>,
  sliders: <path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M1 14h6m2-6h6m2 8h6" />,
  code: <path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-10-2 12" />,
  term: <path d="m4 17 6-6-6-6m8 14h8" />,
  zap: <path d="M13 2 3 14h9l-1 8 10-12h-9z" />,
  shield: <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  keys: <><rect x="2" y="6" width="20" height="12" rx="2" /><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 8h.01M11 12h1v5h1" /></>,
  widgets: <><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><path d="M17 13v8M13 17h8" /></>,
  mission: <><rect x="2" y="4" width="8" height="6" rx="1" /><rect x="14" y="4" width="8" height="6" rx="1" /><rect x="2" y="14" width="20" height="6" rx="1" /></>,
  launchpad: <>{[5, 12, 19].flatMap((x) => [5, 12, 19].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.7" fill="currentColor" />))}</>,
}

/* ---------- motion preference (OS default, overridable from the control center) ---------- */
const msubs = new Set()
let motionOn = (() => {
  try { const s = localStorage.getItem('motion'); if (s === 'on') return true; if (s === 'off') return false } catch {}
  return !matchMedia('(prefers-reduced-motion: reduce)').matches
})()
document.documentElement.dataset.motion = motionOn ? 'on' : 'off'
export const getMotion = () => motionOn
export function setMotion(v) {
  motionOn = v
  document.documentElement.dataset.motion = v ? 'on' : 'off'
  try { localStorage.setItem('motion', v ? 'on' : 'off') } catch {}
  msubs.forEach((f) => f())
}
export function useMotion() {
  const [v, setV] = useState(motionOn)
  useEffect(() => { const f = () => setV(motionOn); msubs.add(f); return () => msubs.delete(f) }, [])
  return v
}

export const INTRO_DELAY = 0

/* ---------- accessibility preferences: text size, high contrast, reduced transparency ---------- */
const FS = { md: 1, lg: 1.12, xl: 1.25 }
const psubs = new Set()
const readPref = (k, d) => { try { return localStorage.getItem(`pref-${k}`) || d } catch { return d } }
const prefs = { text: readPref('text', 'md'), contrast: readPref('contrast', 'off'), transp: readPref('transp', 'normal'), sound: readPref('sound', 'off'), keys: readPref('keys', 'on') }
const applyPrefs = () => {
  const d = document.documentElement
  d.style.setProperty('--fs', FS[prefs.text] || 1); d.dataset.contrast = prefs.contrast; d.dataset.transparency = prefs.transp
}
applyPrefs()
export function setPref(k, v) {
  prefs[k] = v
  try { localStorage.setItem(`pref-${k}`, v) } catch {}
  applyPrefs(); psubs.forEach((f) => f())
}
export function usePref(k) {
  const [v, setV] = useState(prefs[k])
  useEffect(() => { const f = () => setV(prefs[k]); psubs.add(f); return () => psubs.delete(f) }, [k])
  return v
}

/* ---------- sounds (synthesised with Web Audio, off by default) ---------- */
let actx
export function play(name) {
  if (prefs.sound !== 'on') return
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)()
    if (actx.state === 'suspended') actx.resume()
    const t0 = actx.currentTime
    const note = (f1, f2, dur, vol, delay = 0) => {
      const o = actx.createOscillator(), g = actx.createGain()
      o.frequency.setValueAtTime(f1, t0 + delay); o.frequency.exponentialRampToValueAtTime(f2, t0 + delay + dur)
      g.gain.setValueAtTime(0.0001, t0 + delay); g.gain.exponentialRampToValueAtTime(vol, t0 + delay + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + delay + dur)
      o.connect(g).connect(actx.destination); o.start(t0 + delay); o.stop(t0 + delay + dur + 0.02)
    }
    const S = { tick: () => note(1400, 1000, 0.05, 0.035), pop: () => note(480, 820, 0.11, 0.05), close: () => note(520, 240, 0.16, 0.05), toggle: () => note(900, 900, 0.04, 0.04), ok: () => { note(660, 660, 0.08, 0.045); note(880, 880, 0.12, 0.045, 0.08) } }
    S[name]?.()
  } catch {}
}
export function useSounds() {
  useEffect(() => {
    const pop = () => play('pop'), ok = () => play('ok')
    const ev = ['open-palette', 'open-launchpad', 'open-mission', 'open-about', 'open-widgets', 'open-shortcuts']
    ev.forEach((e) => addEventListener(e, pop)); addEventListener('toast', ok)
    return () => { ev.forEach((e) => removeEventListener(e, pop)); removeEventListener('toast', ok) }
  }, [])
}

/* ---------- live numbers about this visit (Performance API) + clock ---------- */
const vitals = { fcp: null, lcp: null, cls: 0 }
try {
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.name === 'first-contentful-paint') vitals.fcp = e.startTime })).observe({ type: 'paint', buffered: true })
  new PerformanceObserver((l) => { const e = l.getEntries().at(-1); if (e) vitals.lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true })
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) vitals.cls += e.value })).observe({ type: 'layout-shift', buffered: true })
} catch {}
export function pageStats() {
  const nav = performance.getEntriesByType('navigation')[0]
  const bytes = performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || r.encodedBodySize || 0), 0) + (nav?.transferSize || nav?.encodedBodySize || 0)
  return { kb: Math.round(bytes / 1024), load: nav ? Math.round(nav.loadEventEnd || nav.domContentLoadedEventEnd) : null, net: navigator.connection?.effectiveType || null, ...vitals }
}
export function useClock() {
  const f = () => new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date())
  const [v, setV] = useState(f)
  useEffect(() => { const id = setInterval(() => setV(f()), 15000); return () => clearInterval(id) }, [])
  return v
}

/* ---------- theme store + circular View Transition ---------- */
const subs = new Set()
const getTheme = () => document.documentElement.dataset.theme || 'dark'
export function setTheme(n, from) {
  play('toggle')
  const apply = () => {
    document.documentElement.dataset.theme = n
    try { localStorage.setItem('theme', n) } catch {}
    subs.forEach((f) => f())
  }
  if (!document.startViewTransition || !motionOn) return apply()
  const x = from?.x ?? innerWidth / 2, y = from?.y ?? innerHeight / 2
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const vt = document.startViewTransition(() => flushSync(apply))
  vt.ready.then(() => document.documentElement.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
  )).catch(() => {})
}
export function useTheme() {
  const [th, setTh] = useState(getTheme)
  useEffect(() => { const f = () => setTh(getTheme()); subs.add(f); return () => subs.delete(f) }, [])
  return th
}

/* ---------- window store (open / minimized / closed) ---------- */
const wins = Object.fromEntries(WINDOWS.map(([id]) => [id, { s: id === 'terminal' ? 'closed' : 'open', restore: false }]))
const wsubs = new Set()
export const getWin = (id) => wins[id]
export function winSet(id, s, restore = false) { wins[id] = { s, restore }; wsubs.forEach((f) => f()) }
export function useWin(id) {
  const [v, setV] = useState(wins[id])
  useEffect(() => { const f = () => setV(wins[id]); wsubs.add(f); return () => wsubs.delete(f) }, [id])
  return v
}
export function useWinsAll() {
  const [v, setV] = useState({ ...wins })
  useEffect(() => { const f = () => setV({ ...wins }); wsubs.add(f); return () => wsubs.delete(f) }, [])
  return v
}
export function dockTarget() {
  const d = document.querySelector('[data-dock-root]')?.getBoundingClientRect()
  return d ? { x: d.right - 34, y: d.top + d.height / 2 } : { x: innerWidth / 2, y: innerHeight - 40 }
}
export function openWin(id) { if (wins[id] && wins[id].s !== 'open') winSet(id, 'open', true) }
export function scrollToId(id) { const a = document.createElement('a'); a.href = `#${id}`; document.body.appendChild(a); a.click(); a.remove() }
export function openProject(id) { openWin(id); scrollToId('work') }
export function openTerminal() { scrollToId('terminal'); setTimeout(() => window.dispatchEvent(new Event('focus-terminal')), 900) }

/* ---------- small actions ---------- */
export const toast = (m) => window.dispatchEvent(new CustomEvent('toast', { detail: m }))
export async function copyEmail() {
  try { await navigator.clipboard.writeText(EMAIL); return true } catch {}
  try {
    const t = document.createElement('textarea'); t.value = EMAIL; t.style.cssText = 'position:fixed;opacity:0'
    document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok
  } catch { return false }
}
export function downloadVcard() {
  const v = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:Damian Iglesias', 'N:Iglesias;Damian;;;', 'TITLE:Systems Administration and Networking Student', `EMAIL;TYPE=INTERNET:${EMAIL}`, 'URL:https://damianiglesias.github.io', `URL:${GITHUB}`, `URL:${LINKEDIN}`, 'END:VCARD'].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([v], { type: 'text/vcard' })); a.download = 'damian-iglesias.vcf'
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/* ---------- smooth scroll (Lenis) + anchors ---------- */
export function useLenis() {
  const on = useMotion()
  useEffect(() => {
    // always open at the very top: no restored scroll, no stale #hash
    history.scrollRestoration = 'manual'
    if (location.hash) history.replaceState(null, '', location.pathname + location.search)
    scrollTo(0, 0)
  }, [])
  useEffect(() => {
    let lenis = null, raf
    const start = () => { if (!on) return; lenis = new Lenis({ lerp: 0.1 }); const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop) }; raf = requestAnimationFrame(loop) }
    const idle = 'requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 300)
    const click = (e) => {
      const a = e.target.closest?.('a[href^="#"]'); if (!a) return
      let el; try { el = document.querySelector(a.getAttribute('href')) } catch {}
      if (!el) return
      e.preventDefault()
      const y = Math.max(0, el.getBoundingClientRect().top + scrollY + (parseFloat(getComputedStyle(el).paddingTop) || 0) - 96)
      if (lenis) lenis.scrollTo(y); else scrollTo({ top: y, behavior: 'auto' })
    }
    document.addEventListener('click', click)
    return () => { if ('cancelIdleCallback' in window) cancelIdleCallback(idle); else clearTimeout(idle); cancelAnimationFrame(raf); document.removeEventListener('click', click); lenis?.destroy() }
  }, [on])
}

/* ---------- scroll progress + text reveal ---------- */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const x = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })
  return <motion.div style={{ scaleX: x }} className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-ink" aria-hidden="true" />
}
function Word({ w, p, a, b }) {
  const o = useTransform(p, [a, b], [0.55, 1])
  return <motion.span style={{ opacity: o }} className="mr-[.25em] inline-block">{w}</motion.span>
}
export function TextReveal() {
  const { t } = useLang()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.5'] })
  const words = t('reveal').split(' ')
  return (
    <section className="py-24 md:py-40">
      <div className="mx-auto max-w-[1080px] px-6">
        <p ref={ref} className="max-w-[900px] font-display text-[clamp(30px,5.2vw,64px)] font-bold leading-[1.1] tracking-[-.02em]">
          {words.map((w, i) => <Word key={i + w} w={w} p={scrollYProgress} a={i / words.length} b={(i + 1) / words.length} />)}
        </p>
      </div>
    </section>
  )
}

/* ---------- toast (macOS notification style) ---------- */
export function Toast() {
  const [m, setM] = useState(null)
  useEffect(() => {
    let id
    const h = (e) => { setM(e.detail); clearTimeout(id); id = setTimeout(() => setM(null), 2200) }
    addEventListener('toast', h)
    return () => { removeEventListener('toast', h); clearTimeout(id) }
  }, [])
  return (
    <AnimatePresence>
      {m && <motion.div role="status" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
        className="fixed right-4 top-20 z-[80] rounded-2xl border border-line bg-panel/80 px-4 py-3 text-[length:calc(15px*var(--fs,1))] shadow-lg backdrop-blur-xl">{m}</motion.div>}
    </AnimatePresence>
  )
}

/* ---------- greeting: the first screen of the page, part of the scroll ---------- */
const HELLOS = ['Hello', 'Hola', 'Bonjour', 'Ciao', 'こんにちは', '안녕하세요', 'Hallo', 'Olá']
export function Greeting() {
  const on = useMotion()
  const ref = useRef(null)
  const ticks = useRef(0)
  const visible = useInView(ref)
  const [i, setI] = useState(0)
  const [run, setRun] = useState(false)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const opacity = useTransform(p, [0, 0.75], [1, 0]), y = useTransform(p, [0, 1], [0, -90])
  const scale = useTransform(p, [0, 1], [1, 0.88])
  const filter = useTransform(p, (v) => (v < 0.003 ? 'none' : `blur(${(v * 14).toFixed(1)}px)`))
  // it waits for the page to settle, goes through the list twice, then rests on "Hello" (a click replays it)
  useEffect(() => {
    if (!on) return
    const id = setTimeout(() => setRun(true), 2200)
    return () => clearTimeout(id)
  }, [on])
  useEffect(() => {
    if (!run || !visible) return
    const id = setInterval(() => {
      if (document.hidden) return
      ticks.current += 1
      if (ticks.current >= HELLOS.length * 2) { ticks.current = 0; setI(0); setRun(false) } else setI(ticks.current % HELLOS.length)
    }, 800)
    return () => clearInterval(id)
  }, [run, visible])
  return (
    <section id="top" ref={ref} aria-hidden="true" onClick={() => { if (on && !run) { ticks.current = 0; setRun(true) } }} className="relative flex min-h-svh items-center justify-center overflow-hidden">
      <motion.div style={{ opacity, y, scale, filter }} className="flex items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.2 }}
            className="font-display text-[clamp(56px,13vw,170px)] font-bold leading-none tracking-[-.04em]">{HELLOS[i]}</motion.span>
        </AnimatePresence>
      </motion.div>
      <motion.span animate={on ? { y: [0, 8, 0] } : {}} transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }} className="absolute bottom-28 text-muted">
        <Ic d={<path d="m6 9 6 6 6-6" />} className="size-6" />
      </motion.span>
    </section>
  )
}

/* ---------- focus trap for dialogs: keeps Tab inside, restores focus on close ---------- */
export function useFocusTrap(open) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    const key = (e) => {
      if (e.key !== 'Tab' || !ref.current) return
      const f = [...ref.current.querySelectorAll('button,input,a[href],[tabindex]:not([tabindex="-1"])')].filter((el) => !el.disabled && el.offsetParent !== null)
      if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('keydown', key); prev?.focus?.() }
  }, [open])
  return ref
}

/* ---------- visible close button for panels and dialogs ---------- */
export function CloseButton({ onClick, className = '' }) {
  const { t } = useLang()
  return (
    <button type="button" aria-label={t('close')} title={t('close')} onClick={onClick}
      className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line text-muted transition-colors hover:bg-ink hover:text-bg ${className}`}>
      <Ic d={<path d="M6 6l12 12M18 6 6 18" />} className="size-4" />
    </button>
  )
}

/* ---------- control center ---------- */
function Seg({ value, options, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full border border-line bg-bg/60 p-0.5 text-[length:calc(13px*var(--fs,1))] font-medium">
      {options.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={(e) => onChange(v, e)}
          className={`cursor-pointer rounded-full px-3 py-1 transition-colors ${value === v ? 'bg-ink text-bg' : 'text-muted hover:text-ink'}`}>{l}</button>
      ))}
    </div>
  )
}
const Sw = ({ on, onClick, label }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onClick} className={`h-6 w-10 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors ${on ? 'bg-ink' : 'bg-line'}`}>
    <span className={`block size-5 rounded-full transition-transform ${on ? 'translate-x-4 bg-bg' : 'bg-muted'}`} />
  </button>
)
const Row = ({ label, children }) => (
  <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-bg/50 px-3.5 py-2.5 text-[length:calc(14px*var(--fs,1))]"><span>{label}</span>{children}</div>
)
export function ControlCenter() {
  const { t, lang, setLang } = useLang()
  const theme = useTheme()
  const on = useMotion()
  const text = usePref('text'), contrast = usePref('contrast'), transp = usePref('transp'), sound = usePref('sound'), keys = usePref('keys')
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const c = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    const k = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', c); document.addEventListener('keydown', k)
    return () => { document.removeEventListener('pointerdown', c); document.removeEventListener('keydown', k) }
  }, [])
  return (
    <div ref={ref} className="relative flex">
      <button type="button" aria-label={t('cc')} aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex cursor-pointer text-muted transition-colors hover:text-ink">
        <Ic d={ICON.gear} className="size-[18px]" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div data-lenis-prevent initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.97 }} transition={{ duration: 0.16 }}
            style={{ transformOrigin: 'top right' }}
            className="absolute right-[-16px] top-[calc(100%+26px)] flex max-h-[75vh] w-[300px] flex-col gap-2 overflow-auto overscroll-contain rounded-3xl border border-line bg-panel/85 p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,.65)] backdrop-blur-2xl">
            <Row label={t('cc_appearance')}><Seg label={t('cc_appearance')} value={theme} options={[['light', t('cc_light')], ['dark', t('cc_dark')]]} onChange={(v, e) => setTheme(v, { x: e.clientX, y: e.clientY })} /></Row>
            <Row label={t('lang')}><Seg label={t('lang')} value={lang} options={[['en', 'EN'], ['es', 'ES']]} onChange={(v) => setLang(v)} /></Row>
            <Row label={t('cc_anim')}><Sw on={on} label={t('cc_anim')} onClick={() => setMotion(!on)} /></Row>
            <Row label={t('cc_text')}><Seg label={t('cc_text')} value={text} options={[['md', 'A'], ['lg', 'A+'], ['xl', 'A++']]} onChange={(v) => setPref('text', v)} /></Row>
            <Row label={t('cc_contrast')}><Sw on={contrast === 'high'} label={t('cc_contrast')} onClick={() => setPref('contrast', contrast === 'high' ? 'off' : 'high')} /></Row>
            <Row label={t('cc_transp')}><Sw on={transp === 'reduced'} label={t('cc_transp')} onClick={() => setPref('transp', transp === 'reduced' ? 'normal' : 'reduced')} /></Row>
            <Row label={t('cc_sound')}><Sw on={sound === 'on'} label={t('cc_sound')} onClick={() => { const n = sound === 'on' ? 'off' : 'on'; setPref('sound', n); play('pop') }} /></Row>
            <Row label={t('cc_keys')}><Sw on={keys === 'on'} label={t('cc_keys')} onClick={() => setPref('keys', keys === 'on' ? 'off' : 'on')} /></Row>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------- macOS-style dock (essentials only): magnification, bounce, section links ---------- */
function useActive(ids) {
  const [a, setA] = useState(ids[0])
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setA(e.target.id) }), { rootMargin: '-45% 0px -50% 0px' })
    ids.forEach((i) => { const el = document.getElementById(i); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])
  return a
}
function DockItem({ it, mx, active, base }) {
  const ref = useRef(null)
  const bounce = useAnimationControls()
  const on = useMotion()
  const dist = useTransform(mx, (v) => { const r = ref.current?.getBoundingClientRect(); return r ? v - (r.x + r.width / 2) : Infinity })
  const size = useSpring(useTransform(dist, [-140, 0, 140], on ? [base, base * 1.75, base] : [base, base, base]), { stiffness: 320, damping: 24, mass: 0.4 })
  return (
    <motion.div ref={ref} animate={bounce} className={`group relative flex-col items-center ${it.desk ? 'hidden sm:flex' : 'flex'}`}>
      <span className="pointer-events-none absolute -top-10 whitespace-nowrap rounded-lg border border-line bg-panel/90 px-2.5 py-1 text-xs opacity-0 backdrop-blur-md transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">{it.label}</span>
      <motion.a href={it.href} {...(it.ext ? { target: '_blank', rel: 'noopener' } : {})} aria-label={it.label} style={{ width: size, height: size }} className="dtile flex cursor-pointer items-center justify-center rounded-[24%] text-ink"
        onClick={() => { play('tick'); if (on) bounce.start({ y: [0, -16, 0, -6, 0], transition: { duration: 0.6 } }) }}>
        <Ic d={ICON[it.k]} className="size-[48%]" />
      </motion.a>
      <span className={`mt-1 size-1 rounded-full bg-ink transition-opacity ${active ? 'opacity-80' : 'opacity-0'}`} />
    </motion.div>
  )
}
export function Dock() {
  const { t } = useLang()
  const active = useActive(['top', 'work', 'stack', 'terminal', 'contact'])
  const mx = useMotionValue(Infinity)
  const base = useRef(innerWidth < 640 ? 36 : 44).current
  const items = [
    { k: 'home', label: t('home'), href: '#top', id: 'top' },
    { k: 'work', label: t('nav_work'), href: '#work', id: 'work' },
    { k: 'stack', label: t('nav_stack'), href: '#stack', id: 'stack' },
    { k: 'term', label: 'Terminal', href: '#terminal', id: 'terminal' },
    { k: 'mail', label: t('nav_contact'), href: '#contact', id: 'contact' },
    'sep-d',
    { k: 'github', label: 'GitHub', href: GITHUB, ext: true, desk: true },
    { k: 'linkedin', label: 'LinkedIn', href: LINKEDIN, ext: true, desk: true },
  ]
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-50 flex justify-center px-2">
      <motion.div data-dock-root role="toolbar" aria-label="Dock" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6, type: 'spring', stiffness: 200, damping: 22 }}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
          const f = [...e.currentTarget.querySelectorAll('a,button')].filter((el) => el.offsetParent !== null)
          const i = f.indexOf(document.activeElement); if (i < 0) return
          e.preventDefault(); f[(i + (e.key === 'ArrowRight' ? 1 : -1) + f.length) % f.length].focus()
        }}
        onPointerMove={(e) => { if (e.pointerType === 'mouse') mx.set(e.clientX) }} onPointerLeave={() => mx.set(Infinity)}
        className="pointer-events-auto flex h-[66px] items-end gap-1.5 rounded-[22px] border border-line bg-bg/60 px-2.5 pb-2 backdrop-blur-xl sm:gap-2 sm:px-3">
        {items.map((it) => typeof it === 'string'
          ? <span key={it} className="mb-3 hidden h-9 w-px self-end bg-line sm:block" aria-hidden="true" />
          : <DockItem key={it.k} it={it} mx={mx} base={base} active={it.id === active} />)}
      </motion.div>
    </div>
  )
}

/* ---------- privacy-friendly visit counter (GoatCounter): only if a code is set in site.config.json ---------- */
export function useAnalytics() {
  useEffect(() => {
    const code = cfg.goatcounter
    if (!code || navigator.doNotTrack === '1') return
    const id = setTimeout(() => {
      const s = document.createElement('script')
      s.async = true; s.dataset.goatcounter = `https://${code}.goatcounter.com/count`; s.src = 'https://gc.zgo.at/count.js'
      document.body.appendChild(s)
    }, 2000)
    return () => clearTimeout(id)
  }, [])
}

/* ---------- keyboard shortcuts (list is shown in the page, in the "?" dialog, and drives the single-key handler) ---------- */
export const SHORTCUTS = [
  [['Ctrl', 'Space'], 'k_search'], [['Ctrl', 'K'], 'k_search'], [['/'], 'k_search'], [['?'], 'k_help'], [['Esc'], 'k_close'],
  [['L'], 'k_launchpad'], [['M'], 'k_mc'], [['Ctrl', '↑'], 'k_mc'], [['W'], 'k_widgets'], [['A'], 'k_about'], [['T'], 'k_term'], [['D'], 'k_theme'], [['C'], 'k_copy'],
  [['←', '→'], 'k_dock'], [['Space'], 'k_ql'], [['↑', '↓'], 'k_hist'], [['Tab'], 'k_tab'], [['Ctrl', 'L'], 'k_clear'],
]
export function useShortcuts() {
  useEffect(() => {
    const k = (e) => {
      if (prefs.keys !== 'on' || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      const el = e.target
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable) return
      const key = e.key.toLowerCase()
      const ev = { l: 'open-launchpad', m: 'open-mission', w: 'open-widgets', a: 'open-about', '/': 'open-palette' }[key]
      if (ev) { e.preventDefault(); window.dispatchEvent(new Event(ev)) }
      else if (key === 't') { e.preventDefault(); openTerminal() }
      else if (key === 'd') { e.preventDefault(); setTheme(getTheme() === 'dark' ? 'light' : 'dark') }
      else if (key === 'c') { e.preventDefault(); copyEmail().then((ok) => ok && toast(document.documentElement.lang === 'es' ? 'Correo copiado al portapapeles' : 'Email copied to clipboard')) }
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [])
}
