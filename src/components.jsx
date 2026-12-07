import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Glass } from 'glisse'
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
  <motion.h2 initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6 }}
    className="mb-3.5 font-display text-[clamp(32px,5vw,52px)] font-bold leading-[1.05] tracking-[-.02em]">{children}</motion.h2>
)

const SubP = ({ className, children }) => (
  <motion.p initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6, delay: 0.1 }}
    className={className}>{children}</motion.p>
)

function NavClock() {
  const t = useT()
  const time = useClock()
  return <button type="button" onClick={() => window.dispatchEvent(new Event('open-widgets'))} aria-label={t('widgets')} className="hidden cursor-pointer text-[length:calc(14px*var(--fs,1))] tabular-nums text-muted transition-colors hover:text-ink sm:block">{time}</button>
}

/* Aceternity-style floating navbar: hides on scroll down, stays while using its links, with language and theme toggles.
   Stays hidden through the laptop-zoom intro (#top) and only starts appearing once that section has scrolled past. */
export function FloatingNav() {
  const { scrollY } = useScroll()
  const { lang, setLang, t } = useLang()
  const [show, setShow] = useState(false)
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
    const hero = document.getElementById('top')
    const introEnd = hero ? hero.offsetHeight - window.innerHeight * 0.3 : 0
    if (v < introEnd) { setShow(false); return }
    if (locked.current) {
      setShow(true)
      clearTimeout(timer.current); timer.current = setTimeout(() => { locked.current = false }, 250)
      return
    }
    setShow(v < introEnd + 80 || v < (scrollY.getPrevious() ?? 0))
  })
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <motion.div
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: show ? 0 : -90, opacity: show ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="pointer-events-auto"
      >
        <Glass aria-label="Main" role="navigation" style={{ borderRadius: 999 }}
          className="flex items-center gap-4 px-5 py-2.5 text-[length:calc(15px*var(--fs,1))] sm:gap-6 sm:px-6">
          <a href="#top" className="hidden font-display font-bold md:block">Damian Iglesias</a>
          {[['work', 'nav_work'], ['stack', 'nav_stack'], ['contact', 'nav_contact']].map(([id, k]) => (
            <a key={id} href={`#${id}`} className="text-muted transition-colors hover:text-ink">{t(k)}</a>
          ))}
          <span className="h-4 w-px bg-line" aria-hidden="true" />
          <NavClock />
          <ControlCenter />
        </Glass>
      </motion.div>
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

/* ---------- Hero: laptop opens, then we zoom into its screen, which becomes the page.
   Timeline is split into non-overlapping phases on purpose: rotating a 3D element (rotateX) and
   scaling it up a lot at the same time can visibly distort the shape in some browsers, so the
   lid finishes opening (rotation settles at 0) BEFORE any scaling starts. Scale-only zoom afterwards
   stays a perfect rectangle. ---------- */
function LaptopRig({ progress, src }) {
  // Phase A 0 -> 0.22: text only, laptop closed and still (handled by caller).
  // Phase B 0.22 -> 0.45: lid opens, rotation only, no scale yet.
  // Phase C 0.45 -> 1: rotation is done (locked at 0deg), scale-only zoom toward the screen.
  const lidRotate = useTransform(progress, [0.22, 0.45], [-92, 0])
  const screenOpacity = useTransform(progress, [0.3, 0.46], [0, 1])
  const rigScale = useTransform(progress, [0.45, 1], [1, 12])
  const frameOpacity = useTransform(progress, [0.7, 0.88], [1, 0])
  return (
    <motion.div style={{ scale: rigScale }} className="relative mx-auto w-[min(640px,80vw)]">
      <div style={{ perspective: 1600 }}>
        {/* lid, hinged at the base — rotation only happens in phase B, before any scaling, to avoid 3D distortion */}
        <motion.div style={{ rotateX: lidRotate, transformOrigin: '50% 100%' }}
          className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-ink/25 bg-panel shadow-[0_40px_90px_-30px_rgba(0,0,0,.6)]">
          <motion.div style={{ opacity: frameOpacity }} className="absolute inset-0 flex items-center justify-center bg-bg">
            <span className="font-display text-[length:calc(13px*var(--fs,1))] font-bold text-muted">DI</span>
          </motion.div>
          <motion.img style={{ opacity: screenOpacity }} src={src} alt=""
            className="absolute inset-0 size-full object-cover object-top" loading="eager" decoding="async" />
        </motion.div>
      </div>
      {/* base, flat, no 3D transform on it at all */}
      <div className="relative mx-auto h-3.5 w-full rounded-b-[10px] rounded-t-[3px] border border-ink/25 bg-panel">
        <div className="absolute left-1/2 top-0 h-1 w-[18%] -translate-x-1/2 rounded-b-md bg-ink/20" />
      </div>
    </motion.div>
  )
}

