import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLang, useT, LINKEDIN } from './i18n.jsx'
import { ControlCenter, INTRO_DELAY, Ic, ICON, dockTarget, getMotion, play, setTheme, toast, useClock, useFocusTrap, useMotion, useTheme, useWin, useWinsAll, winSet } from './extras.jsx'
import StaticWindow from './StaticWindow.jsx'
import { toolDesc } from './tools.js'

const ShaderBackground = lazy(() => import('./lazy/Shader.jsx'))
import { AnimatePresence, motion, useAnimationControls, useDragControls, useInView, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'

const EMAIL = 'damian.iglcar@gmail.com'

const projects = [
  { id: 'omniform', kind: 'k_app', title: 'Omniform', text: 'p_omni',
    tags: ['Tauri', 'React', 'Rust'],
    links: [['l_page', './omniform/'], ['l_dl', 'https://github.com/damianiglesias/omniform/releases'], ['l_gh', 'https://github.com/damianiglesias/omniform'], ['l_docs', 'https://mintlify.wiki/damianiglesias/omniform']] },
  { id: 'pihole', kind: 'k_auto', title: 'Pi-hole & Unbound deploy', text: 'p_pihole',
    tags: ['Bash', 'Ansible', 'Docker'],
    links: [['l_page', './pihole/'], ['l_gh', 'https://github.com/damianiglesias/pihole-ubuntu-deploy'], ['l_docs', 'https://mintlify.wiki/damianiglesias/pihole-ubuntu-deploy/components/log2ram']] },
  { id: 'mchose', kind: 'k_app', title: 'MCHOSE Linux Hub', text: 'p_mchose',
    tags: ['Python', 'GTK4', 'libadwaita'],
    links: [['l_page', './mchose/'], ['l_gh', 'https://github.com/damianiglesias/mchose-hub-linux']] },
]

const stack = [['s_prog', 's_prog_d'], ['s_linux', 's_linux_d'], ['s_auto', 's_auto_d'], ['s_net', 's_net_d'], ['s_virt', 's_virt_d'], ['s_sec', 's_sec_d']]

const I = ({ children }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)
const MailIcon = () => <I><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></I>

const Section = ({ id, children }) => (
  <section id={id} className="py-20 md:py-[110px]"><div className="mx-auto max-w-[1080px] px-6">{children}</div></section>
)
const H2 = ({ children }) => (
  <h2 className="mb-3.5 font-display text-[clamp(32px,5vw,52px)] font-bold leading-[1.05] tracking-[-.02em]">{children}</h2>
)

function NavClock() {
  const t = useT()
  const time = useClock()
  return <button type="button" onClick={() => window.dispatchEvent(new Event('open-widgets'))} aria-label={t('widgets')} className="hidden cursor-pointer text-[length:calc(14px*var(--fs,1))] tabular-nums text-muted transition-colors hover:text-ink sm:block">{time}</button>
}

/* Aceternity-style floating navbar: hides on scroll down, stays while using its links, with language and theme toggles */
export function FloatingNav() {
  const { scrollY } = useScroll()
  const { lang, setLang, t } = useLang()
  const [show, setShow] = useState(true)
  const theme = useTheme()
  const locked = useRef(false), timer = useRef(0)
  useEffect(() => {
    const click = (e) => {
      if (!e.target.closest('a[href^="#"]')) return
      locked.current = true; setShow(true)
      clearTimeout(timer.current); timer.current = setTimeout(() => { locked.current = false }, 1500)
    }
    document.addEventListener('click', click)
    return () => document.removeEventListener('click', click)
  }, [])
  useMotionValueEvent(scrollY, 'change', (v) => {
    if (locked.current) {
      setShow(true)
      clearTimeout(timer.current); timer.current = setTimeout(() => { locked.current = false }, 250)
      return
    }
    setShow(v < 80 || v < (scrollY.getPrevious() ?? 0))
  })
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <motion.nav aria-label="Main"
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: show ? 0 : -90, opacity: show ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="pointer-events-auto flex items-center gap-4 rounded-full border border-line bg-bg/70 px-5 py-2.5 text-[length:calc(15px*var(--fs,1))] backdrop-blur-md sm:gap-6 sm:px-6"
      >
        <a href="#top" className="hidden font-display font-bold md:block">Damian Iglesias</a>
        {[['work', 'nav_work'], ['stack', 'nav_stack'], ['contact', 'nav_contact']].map(([id, k]) => (
          <a key={id} href={`#${id}`} className="text-muted transition-colors hover:text-ink">{t(k)}</a>
        ))}
        <span className="h-4 w-px bg-line" aria-hidden="true" />
        <NavClock />
        <ControlCenter />
      </motion.nav>
    </div>
  )
}

