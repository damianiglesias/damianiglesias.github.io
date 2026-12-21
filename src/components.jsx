import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLang, useT, LINKEDIN } from './i18n.jsx'
import { ControlCenter, INTRO_DELAY, Ic, ICON, dockTarget, getMotion, play, setTheme, toast, useFocusTrap, useMotion, useTheme, useWin, useWinsAll, winSet } from './extras.jsx'
import StaticWindow from './StaticWindow.jsx'
import { toolDesc } from './tools.js'

const ShaderBackground = lazy(() => import('./lazy/Shader.jsx'))
import { AnimatePresence, motion, useAnimationControls, useDragControls, useInView, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'

const EMAIL = 'damian.iglcar@gmail.com'

const projects = [
  { id: 'omniform', kind: 'k_app', title: 'Omniform', text: 'p_omni',
    tags: ['Tauri', 'React', 'Rust'],
    links: [['l_page', './omniform/'], ['l_gh', 'https://github.com/damianiglesias/omniform'], ['l_docs', 'https://mintlify.wiki/damianiglesias/omniform']] },
  { id: 'filestudio', kind: 'k_app', title: 'File Studio', text: 'p_fstudio',
    tags: ['Tauri', 'React', 'Rust'],
    links: [['l_page', './file-studio/'], ['l_dl', 'https://github.com/damianiglesias/file-studio/releases'], ['l_gh', 'https://github.com/damianiglesias/file-studio']] },
  { id: 'pihole', kind: 'k_auto', title: 'Pi-hole & Unbound deploy', text: 'p_pihole',
    tags: ['Bash', 'Ansible', 'Docker'],
    links: [['l_page', './pihole/'], ['l_gh', 'https://github.com/damianiglesias/pihole-ubuntu-deploy'], ['l_docs', 'https://mintlify.wiki/damianiglesias/pihole-ubuntu-deploy/components/log2ram']] },
  { id: 'mchose', kind: 'k_app', title: 'MCHOSE Linux Hub', text: 'p_mchose',
    tags: ['Python', 'GTK4', 'libadwaita'],
    links: [['l_page', './mchose/'], ['l_gh', 'https://github.com/damianiglesias/mchose-hub-linux']] },
]

const projectFilters = ['All', 'React', 'Linux', 'Automation']

function MagneticButton({ children, className = '', ...props }) {
  const ref = useRef(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const move = (e) => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    setOffset({ x: (e.clientX - (r.left + r.width / 2)) * 0.18, y: (e.clientY - (r.top + r.height / 2)) * 0.18 })
  }
  return <a ref={ref} {...props} onPointerMove={move} onPointerLeave={() => setOffset({ x: 0, y: 0 })}
    style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
    className={`${className} transition-transform duration-200 will-change-transform`}>{children}</a>
}

export function Stats() {
  const t = useT()
  const stats = [['3+', 'stat_projects'], ['6', 'stat_domains'], ['100%', 'stat_open']]
  return <Section id="stats">
    <div className="grid gap-4 sm:grid-cols-3">
      {stats.map(([value, label], i) => <motion.div key={label} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .08 }}
        className="rounded-3xl border border-line bg-panel/40 p-6 backdrop-blur-md">
        <div className="font-display text-[clamp(38px,6vw,64px)] font-bold leading-none">{value}</div>
        <div className="mt-2 text-muted">{t(label)}</div>
      </motion.div>)}
    </div>
  </Section>
}

const stack = [['s_prog', 's_prog_d'], ['s_linux', 's_linux_d'], ['s_auto', 's_auto_d'], ['s_net', 's_net_d'], ['s_virt', 's_virt_d'], ['s_sec', 's_sec_d']]

const I = ({ children }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)
const MailIcon = () => <I><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></I>

const Section = ({ id, children, className = '' }) => (
  <section id={id} className={`py-20 md:py-[110px] ${className}`}><div className="mx-auto max-w-[1080px] px-6">{children}</div></section>
)
const H2 = ({ children }) => (
  <h2 className="mb-3.5 font-display text-[clamp(32px,5vw,52px)] font-bold leading-[1.05] tracking-[-.02em]">{children}</h2>
)

/* Aceternity-style floating navbar: hides on scroll down, stays while using its links, with language and theme toggles */
export function FloatingNav() {
  const { scrollY } = useScroll()
  const { lang, setLang, t } = useLang()
  const [show, setShow] = useState(true)
  const [activeTab, setActiveTab] = useState('work')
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
          <a key={id} href={`#${id}`} onClick={() => setActiveTab(id)} className="relative rounded-full px-2.5 py-1.5 text-muted transition-colors hover:text-ink">
            {activeTab === id && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-ink/10" transition={{ type: 'spring', stiffness: 620, damping: 36 }} />}
            <span className="relative">{t(k)}</span>
          </a>
        ))}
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