export function Hero() {
  const t = useT()
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, amount: 0.05 })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  // text is fully gone (opacity 0) well before the lid starts opening at 0.22, so the two never overlap
  const introOpacity = useTransform(scrollYProgress, [0, 0.14], [1, 0])
  const introY = useTransform(scrollYProgress, [0, 0.14], [0, -30])
  const rigOpacity = useTransform(scrollYProgress, [0.9, 1], [1, 0])
  const bgOpacity = useTransform(scrollYProgress, [0, 0.88], [1, 0])
  return (
    <header ref={ref} id="top" className="relative shrink-0" style={{ height: '320vh' }}>
      <div className="sticky top-0 flex min-h-svh w-full items-center justify-center overflow-hidden">
        {seen && <Suspense fallback={null}><ShaderBackground /></Suspense>}
        <motion.div style={{ opacity: bgOpacity }} className="veil pointer-events-none absolute inset-0" />
        <motion.div style={{ opacity: introOpacity, y: introY }} className="pointer-events-none absolute top-[14%] z-0 px-6 text-center">
          <div className="mb-4 flex items-center justify-center gap-2.5 text-[length:calc(15px*var(--fs,1))]">
            <span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="relative inline-flex size-2.5 rounded-full bg-emerald-400" /></span>
            <span className="shiny">{t('status')}</span>
          </div>
          <h1 className="font-display text-[clamp(32px,6vw,60px)] font-bold leading-[.98] tracking-[-.03em]"><BlurText text="Damian Iglesias" /></h1>
          <p className="mx-auto mt-4 max-w-[440px] text-[length:calc(16px*var(--fs,1))] text-muted">{t('lead')}</p>
        </motion.div>
        <motion.div style={{ opacity: rigOpacity }} className="relative z-10">
          <LaptopRig progress={scrollYProgress} src="./img/home-preview.webp" />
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
        className="gborder group flex h-full flex-col rounded-[22px]">
        <div className="tbar flex touch-none select-none items-center gap-2 px-3.5 pb-2.5 pt-3" style={{ cursor: 'grab' }}
          onPointerDown={(e) => { setZ(++zTop); dc.start(e) }}>
          <span className="flex gap-1.5" aria-hidden="true"><i className="size-2.5 rounded-full bg-[#ff5f57]" /><i className="size-2.5 rounded-full bg-[#febc2e]" /><i className="size-2.5 rounded-full bg-[#28c840]" /></span>
          <span className="flex-1 pr-[46px] text-center text-[length:calc(12px*var(--fs,1))] text-muted">{title}</span>
        </div>
        <div className={`flex flex-1 flex-col ${bodyClass}`}>{typeof children === 'function' ? children({ l1, l2, l3 }) : children}</div>
      </motion.article>
    </motion.div>
  )
}