/* React Bits-style BlurText: words blur in one by one */
function BlurText({ text }) {
  return (
    <span>
      {text.split(' ').map((w, i) => (
        <motion.span key={i} className="mr-[.25em] inline-block"
          initial={{ filter: 'blur(14px)', opacity: 0, y: 30 }}
          whileInView={{ filter: 'blur(0px)', opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.8, delay: INTRO_DELAY + i * 0.15, ease: [0.2, 0.8, 0.2, 1] }}>{w}</motion.span>
      ))}
    </span>
  )
}

function Roll({ children }) {
  return <span>{children}</span>
}

/* Encrypt-style label: scrambles and resolves left to right when the parent button is hovered */
function Scramble({ text }) {
  const [out, setOut] = useState(text)
  const ref = useRef(null), raf = useRef(0)
  useEffect(() => {
    setOut(text)
    const el = ref.current?.closest('button,a')
    if (!el || !getMotion()) return
    const chars = '!<>-_/[]{}=+*^?#01'
    const run = () => {
      cancelAnimationFrame(raf.current)
      const t0 = performance.now(), dur = 550
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / dur), n = Math.floor(p * text.length)
        setOut(text.split('').map((c, i) => (i < n || c === ' ' ? c : chars[(Math.random() * chars.length) | 0])).join(''))
        if (p < 1) raf.current = requestAnimationFrame(tick); else setOut(text)
      }
      raf.current = requestAnimationFrame(tick)
    }
    el.addEventListener('pointerenter', run)
    return () => { el.removeEventListener('pointerenter', run); cancelAnimationFrame(raf.current) }
  }, [text])
  return (
    <span ref={ref} className="relative inline-block whitespace-nowrap">
      <span className="opacity-0">{text}</span>
      <span aria-hidden="true" className="absolute inset-0">{out}</span>
    </span>
  )
}

const btn = 'group relative inline-flex cursor-pointer items-center gap-2.5 rounded-full px-6 py-3 font-medium'
const main = `${btn} mbtn splash`
const outline = `${btn} obtn splash`

export function Hero() {
  const t = useT()
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, amount: 0.05 })
  return (
    <header ref={ref} id="hero" className="relative flex min-h-svh items-center overflow-hidden">
      {seen && <Suspense fallback={null}><ShaderBackground /></Suspense>}
      <div className="veil pointer-events-none absolute inset-0" />
      <div className="relative z-10 mx-auto w-full max-w-[1080px] px-6">
        <div className="mb-5 flex items-center gap-2.5 text-[length:calc(15px*var(--fs,1))]">
          <span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="relative inline-flex size-2.5 rounded-full bg-emerald-400" /></span>
          <span className="shiny">{t('status')}</span>
        </div>
        <h1 className="font-display text-[clamp(48px,10vw,128px)] font-bold leading-[.95] tracking-[-.03em]"><BlurText text="Damian Iglesias" /></h1>
        <motion.p initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.7 + INTRO_DELAY, duration: 0.8 }}
          className="my-7 max-w-[520px] text-[length:calc(19px*var(--fs,1))] text-muted">
          {t('lead')}
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.9 + INTRO_DELAY, duration: 0.8 }} className="flex flex-wrap gap-3.5">
          <a href="#work" className={main}><Roll>{t('see')}</Roll></a>
          <a href="https://github.com/damianiglesias" target="_blank" rel="noopener" className={outline}><Roll>GitHub</Roll></a>
          <a href={LINKEDIN} target="_blank" rel="noopener" className={outline}><Roll>LinkedIn</Roll></a>
        </motion.div>
      </div>
    </header>
  )
}

