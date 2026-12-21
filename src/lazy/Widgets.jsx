import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { LINKEDIN, useLang } from '../i18n.jsx'
import { CloseButton, GITHUB, SHORTCUTS, Ic, ICON, PROJ, copyEmail, downloadVcard, openProject, toast, useFocusTrap } from '../extras.jsx'

const TZ = 'Europe/Madrid'
const SUB = { amnesiaos: 'Linux · initramfs · RAM', omniform: 'Tauri · React · Rust', filestudio: 'Tauri · React · Rust', mchose: 'Python · GTK4 · libadwaita', pihole: 'Bash · Ansible · Docker' }
const QUICK = ['k_search', 'k_help', 'k_launchpad', 'k_mc', 'k_about', 'k_term', 'k_theme', 'k_copy']
const TIPS = ['tip1', 'tip2', 'tip3', 'tip4', 'tip5', 'tip6']
const pad = (n) => String(n).padStart(2, '0')
const parts = (now, tz) => {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(now)
  const g = (k) => +f.find((p) => p.type === k).value
  return { h: g('hour') % 24, m: g('minute'), s: g('second') }
}
const Card = ({ title, children, action }) => (
  <section className="rounded-2xl border border-line bg-bg/50 p-4">
    <div className="mb-3 flex items-center justify-between"><h3 className="text-[length:calc(13px*var(--fs,1))] text-muted">{title}</h3>{action}</div>
    {children}
  </section>
)
const linkBtn = 'flex cursor-pointer items-center gap-2 rounded-xl border border-line px-3 py-2 text-left text-[length:calc(14px*var(--fs,1))] transition-colors hover:bg-ink/10'