function WindowCard({ p, area }) {
  const t = useT()
  return (
    <WindowFrame id={p.id} title={p.title} big={p.big} max={p.big ? 3 : 6} area={area} bodyClass={p.big ? 'p-6 pt-4 md:p-8 md:pt-5' : 'p-6 pt-4'}>
      {({ l1, l2, l3 }) => (
        <>
          <motion.div style={l1}>
            <div className="mb-2 text-[length:calc(13px*var(--fs,1))] font-medium text-muted">{t(p.kind)}</div>
            <h3 className={`mb-2 font-display font-bold leading-[1.1] ${p.big ? 'text-[clamp(26px,3.8vw,44px)]' : 'text-[clamp(20px,2.6vw,30px)]'}`}>{p.title}</h3>
          </motion.div>
          <motion.p style={l2} className="max-w-[56ch] text-[length:calc(14px*var(--fs,1))] text-muted">{t(p.text)}</motion.p>
          <motion.ul style={l3} className="my-4 flex flex-wrap gap-1.5">
            {p.tags.map((g) => <li key={g} className="tag rounded-full px-2.5 py-0.5 text-[length:calc(12px*var(--fs,1))] text-muted transition-colors duration-300 group-hover:text-ink">{g}</li>)}
          </motion.ul>
          <motion.div style={l3} className="mt-auto flex flex-wrap gap-4 pt-1 text-[length:calc(14px*var(--fs,1))] font-medium">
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

export function Work() {
  const t = useT()
  const wins = useWinsAll()
  const area = useRef(null)
  const none = projects.every((p) => wins[p.id].s !== 'open')
  return (
    <Section id="work">
      <div ref={area}>
        <H2>{t('work_h')}</H2>
        <SubP className="mb-12 max-w-[520px] text-muted">{t('work_p')}</SubP>
        {none && <RestoreBar text={t('empty')} label={t('restore_all')} onClick={() => projects.forEach((p) => winSet(p.id, 'open', true))} />}
        <div className="grid grid-cols-6 gap-[18px]">{projects.map((p) => <WindowCard key={p.id} p={p} area={area} />)}</div>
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
      <SubP className="mb-12 max-w-[520px] text-muted">{t('stack_p')}</SubP>
      <StaticWindow title="Finder" className="w-full">
        <div className="flex min-h-[270px] flex-col md:flex-row">
          <nav aria-label={t('nav_stack')} className="sidebar flex shrink-0 gap-1 overflow-x-auto p-2.5 md:w-[200px] md:flex-col md:overflow-visible">
            {cats.map(([k, ic], i) => (
              <button key={k} type="button" aria-current={cat === i} onClick={() => { setCat(i); setSel(null) }}
                className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[length:calc(13px*var(--fs,1))] transition-colors md:w-full ${cat === i ? 'bg-ink/10 text-ink' : 'text-muted hover:text-ink'}`}>
                <Ic d={ICON[ic]} className="size-3.5 shrink-0" /><span className="min-w-0 whitespace-nowrap md:whitespace-normal md:leading-tight">{t(k)}</span>
              </button>
            ))}
          </nav>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-center justify-between gap-3 px-4 pb-1 pt-3">
              <h3 className="font-display text-[length:calc(15px*var(--fs,1))] font-bold">{t(ck[0])}</h3>
              <div className="flex gap-1" role="group">{viewBtn('icons', 'grid', t('view_icons'))}{viewBtn('list', 'list', t('view_list'))}</div>
            </div>
            <motion.div key={`${cat}${view}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className="flex-1 p-4">
              {view === 'icons' ? (
                <ul className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4 md:grid-cols-5">
                  {items.map((it) => (
                    <li key={it} className="flex justify-center">
                      <button type="button" {...itemProps(it)} className={`group flex w-full max-w-[90px] cursor-pointer flex-col items-center gap-1.5 rounded-xl p-1.5 transition-colors ${sel === it ? 'bg-ink/10' : 'hover:bg-ink/5'}`}>
                        <span className="dtile flex size-12 items-center justify-center rounded-[24%] font-display text-[length:calc(17px*var(--fs,1))] font-bold transition-transform duration-300 ease-out group-hover:scale-[1.08]">{abbr(it)}</span>
                        <span className="text-center text-[length:calc(12px*var(--fs,1))] leading-tight">{it}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="flex flex-col gap-0.5">
                  {items.map((it) => (
                    <li key={it}>
                      <button type="button" {...itemProps(it)} className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[length:calc(13px*var(--fs,1))] transition-colors ${sel === it ? 'bg-ink/10' : 'hover:bg-ink/5'}`}>
                        <span className="dtile flex size-6 items-center justify-center rounded-[24%] font-display text-[length:calc(11px*var(--fs,1))] font-bold">{abbr(it)}</span>
                        <span className="flex-1">{it}</span>
                        <span className="text-muted">{t(ck[0])}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
            <div className="flex items-center justify-between gap-3 px-4 pb-2.5 text-[length:calc(11px*var(--fs,1))] text-muted"><span>{items.length} {t('items')}</span><span>{t('ql_hint')}</span></div>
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
      <SubP className="mb-12 max-w-[520px] text-muted">{t('term_p')}</SubP>
      <div ref={ref} className="min-h-[320px]">{near && <Suspense fallback={null}><TerminalWindow /></Suspense>}</div>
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
      <motion.p initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6, delay: 0.1 }}
        className="mb-8 mt-2.5 inline-block select-all break-words border-b-[3px] border-ink/70 font-display text-[clamp(26px,6vw,64px)] font-bold leading-[1.1] tracking-[-.02em] transition-colors duration-300 hover:border-ink">{EMAIL}</motion.p>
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