let zTop = 5
/* macOS-style window: traffic lights, drag by the title bar, genie-like minimize into the dock, 3D tilt */
export function WindowFrame({ id, title, big, max: maxDeg = 6, area, className = '', bodyClass = '', children }) {
  const t = useT()
  const win = useWin(id)
  const motionOn = useMotion()
  const wrap = useRef(null), art = useRef(null)
  const ctl = useAnimationControls(), dc = useDragControls()
  const [z, setZ] = useState(1), [wide, setWide] = useState(false)
  const inView = useInView(wrap, { once: true, margin: '-60px' })
  const px = useMotionValue(0), py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 160, damping: 18 }), sy = useSpring(py, { stiffness: 160, damping: 18 })
  const max = motionOn ? maxDeg : 0, k = motionOn ? 1 : 0
  const rotateY = useTransform(sx, [-0.5, 0.5], [-max, max])
  const rotateX = useTransform(sy, [-0.5, 0.5], [max, -max])
  const layer = (d) => ({ x: useTransform(sx, [-0.5, 0.5], [-d * k, d * k]), y: useTransform(sy, [-0.5, 0.5], [-d * k, d * k]) })
  const l1 = layer(10), l2 = layer(6), l3 = layer(3)
  const rest = { opacity: 1, x: 0, y: 0, scaleX: 1, scaleY: 1 }

  useEffect(() => { // first reveal
    if (win.s === 'open' && !win.restore && inView) ctl.start({ ...rest, transition: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] } })
  }, [inView, win.s, win.restore])
  useEffect(() => { // fly back out of the dock
    if (win.s !== 'open' || !win.restore || !wrap.current) return
    if (!motionOn) { ctl.set(rest); winSet(id, 'open', false); return }
    play('pop')
    const r = wrap.current.getBoundingClientRect(), d = dockTarget()
    ctl.set({ opacity: 0, x: d.x - (r.x + r.width / 2), y: d.y - (r.y + r.height / 2), scaleX: 0.06, scaleY: 0.06 })
    ctl.start({ ...rest, transition: { type: 'spring', stiffness: 140, damping: 20 } }).then(() => winSet(id, 'open', false))
  }, [win.s, win.restore])

  const leave = async (next) => {
    play('close')
    if (motionOn && wrap.current) {
      const r = wrap.current.getBoundingClientRect(), d = dockTarget()
      const dx = d.x - (r.x + r.width / 2), dy = d.y - (r.y + r.height / 2)
      await ctl.start(next === 'min'
        ? { x: [0, dx * 0.45, dx], y: [0, dy * 0.35, dy], scaleX: [1, 0.6, 0.05], scaleY: [1, 0.92, 0.05], opacity: [1, 1, 0], transition: { duration: 0.55, ease: 'easeIn' } }
        : { scaleX: 0.92, scaleY: 0.92, opacity: 0, transition: { duration: 0.2 } })
    }
    winSet(id, next, false)
  }
  if (win.s !== 'open') return null
  return (
    <motion.div ref={wrap} animate={ctl} initial={{ opacity: 0, y: 32 }} className={className || (big || wide ? 'col-span-6' : 'col-span-6 md:col-span-3')}>
      <motion.article ref={art}
        drag dragControls={dc} dragListener={false} dragMomentum={false} dragElastic={0.08} dragConstraints={area}
        onPointerMove={(e) => { const r = art.current.getBoundingClientRect(); px.set((e.clientX - r.left) / r.width - 0.5); py.set((e.clientY - r.top) / r.height - 0.5) }}
        onPointerLeave={() => { px.set(0); py.set(0) }}
        style={{ rotateX, rotateY, transformPerspective: 900, zIndex: z, position: 'relative' }}
        className="gborder group relative flex h-full flex-col overflow-hidden rounded-[22px]">
        {/* subtle glare that follows the pointer, reusing the same px/py tracking as the 3D tilt above (no separate cursor system) */}
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: useTransform([sx, sy], ([x, y]) => `radial-gradient(420px circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, color-mix(in srgb, var(--color-ink) 7%, transparent), transparent 60%)`) }} />
        <div className="tbar relative flex touch-none select-none items-center gap-2 px-4 pb-3 pt-3.5" style={{ cursor: 'grab' }}
          onPointerDown={(e) => { setZ(++zTop); dc.start(e) }}>
          <span className="flex gap-2" aria-hidden="true"><i className="size-3 rounded-full bg-[#ff5f57]" /><i className="size-3 rounded-full bg-[#febc2e]" /><i className="size-3 rounded-full bg-[#28c840]" /></span>
          <span className="flex-1 pr-[52px] text-center text-[length:calc(13px*var(--fs,1))] text-muted">{title}</span>
        </div>
        <div className={`relative flex flex-1 flex-col ${bodyClass}`}>{typeof children === 'function' ? children({ l1, l2, l3 }) : children}</div>
      </motion.article>
    </motion.div>
  )
}