/* widgets panel (opened from the clock in the top bar): clock, calendar, projects, links and a rotating tip */
export default function Widgets() {
  const { t, lang } = useLang()
  const [open, setOpen] = useState(false)
  const [now, setNow] = useState(() => new Date())
  const [tip, setTip] = useState(0)
  const trap = useFocusTrap(open)
  useEffect(() => {
    const op = () => setOpen((o) => !o)
    const k = (e) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('open-widgets', op); addEventListener('keydown', k)
    return () => { removeEventListener('open-widgets', op); removeEventListener('keydown', k) }
  }, [])
  useEffect(() => {
    if (!open) return
    setTip((Math.random() * TIPS.length) | 0)
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [open])
  const c = parts(now, TZ)
  const local = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit' }).format(now)
  const date = new Intl.DateTimeFormat(lang, { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(now)
  const hand = (len, w, a) => <line x1="60" y1="60" x2="60" y2={60 - len} stroke="currentColor" strokeWidth={w} strokeLinecap="round" transform={`rotate(${a} 60 60)`} />
  const y = now.getFullYear(), mo = now.getMonth(), today = now.getDate()
  const offset = (new Date(y, mo, 1).getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate()
  const cells = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const wd = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(lang, { weekday: 'narrow' }).format(new Date(2024, 0, 1 + i)))
  const go = (fn) => () => { setOpen(false); setTimeout(fn, 150) }
  return (
    <AnimatePresence>
      {open && (
        <motion.aside data-lenis-prevent ref={trap} role="dialog" aria-label={t('widgets')} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }} transition={{ duration: 0.22 }}
          className="fixed right-4 top-20 z-[73] flex max-h-[calc(100svh-10.5rem)] w-[min(340px,92vw)] flex-col overflow-hidden rounded-3xl border border-line bg-panel/85 shadow-[0_30px_80px_-20px_rgba(0,0,0,.7)] backdrop-blur-2xl">
          <div className="flex items-center justify-between px-4 pb-1 pt-4"><h2 className="font-display text-[length:calc(18px*var(--fs,1))] font-bold">{t('widgets')}</h2><CloseButton onClick={() => setOpen(false)} /></div>
          <div className="flex flex-col gap-3 overflow-auto overscroll-contain p-4 pt-3">
          <Card title={t('w_clock')}>
            <div className="flex items-center gap-4">
              <svg viewBox="0 0 120 120" className="size-24 shrink-0" aria-hidden="true">
                <circle cx="60" cy="60" r="56" fill="none" stroke="var(--color-line)" strokeWidth="2" />
                {[0, 90, 180, 270].map((a) => <line key={a} x1="60" y1="8" x2="60" y2="16" stroke="var(--color-muted)" strokeWidth="2" strokeLinecap="round" transform={`rotate(${a} 60 60)`} />)}
                {hand(32, 4, (c.h % 12) * 30 + c.m / 2)}{hand(46, 3, c.m * 6 + c.s / 10)}
                <g style={{ color: 'var(--color-muted)' }}>{hand(50, 1.5, c.s * 6)}</g>
                <circle cx="60" cy="60" r="3" fill="currentColor" />
              </svg>
              <div className="min-w-0">
                <div className="font-display text-[length:calc(34px*var(--fs,1))] font-bold leading-none tabular-nums">{pad(c.h)}:{pad(c.m)}</div>
                <div className="mt-1 text-[length:calc(13px*var(--fs,1))] text-muted">{t('w_here')}</div>
                <div className="text-[length:calc(13px*var(--fs,1))] capitalize text-muted">{date}</div>
              </div>
            </div>
            <div className="mt-3 flex justify-between text-[length:calc(13px*var(--fs,1))]"><span className="text-muted">{t('w_you')}</span><span className="tabular-nums">{local}</span></div>
          </Card>
          <Card title={new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(now)}>
            <div className="grid grid-cols-7 gap-y-1 text-center text-[length:calc(12px*var(--fs,1))]">
              {wd.map((d, i) => <span key={i} className="pb-1 uppercase text-muted">{d}</span>)}
              {cells.map((d, i) => d == null ? <span key={i} /> : (
                <span key={i} className={d === today ? 'mx-auto flex size-6 items-center justify-center rounded-full bg-ink font-semibold text-bg' : 'py-0.5'}>{d}</span>
              ))}
            </div>
          </Card>
          <Card title={t('w_projects')}>
            <ul className="flex flex-col gap-1">
              {PROJ.map(([id, title, letter]) => (
                <li key={id}>
                  <button type="button" onClick={go(() => openProject(id))} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-ink/10">
                    <span className="dtile flex size-9 shrink-0 items-center justify-center rounded-[24%] font-display text-[length:calc(15px*var(--fs,1))] font-bold">{letter}</span>
                    <span className="min-w-0"><span className="block truncate text-[length:calc(14px*var(--fs,1))] font-medium">{title}</span><span className="block truncate text-[length:calc(12px*var(--fs,1))] text-muted">{SUB[id]}</span></span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <Card title={t('w_links')}>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={linkBtn} onClick={() => window.open(GITHUB, '_blank', 'noopener')}><Ic d={ICON.github} className="size-4 shrink-0" />GitHub</button>
              <button type="button" className={linkBtn} onClick={() => window.open(LINKEDIN, '_blank', 'noopener')}><Ic d={ICON.linkedin} className="size-4 shrink-0" />LinkedIn</button>
              <button type="button" className={linkBtn} onClick={async () => { if (await copyEmail()) toast(t('copied_toast')) }}><Ic d={ICON.copy} className="size-4 shrink-0" />{t('copy')}</button>
              <button type="button" className={linkBtn} onClick={downloadVcard}><Ic d={ICON.vcard} className="size-4 shrink-0" />{t('save')}</button>
            </div>
          </Card>
          <Card title={t('c_keys')} action={<button type="button" onClick={go(() => window.dispatchEvent(new Event('open-shortcuts')))} className="cursor-pointer text-[length:calc(12px*var(--fs,1))] text-muted transition-colors hover:text-ink">{t('w_all')}</button>}>
            <ul className="flex flex-col gap-2">
              {QUICK.map((q) => SHORTCUTS.find((x) => x[1] === q)).filter(Boolean).map(([keys, k]) => (
                <li key={k} className="flex items-center justify-between gap-3 text-[length:calc(13px*var(--fs,1))]">
                  <span className="min-w-0 truncate">{t(k)}</span>
                  <span className="flex shrink-0 gap-1">{keys.map((x) => <kbd key={x} className="min-w-6 rounded-md border border-line bg-bg/60 px-1.5 py-0.5 text-center text-[length:calc(12px*var(--fs,1))] text-muted">{x}</kbd>)}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card title={t('w_tip')} action={<button type="button" aria-label={t('w_next')} title={t('w_next')} onClick={() => setTip((n) => (n + 1) % TIPS.length)} className="cursor-pointer text-[length:calc(16px*var(--fs,1))] text-muted transition-colors hover:text-ink">↻</button>}>
            <p className="text-[length:calc(14px*var(--fs,1))] leading-relaxed">{t(TIPS[tip])}</p>
          </Card>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