function WordRoll() {
  const { lang } = useLang()
  const words = lang === 'es' ? ['sistemas Linux', 'automatización', 'redes', 'apps de escritorio'] : ['Linux systems', 'automation', 'networking', 'desktop apps']
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), 1900)
    return () => clearInterval(id)
  }, [words.length, lang])
  const word = words[index]
  return <div className="mb-10 flex max-w-full flex-wrap items-baseline gap-x-3 gap-y-1 overflow-visible font-display text-[clamp(25px,4.6vw,58px)] font-bold leading-[1.08] tracking-[-.04em]" aria-live="polite">
    <span className="text-muted">{lang === 'es' ? 'Construyo' : 'I build'}</span>
    <motion.span layout className="relative inline-flex min-w-0 max-w-full overflow-hidden text-ink" transition={{ layout: { type: 'spring', stiffness: 320, damping: 30 } }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={word} className="inline-flex max-w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .12 }}>
          {[...word].map((letter, i) => <motion.span key={`${word}-${i}`} className="inline-block whitespace-pre" initial={{ y: '105%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-105%', opacity: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 26, delay: i * .028 }}>{letter}</motion.span>)}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  </div>
}

function SearchPill({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const input = useRef(null)
  useEffect(() => { if (open) input.current?.focus() }, [open])
  return <motion.div layout className="relative flex h-10 items-center overflow-hidden rounded-full bg-panel/80 text-sm" animate={{ width: open ? 320 : 142 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
    {open ? <div className="flex w-full items-center gap-2 px-3.5"><span className="text-muted" aria-hidden="true">⌕</span><input ref={input} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)} placeholder="Search projects..." aria-label="Search projects" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted" /><kbd className="rounded-md bg-ink/10 px-1.5 py-0.5 text-[11px] text-muted">Esc</kbd></div>
      : <button type="button" onClick={() => setOpen(true)} className="flex h-10 w-full cursor-pointer items-center px-4 text-ink"><span>Search</span></button>}
  </motion.div>
}

function EmailCopy({ copied, onCopy }) {
  return <motion.div layout className="flex w-full max-w-[520px] items-center gap-2 rounded-[18px] bg-panel px-2.5 py-2.5" transition={{ layout: { type: 'spring', stiffness: 300, damping: 24 } }}>
    <code className="min-w-0 flex-1 truncate px-2 font-mono text-sm text-muted">{EMAIL}</code>
    <motion.button type="button" onClick={onCopy} className="inline-flex h-10 shrink-0 items-center gap-2 overflow-hidden rounded-xl bg-ink px-3.5 text-sm font-medium text-bg" layout transition={{ type: 'spring', stiffness: 260, damping: 20 }}>
      <AnimatePresence mode="popLayout" initial={false}>
        {copied ? <motion.span key="ok" className="inline-flex items-center gap-1.5 text-emerald-500" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}><I><path d="M5 12.5l4.5 4.5L19 7.5" /></I>Copied</motion.span>
          : <motion.span key="copy" className="inline-flex items-center gap-1.5" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}><I><rect x="8.5" y="8.5" width="11" height="11" rx="3" /><path d="M15.5 8.5V7A2.5 2.5 0 0 0 13 4.5H7A2.5 2.5 0 0 0 4.5 7v6A2.5 2.5 0 0 0 7 15.5h1.5" /></I>Copy</motion.span>}
      </AnimatePresence>
    </motion.button>
  </motion.div>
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
        <WordRoll />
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

        style={{ rotateX, rotateY, transformPerspective: 900, zIndex: z, position: 'relative' }}
        className="gborder group relative flex h-full flex-col overflow-hidden rounded-[22px]">
        <div className="tbar relative flex items-center gap-2 px-4 pb-3 pt-3.5">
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
      className="w-full" bodyClass="p-8 pt-6 md:p-11 md:pt-8">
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
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const wins = useWinsAll()
  const area = useRef(null)
  const none = projects.every((p) => wins[p.id].s !== 'open')
  // A plain desktop mouse wheel only ever fires vertical deltas (deltaY), never horizontal ones —
  // only trackpads/shift+wheel send deltaX. Without translating one into the other, the carousel
  // only responds to click-drag or touch, which is why it felt "stuck" to anyone using a real mouse.
  //
  // Two things had to be fixed together, not separately:
  // 1) React's onWheel prop attaches listeners as passive by default, which silently makes
  //    e.preventDefault() a no-op (browser warns, nothing actually stops) — needs a manually
  //    attached native listener with { passive: false }.
  // 2) With scroll-snap-type active, nudging scrollLeft by a small wheel delta (e.g. 100px) gets
  //    rejected by the browser's snap machinery because it doesn't complete a full snap step —
  //    the browser silently snaps back to the current card, so scrollLeft never visibly moves.
  //    The fix is to not nudge by the raw delta at all: each wheel tick instead jumps straight to
  //    the next/previous snap point (one card over) via scrollTo({ behavior: 'smooth' }), which
  //    scroll-snap allows because it's a deliberate jump to a valid snap position.
  return (
    <Section id="work">
      <H2>{t('work_h')}</H2>
      <p className="mb-8 max-w-[520px] text-muted">{t('work_p')}</p>
      <div className="mb-8"><SearchPill value={search} onChange={setSearch} /></div>
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label={t('project_filters')}>
        {projectFilters.map((item) => <button key={item} type="button" onClick={() => setFilter(item)} aria-pressed={filter === item}
          className={`rounded-full border px-4 py-2 text-sm transition-all ${filter === item ? 'border-ink bg-ink text-bg' : 'border-line text-muted hover:border-ink hover:text-ink'}`}>{item === 'All' ? t('filter_all') : item}</button>)}
      </div>
      {none && <RestoreBar text={t('empty')} label={t('restore_all')} onClick={() => projects.forEach((p) => winSet(p.id, 'open', true))} />}
      <div ref={area} className="grid gap-5 md:grid-cols-2">
        {projects.filter((p) => {
          const matchesFilter = filter === 'All' || p.tags.includes(filter) || (filter === 'Linux' && p.id !== 'omniform') || (filter === 'Automation' && p.id === 'pihole')
          const q = search.toLowerCase()
          return matchesFilter && (!q || `${p.title} ${p.tags.join(' ')} ${p.text}`.toLowerCase().includes(q))
        }).map((p) => <WindowCard key={p.id} p={p} area={area} />)}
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
      <div ref={ref} className="min-h-[620px]">{near && <Suspense fallback={null}><TerminalWindow /></Suspense>}</div>
    </Section>
  )
}