function WindowCard({ p, area }) {
  const t = useT()
  return (
    <WindowFrame id={p.id} title={p.title} big max={3} area={area}
      className="w-[min(680px,86vw)] shrink-0 snap-center" bodyClass="p-8 pt-6 md:p-11 md:pt-8">
      {({ l1, l2, l3 }) => (
        <>
          <motion.div style={l1}>
            <div className="mb-2.5 text-[length:calc(15px*var(--fs,1))] font-medium text-muted">{t(p.kind)}</div>
            <h3 className="mb-3 font-display font-bold leading-[1.1] text-[clamp(30px,4.6vw,52px)]">{p.title}</h3>
          </motion.div>
          <motion.p style={l2} className="max-w-[56ch] text-muted">{t(p.text)}</motion.p>
          <motion.ul style={l3} className="my-[22px] flex flex-wrap gap-2">
            {p.tags.map((g) => <li key={g} className="tag rounded-full px-3 py-1 text-sm text-muted transition-colors duration-300 group-hover:text-ink">{g}</li>)}
          </motion.ul>
          <motion.div style={l3} className="mt-auto flex flex-wrap gap-5 pt-1.5 font-medium">
            {p.links.map(([l, h]) => (
              <a key={l} href={h} {...(h.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})} aria-label={`${t(l)}: ${p.title}`} className="uline group/link inline-flex items-center gap-1 transition-colors">
                {t(l)}<span aria-hidden="true" className="-ml-3 w-3 opacity-0 transition-all duration-200 group-hover/link:ml-0 group-focus-visible/link:ml-0 group-hover/link:opacity-100 group-focus-visible/link:opacity-100">↗</span>
              </a>
            ))}
          </motion.div>
        </>
      )}
    </WindowFrame>
  )
}

const RestoreBar = ({ text, label, onClick }) => (
  <div className="mb-8 flex flex-wrap items-center gap-4 text-muted">
    <span>{text}</span>
    <button type="button" className={outline} onClick={onClick}><span>{label}</span></button>
  </div>
)

/* Work: a horizontal, scroll-snapping row of project windows instead of a stacked grid —
   one project at a time, swiped through, so the section reads as a single idea rather than
   a wall of cards/buttons. The rest of the page stays a normal vertical scroll. */