/* a Mail-style compose window that opens the visitor's email app with the message ready */
function MailWindow() {
  const t = useT()
  const [subject, setSubject] = useState(''), [body, setBody] = useState('')
  const [messageCopied, setMessageCopied] = useState(false), [sending, setSending] = useState(false)
  const href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  const copyMsg = async () => {
    try { await navigator.clipboard.writeText(`${subject}\n\n${body}`); setMessageCopied(true); setTimeout(() => setMessageCopied(false), 1800) } catch {}
  }
  const sendMail = () => {
    setSending(true)
    setTimeout(() => { window.location.href = href; setSending(false) }, 260)
  }
  const row = 'tbar flex items-center gap-3 px-5 py-2.5 text-[length:calc(15px*var(--fs,1))]'
  return (
    <StaticWindow title={t('mail_title')} className="mt-10 w-full max-w-[580px]">
      <div className="flex flex-col">
        <div className={row}><span className="w-16 shrink-0 text-muted">{t('mail_to')}</span><span className="min-w-0 truncate">{EMAIL}</span></div>
        <label className={`${row} focusline`}><span className="w-16 shrink-0 text-muted">{t('mail_subject')}</span>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} autoComplete="off" className="min-w-0 flex-1 bg-transparent outline-none" /></label>
        <div className="focusbar"><textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} placeholder={t('mail_ph')} aria-label={t('mail_ph')}
          className="block w-full resize-none bg-transparent px-5 py-3 text-[length:calc(15px*var(--fs,1))] outline-none placeholder:text-muted" /></div>
        <div className="mx-5 mb-4 mt-2 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-ink/[.04] p-2.5">
          <span className="px-2 text-[length:calc(12px*var(--fs,1))] text-muted">{t('mail_hint')}</span>
          <span className="flex gap-2">
            <button type="button" onClick={copyMsg} className="relative inline-flex h-10 w-[142px] flex-none items-center justify-center rounded-xl px-3 py-2 text-sm text-muted transition-colors hover:bg-ink/10 hover:text-ink">
              <AnimatePresence mode="popLayout" initial={false}>
                {messageCopied ? <motion.span key="message-ok" className="absolute inset-0 inline-flex items-center justify-center gap-2 text-emerald-500" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }}><I><path d="M5 12.5l4.5 4.5L19 7.5" /></I>Copied</motion.span>
                  : <motion.span key="message-copy" className="absolute inset-0 inline-flex items-center justify-center gap-2" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }}><Ic d={ICON.copy} className="size-4" />{t('mail_copy')}</motion.span>}
              </AnimatePresence>
            </button>
            <button type="button" onClick={sendMail} disabled={sending} className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-80 disabled:cursor-wait disabled:opacity-70">
              <AnimatePresence mode="popLayout" initial={false}>
                {sending ? <motion.span key="sending" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }}>{t('mail_opening')}</motion.span>
                  : <motion.span key="send" className="inline-flex items-center gap-2" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }}><Ic d={ICON.mail} className="size-4" />{t('mail_send')}</motion.span>}
              </AnimatePresence>
            </button>
          </span>
        </div>
      </div>
    </StaticWindow>
  )
}

export function Contact() {
  const t = useT()
  const [copied, setCopied] = useState(false)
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
  return (
    <Section id="contact" className="py-14 md:py-20">
      <H2><span className="text-[clamp(30px,4.5vw,48px)]">{t('contact_h')}</span></H2>
      <p className="mb-6 max-w-[520px] text-muted">{t('contact_p')}</p>
      <div className="mb-8"><EmailCopy copied={copied} onCopy={copy} /></div>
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