export function Work() {
  const t = useT()
  const wins = useWinsAll()
  const area = useRef(null)
  const goToRef = useRef(null)
  const [index, setIndex] = useState(0)
  const none = projects.every((p) => wins[p.id].s !== 'open')
  // A plain desktop mouse wheel only ever fires vertical deltas (deltaY), never horizontal ones —
  // only trackpads/shift+wheel send deltaX. Without translating one into the other, the carousel
  // only responds to click-drag or touch, which is why it felt "stuck" to anyone using a real mouse.
  //
  // Three things had to be fixed together:
  // 1) React's onWheel prop attaches listeners as passive by default, which silently makes
  //    e.preventDefault() a no-op (browser warns, nothing actually stops) — needs a manually
  //    attached native listener with { passive: false }.
  // 2) With scroll-snap-type active, nudging scrollLeft by a small wheel delta (e.g. 100px) gets
  //    rejected by the browser's snap machinery because it doesn't complete a full snap step —
  //    the browser silently snaps back to the current card, so scrollLeft never visibly moves.
  // 3) A naive "busy" flag + fixed setTimeout (so a second tick mid-animation doesn't fight the
  //    first) still desyncs under fast repeated ticks: a tick that lands while the smooth scroll
  //    is mid-flight reads a scrollLeft that's between two cards, so the next jump's math is off
  //    and you end up stuck on an in-between pixel position instead of a clean card.
  //    The fix: track the target CARD INDEX as the single source of truth (not pixel position).
  //    Every tick while a scroll is in flight advances that same target index further instead of
  //    reading scrollLeft fresh, so rapid ticks queue up cleanly onto consecutive cards. We land
  //    for real on the index's snap position via scrollIntoView, and clear "in flight" on the
  //    native 'scrollend' event (falling back to a timer only where scrollend isn't supported).
  // goTo is also exposed (via goToRef) so the prev/next arrow buttons and the dot indicators below
  // can trigger the exact same jump the wheel uses, instead of a second, separate scroll mechanism.
  useEffect(() => {
    const el = area.current
    if (!el) return
    const cards = () => Array.from(el.children)
    let targetIndex = null, flying = false, fallbackTimer = 0
    const cardWidth = () => (el.firstElementChild?.getBoundingClientRect().width || el.clientWidth) + 20 // + gap-5
    const currentIndex = () => Math.round(el.scrollLeft / cardWidth())
    const goTo = (i) => {
      const max = cards().length - 1
      targetIndex = Math.max(0, Math.min(max, i))
      setIndex(targetIndex)
      flying = true
      cards()[targetIndex]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
      clearTimeout(fallbackTimer)
      fallbackTimer = setTimeout(() => { flying = false }, 600) // backup in case 'scrollend' never fires
    }
    goToRef.current = goTo
    // Arrow buttons and dots only ever call goTo, so they always keep `index` in sync. But a plain
    // drag/swipe (touch, or clicking the title bar and dragging) moves scrollLeft directly without
    // going through goTo at all — without this, the arrows/dots would silently go stale the moment
    // someone swipes instead of using the wheel, since React would never hear about it.
    const onScrollEnd = () => { flying = false; clearTimeout(fallbackTimer); setIndex(currentIndex()) }
    el.addEventListener('scrollend', onScrollEnd)
    const onWheel = (e) => {
      const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 1
      const atStart = el.scrollLeft <= 1
      if (!flying && ((e.deltaY > 0 && atEnd) || (e.deltaY < 0 && atStart))) return // let the page scroll normally past either end
      e.preventDefault()
      const base = flying ? targetIndex : currentIndex()
      goTo(base + (e.deltaY > 0 ? 1 : -1))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    setIndex(currentIndex()) // sync once on mount too
    return () => { el.removeEventListener('wheel', onWheel); el.removeEventListener('scrollend', onScrollEnd); clearTimeout(fallbackTimer) }
  }, [])
  return (
    <Section id="work">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <H2>{t('work_h')}</H2>
          <p className="max-w-[520px] text-muted">{t('work_p')}</p>
        </div>
        {/* prev/next affordance: a plain horizontal carousel isn't self-explanatory, these chevrons
            (drawn with the site's existing 24x24 Ic icon system, same stroke as everything else —
            no new icon library needed) signal "this scrolls sideways" at a glance */}
        <div className="mb-1 flex gap-2">
          <button type="button" aria-label="Previous project" disabled={index === 0} onClick={() => goToRef.current?.(index - 1)}
            className="obtn splash flex size-10 items-center justify-center rounded-full disabled:opacity-30">
            <Ic d={<path d="m15 18-6-6 6-6" />} className="size-5" />
          </button>
          <button type="button" aria-label="Next project" disabled={index === projects.length - 1} onClick={() => goToRef.current?.(index + 1)}
            className="obtn splash flex size-10 items-center justify-center rounded-full disabled:opacity-30">
            <Ic d={<path d="m9 18 6-6-6-6" />} className="size-5" />
          </button>
        </div>
      </div>
      <div className="mt-8" />
      {none && <RestoreBar text={t('empty')} label={t('restore_all')} onClick={() => projects.forEach((p) => winSet(p.id, 'open', true))} />}
      <div ref={area} data-lenis-prevent
        className="-mx-6 flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain px-6 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {projects.map((p) => <WindowCard key={p.id} p={p} area={area} />)}
      </div>
      {/* dot pagination, iOS-style: shows how many projects there are and which one is current */}
      <div className="mt-4 flex justify-center gap-2" role="tablist" aria-label={t('work_h')}>
        {projects.map((p, i) => (
          <button key={p.id} type="button" role="tab" aria-selected={i === index} aria-label={p.title}
            onClick={() => goToRef.current?.(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${i === index ? 'w-6 bg-ink' : 'w-1.5 bg-ink/25 hover:bg-ink/40'}`} />
        ))}
      </div>
    </Section>
  )
}

/* The stack as a Finder window (static): sidebar with categories, icon or list view, Quick Look with Space */
const cats = [['s_prog', 'code'], ['s_linux', 'term'], ['s_auto', 'zap'], ['s_net', 'lang'], ['s_virt', 'stack'], ['s_sec', 'shield']]
const abbr = (s) => s.charAt(0).toUpperCase() + s.charAt(1).toLowerCase()

function QuickLook({ item, cat, desc, onClose }) {
  const ref = useFocusTrap(true)
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape' || e.key === ' ') { e.preventDefault(); onClose() } }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [])
  return createPortal(
    <div ref={ref} role="dialog" aria-modal="true" aria-label={item} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
      className="fixed inset-0 z-[72] flex items-center justify-center p-4" style={{ background: 'color-mix(in srgb, var(--color-bg) 45%, transparent)', backdropFilter: 'blur(6px)' }}>
      <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.18 }}
        className="w-full max-w-[420px] rounded-3xl border border-line bg-panel/85 p-8 text-center shadow-[0_30px_80px_-20px_rgba(0,0,0,.7)] backdrop-blur-2xl">
        <div className="dtile mx-auto flex size-24 items-center justify-center rounded-[24%] font-display text-[length:calc(40px*var(--fs,1))] font-bold">{abbr(item)}</div>
        <h4 className="mt-5 font-display text-[length:calc(28px*var(--fs,1))] font-bold leading-tight">{item}</h4>
        <p className="text-[length:calc(14px*var(--fs,1))] text-muted">{cat}</p>
        {desc && <p className="mt-4">{desc}</p>}
        <button type="button" autoFocus onClick={onClose} className="mt-6 cursor-pointer text-[length:calc(13px*var(--fs,1))] text-muted transition-colors hover:text-ink">Esc</button>
      </motion.div>
    </div>, document.body)
}

export function Stack() {
  const { t, lang } = useLang()
  const [cat, setCat] = useState(0), [view, setView] = useState('icons'), [sel, setSel] = useState(null), [ql, setQl] = useState(null)
  const ck = cats[cat]
  const items = t(`${ck[0]}_d`).split(', ')
  const viewBtn = (v, icon, label) => (
    <button type="button" aria-label={label} aria-pressed={view === v} onClick={() => setView(v)}
      className={`flex cursor-pointer rounded-md p-1.5 transition-colors ${view === v ? 'bg-ink/10 text-ink' : 'text-muted hover:text-ink'}`}><Ic d={ICON[icon]} className="size-4" /></button>
  )
  const itemProps = (it) => ({
    onClick: () => setSel(it), onDoubleClick: () => setQl(it), 'aria-pressed': sel === it,
    onKeyDown: (e) => { if (e.key === ' ') { e.preventDefault(); setSel(it); setQl(it) } },
    onKeyUp: (e) => { if (e.key === ' ') e.preventDefault() },
  })
  return (
    <Section id="stack">
      <H2>{t('stack_h')}</H2>
      <p className="mb-12 max-w-[520px] text-muted">{t('stack_p')}</p>
      <StaticWindow title="Finder" className="w-full">
        <div className="flex min-h-[340px] flex-col md:flex-row">
          <nav aria-label={t('nav_stack')} className="sidebar flex shrink-0 gap-1 overflow-x-auto p-3 md:w-[250px] md:flex-col md:overflow-visible">
            {cats.map(([k, ic], i) => (
              <button key={k} type="button" aria-current={cat === i} onClick={() => { setCat(i); setSel(null) }}
                className={`flex shrink-0 cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[length:calc(14px*var(--fs,1))] transition-colors md:w-full ${cat === i ? 'bg-ink/10 text-ink' : 'text-muted hover:text-ink'}`}>
                <Ic d={ICON[ic]} className="size-4 shrink-0" /><span className="min-w-0 whitespace-nowrap md:whitespace-normal md:leading-tight">{t(k)}</span>
              </button>
            ))}
          </nav>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-center justify-between gap-3 px-5 pb-1 pt-4">
              <h3 className="font-display text-[length:calc(17px*var(--fs,1))] font-bold">{t(ck[0])}</h3>
              <div className="flex gap-1" role="group">{viewBtn('icons', 'grid', t('view_icons'))}{viewBtn('list', 'list', t('view_list'))}</div>
            </div>
            <div key={`${cat}${view}`} className="flex-1 p-5">
              {view === 'icons' ? (
                <ul className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-5">
                  {items.map((it) => (
                    <li key={it} className="flex justify-center">
                      <button type="button" {...itemProps(it)} className={`group flex w-full max-w-[110px] cursor-pointer flex-col items-center gap-2 rounded-xl p-2 transition-colors ${sel === it ? 'bg-ink/10' : 'hover:bg-ink/5'}`}>
                        <span className="dtile flex size-16 items-center justify-center rounded-[24%] font-display text-[length:calc(22px*var(--fs,1))] font-bold transition-transform duration-300 ease-out group-hover:scale-[1.07]">{abbr(it)}</span>
                        <span className="text-center text-[length:calc(13px*var(--fs,1))] leading-tight">{it}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="flex flex-col gap-0.5">
                  {items.map((it) => (
                    <li key={it}>
                      <button type="button" {...itemProps(it)} className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-[length:calc(14px*var(--fs,1))] transition-colors ${sel === it ? 'bg-ink/10' : 'hover:bg-ink/5'}`}>
                        <span className="dtile flex size-7 items-center justify-center rounded-[24%] font-display text-[length:calc(12px*var(--fs,1))] font-bold">{abbr(it)}</span>
                        <span className="flex-1">{it}</span>
                        <span className="text-muted">{t(ck[0])}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex items-center justify-between gap-3 px-5 pb-3 text-[length:calc(12px*var(--fs,1))] text-muted"><span>{items.length} {t('items')}</span><span>{t('ql_hint')}</span></div>
          </div>
        </div>
      </StaticWindow>
      {ql && <QuickLook item={ql} cat={t(ck[0])} desc={toolDesc(lang, ql)} onClose={() => setQl(null)} />}
    </Section>
  )
}

/* The terminal lives in the page (static window), loaded as its own small chunk */
const TerminalWindow = lazy(() => import('./lazy/Terminal.jsx'))
export function TerminalSection() {
  const t = useT()
  const ref = useRef(null)
  const near = useInView(ref, { once: true, margin: '700px' })
  return (
    <Section id="terminal">
      <H2>{t('term_h')}</H2>
      <p className="mb-12 max-w-[520px] text-muted">{t('term_p')}</p>
      <div ref={ref} className="min-h-[480px]">{near && <Suspense fallback={null}><TerminalWindow /></Suspense>}</div>
    </Section>
  )
}

/* a Mail-style compose window that opens the visitor's email app with the message ready */
function MailWindow() {
  const t = useT()
  const [subject, setSubject] = useState(''), [body, setBody] = useState('')
  const href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  const copyMsg = async () => { try { await navigator.clipboard.writeText(`${subject}\n\n${body}`); toast(t('mail_copied')) } catch {} }
  const row = 'tbar flex items-center gap-3 px-5 py-2.5 text-[length:calc(15px*var(--fs,1))]'
  return (
    <StaticWindow title={t('mail_title')} className="mt-14 w-full max-w-[680px]">
      <div className="flex flex-col">
        <div className={row}><span className="w-16 shrink-0 text-muted">{t('mail_to')}</span><span className="min-w-0 truncate">{EMAIL}</span></div>
        <label className={`${row} focusline`}><span className="w-16 shrink-0 text-muted">{t('mail_subject')}</span>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} autoComplete="off" className="min-w-0 flex-1 bg-transparent outline-none" /></label>
        <div className="focusbar"><textarea value={body} onChange={(e) => setBody(e.target.value)} rows={7} placeholder={t('mail_ph')} aria-label={t('mail_ph')}
          className="block w-full resize-none bg-transparent px-5 py-3 text-[length:calc(15px*var(--fs,1))] outline-none placeholder:text-muted" /></div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 pt-1">
          <span className="text-[length:calc(12px*var(--fs,1))] text-muted">{t('mail_hint')}</span>
          <span className="flex gap-2">
            <button type="button" onClick={copyMsg} className={outline}><Ic d={ICON.copy} className="size-4" /><span>{t('mail_copy')}</span></button>
            <a href={href} className={main}><Ic d={ICON.mail} className="size-4" /><span>{t('mail_send')}</span></a>
          </span>
        </div>
      </div>
    </StaticWindow>
  )
}

export function Contact() {
  const t = useT()
  const [copied, setCopied] = useState(false)
  const [open, setOpen] = useState(false)
  const menu = useRef(null)
  useEffect(() => {
    const click = (e) => { if (menu.current && !menu.current.contains(e.target)) setOpen(false) }
    const key = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('click', click); document.addEventListener('keydown', key)
    return () => { document.removeEventListener('click', click); document.removeEventListener('keydown', key) }
  }, [])
  const copy = async () => {
    let ok = false
    try { await navigator.clipboard.writeText(EMAIL); ok = true } catch {}
    if (!ok) {
      const t = document.createElement('textarea'); t.value = EMAIL; document.body.appendChild(t); t.select()
      try { ok = document.execCommand('copy') } catch {}
      t.remove()
    }
    setCopied(ok); setTimeout(() => setCopied(false), 2000)
  }
  const vcard = () => {
    const v = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:Damian Iglesias', 'N:Iglesias;Damian;;;', 'TITLE:Systems Administration and Networking Student', `EMAIL;TYPE=INTERNET:${EMAIL}`, 'URL:https://damianiglesias.github.io', 'URL:https://github.com/damianiglesias', `URL:${LINKEDIN}`, 'END:VCARD'].join('\r\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([v], { type: 'text/vcard' })); a.download = 'damian-iglesias.vcf'
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const item = 'flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-3.5 py-[11px] text-left text-[length:calc(15px*var(--fs,1))] font-medium transition-all hover:bg-ink/10 hover:pl-[18px]'
  return (
    <Section id="contact">
      <H2>{t('contact_h')}</H2>
      <p className="mb-8 mt-2.5 inline-block select-all break-words border-b-[3px] border-ink font-display text-[clamp(26px,6vw,64px)] font-bold leading-[1.1] tracking-[-.02em]">{EMAIL}</p>
      <div className="flex flex-wrap items-center gap-3.5">
        <a href={`mailto:${EMAIL}`} className={main}><MailIcon /><Roll>{t('send')}</Roll></a>
        
          <button type="button" onClick={copy} className={`${outline} ${copied ? 'ok' : ''}`}>
            {copied ? <I><path d="M5 12l5 5L20 7" /></I> : <I><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></I>}
            <Scramble text={copied ? t('copied') : t('copy')} />
          </button>
        
        <div ref={menu} className="relative">
          
            <button type="button" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(!open)} className={outline}>
              <Roll>{t('more')}</Roll>
              <motion.span animate={{ rotate: open ? 180 : 0 }} className="flex"><I><path d="m6 9 6 6 6-6" /></I></motion.span>
            </button>
          
          <AnimatePresence>
            {open && (
              <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ duration: 0.18 }}
                style={{ transformOrigin: 'top left' }}
                className="absolute left-0 top-[calc(100%+10px)] z-10 min-w-[230px] rounded-2xl border border-line bg-panel p-2 shadow-[0_24px_60px_-20px_rgba(0,0,0,.65)]">
                <a className={item} href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}`} target="_blank" rel="noopener" onClick={() => setOpen(false)}><MailIcon />{t('gmail')}</a>
                <a className={item} href={`https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(EMAIL)}`} target="_blank" rel="noopener" onClick={() => setOpen(false)}><MailIcon />{t('outlook')}</a>
                <button type="button" className={item} onClick={() => { vcard(); setOpen(false) }}><I><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" /></I>{t('save')}</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <MailWindow />
    </Section>
  )
}

export function Footer() {
  const t = useT()
  return (
    <footer className="border-t border-line pb-28 pt-7 text-[length:calc(15px*var(--fs,1))] text-muted">
      <div className="mx-auto flex max-w-[1080px] flex-wrap justify-between gap-2 px-6">
        <span>© 2026 Damian Iglesias</span>
        <span className="flex gap-5">
          <button type="button" onClick={() => window.dispatchEvent(new Event('open-shortcuts'))} className="cursor-pointer transition-colors hover:text-ink">{t('c_keys')}</button>
          <button type="button" onClick={() => window.dispatchEvent(new Event('open-about'))} className="cursor-pointer transition-colors hover:text-ink">{t('about_t')}</button>
          <a href="https://github.com/damianiglesias" target="_blank" rel="noopener" className="transition-colors hover:text-ink">GitHub</a>
          <a href={LINKEDIN} target="_blank" rel="noopener" className="transition-colors hover:text-ink">LinkedIn</a>
        </span>
      </div>
    </footer>
  )
}
