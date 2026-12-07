import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { LINKEDIN, useLang } from '../i18n.jsx'
import { EMAIL, GITHUB, Ic, ICON, PROJ, copyEmail, downloadVcard, openProject, openTerminal, setTheme, toast, useFocusTrap, useTheme } from '../extras.jsx'

const STACK = [['s_prog', 'code'], ['s_linux', 'term'], ['s_auto', 'zap'], ['s_net', 'lang'], ['s_virt', 'stack'], ['s_sec', 'shield']]
const SUGGESTED = ['act-term', 'sec-work', 'proj-amnesiaos', 'act-theme', 'act-copy', 'act-launchpad']
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const getRecent = () => { try { return JSON.parse(localStorage.getItem('recent') || '[]') } catch { return [] } }
const pushRecent = (id) => { try { localStorage.setItem('recent', JSON.stringify([id, ...getRecent().filter((x) => x !== id)].slice(0, 4))) } catch {} }

/* Spotlight-style search: Ctrl+Space (or Ctrl/Cmd+K). Suggestions and recent items when empty, ranked results while typing. */
export default function SpotlightSearch() {
  const { t, lang, setLang } = useLang()
  const theme = useTheme()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const [recent, setRecent] = useState([])
  const trap = useFocusTrap(open)
  useEffect(() => {
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.code === 'Space' || e.key.toLowerCase() === 'k')) { e.preventDefault(); setOpen((o) => !o) }
      else if (e.key === 'Escape') setOpen(false)
    }
    const op = () => setOpen(true)
    addEventListener('keydown', key); addEventListener('open-palette', op)
    return () => { removeEventListener('keydown', key); removeEventListener('open-palette', op) }
  }, [])
  useEffect(() => { if (open) { setQ(''); setSel(0); setRecent(getRecent()) } }, [open])

  const go = (id) => () => document.querySelector(`a[href="#${id}"]`)?.click()
  const S = 'kind_section', P = 'kind_project', T = 'kind_tool', A = 'kind_action'
  const cmds = [
    { id: 'sec-home', k: 'home', label: t('home'), kind: S, kw: 'inicio start top', run: go('top') },
    { id: 'sec-work', k: 'work', label: t('nav_work'), kind: S, kw: 'projects proyectos portfolio', run: go('work') },
    { id: 'sec-stack', k: 'stack', label: t('nav_stack'), kind: S, kw: 'tools tech herramientas tecnologias', run: go('stack') },
    { id: 'sec-contact', k: 'mail', label: t('nav_contact'), kind: S, kw: 'email correo contacto contact', run: go('contact') },
    ...PROJ.map(([id, n]) => ({ id: `proj-${id}`, k: 'work', label: n, kind: P, kw: 'project proyecto', run: () => openProject(id) })),
    ...STACK.flatMap(([k, ic]) => t(`${k}_d`).split(', ').map((n) => ({ id: `tool-${n}`, k: ic, label: n, kind: T, kw: t(k), run: go('stack') }))),
    { id: 'act-theme', k: theme === 'dark' ? 'sun' : 'moon', label: t('c_theme'), kind: A, kw: 'dark light oscuro claro tema appearance', run: () => setTheme(theme === 'dark' ? 'light' : 'dark') },
    { id: 'act-lang', k: 'lang', label: t('c_lang'), kind: A, kw: 'language idioma english español spanish ingles', run: () => setLang(lang === 'en' ? 'es' : 'en') },
    { id: 'act-copy', k: 'copy', label: t('c_copy'), kind: A, kw: 'email correo mail', run: async () => { if (await copyEmail()) toast(t('copied_toast')) } },
    { id: 'act-send', k: 'mail', label: t('c_send'), kind: A, kw: 'email correo mail', run: () => { location.href = `mailto:${EMAIL}` } },
    { id: 'act-vcard', k: 'vcard', label: t('c_vcard'), kind: A, kw: 'contact contacto download vcf', run: downloadVcard },
    { id: 'act-term', k: 'term', label: t('c_term'), kind: A, kw: 'terminal shell console consola', run: openTerminal },
    { id: 'act-launchpad', k: 'launchpad', label: t('c_lp'), kind: A, kw: 'apps launchpad', run: () => window.dispatchEvent(new Event('open-launchpad')) },
    { id: 'act-keys', k: 'keys', label: t('c_keys'), kind: A, kw: 'shortcuts atajos keyboard teclado help ayuda', run: () => window.dispatchEvent(new Event('open-shortcuts')) },
    { id: 'act-mission', k: 'mission', label: 'Mission Control', kind: A, kw: 'windows ventanas spaces expose', run: () => window.dispatchEvent(new Event('open-mission')) },
    { id: 'act-widgets', k: 'widgets', label: t('widgets'), kind: A, kw: 'clock reloj hora time status estado', run: () => window.dispatchEvent(new Event('open-widgets')) },
    { id: 'act-about', k: 'info', label: t('about_t'), kind: A, kw: 'about acerca info versions stack', run: () => window.dispatchEvent(new Event('open-about')) },
    { id: 'act-github', k: 'github', label: t('c_gh'), kind: A, kw: 'github code repos', run: () => window.open(GITHUB, '_blank', 'noopener') },
    { id: 'act-linkedin', k: 'linkedin', label: t('c_li'), kind: A, kw: 'linkedin cv', run: () => window.open(LINKEDIN, '_blank', 'noopener') },
  ]
  const byId = Object.fromEntries(cmds.map((c) => [c.id, c]))
  const qn = norm(q.trim())
  const score = (c) => {
    const l = norm(c.label), extra = norm(`${c.kw} ${t(c.kind)}`)
    if (l.startsWith(qn)) return 100
    if (l.split(/[\s\-/]+/).some((w) => w.startsWith(qn))) return 80
    if (l.includes(qn)) return 60
    if (extra.includes(qn)) return 40
    let i = 0; for (const ch of l) if (ch === qn[i]) i++
    return qn.length >= 2 && i === qn.length ? 20 : 0
  }
  let items
  if (qn) items = cmds.map((c) => ({ c, s: score(c) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => ({ c: x.c, group: null }))
  else {
    const rec = recent.map((id) => byId[id]).filter(Boolean)
    const sug = SUGGESTED.map((id) => byId[id]).filter((c) => c && !rec.includes(c))
    items = [...rec.map((c) => ({ c, group: 'sg_recent' })), ...sug.map((c) => ({ c, group: 'sg_suggested' }))]
  }
  const run = (c) => { if (!c) return; pushRecent(c.id); setOpen(false); setTimeout(c.run, 120) }
  const onKey = (e) => {
    const n = Math.max(items.length, 1)
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => (s + 1) % n) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => (s - 1 + n) % n) }
    else if (e.key === 'Enter') { e.preventDefault(); run(items[sel]?.c) }
  }
  const label = (text) => {
    const i = qn ? norm(text).indexOf(qn) : -1
    return i < 0 ? text : <>{text.slice(0, i)}<b className="font-semibold">{text.slice(i, i + qn.length)}</b>{text.slice(i + qn.length)}</>
  }
  return (
    <AnimatePresence>
      {open && (
        <motion.div ref={trap} role="dialog" aria-modal="true" aria-label={t('search')}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false) }}
          className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[18vh]"
          style={{ background: 'color-mix(in srgb, var(--color-bg) 35%, transparent)' }}>
          <motion.div initial={{ opacity: 0, scale: 0.96, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, y: -6 }} transition={{ duration: 0.16 }}
            className="w-full max-w-[680px] overflow-hidden rounded-[22px] border border-line bg-panel/75 shadow-[0_40px_100px_-20px_rgba(0,0,0,.7)] backdrop-blur-2xl">
            <div className="flex items-center gap-4 px-5 py-4">
              <Ic d={ICON.search} className="size-7 shrink-0 text-muted" />
              <input autoFocus role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-activedescendant={items[sel] ? `cmd-${sel}` : undefined} aria-label={t('search')}
                value={q} onChange={(e) => { setQ(e.target.value); setSel(0) }} onKeyDown={onKey} placeholder={t('ph')}
                autoComplete="off" spellCheck={false} className="w-full bg-transparent text-[length:calc(24px*var(--fs,1))] font-light outline-none placeholder:text-muted" />
            </div>
            <ul data-lenis-prevent id="cmd-list" role="listbox" className="overscroll-contain max-h-[52vh] overflow-auto border-t border-line p-2">
              {items.length ? items.map(({ c, group }, i) => (
                <li key={c.id} role="presentation">
                  {group && (i === 0 || items[i - 1].group !== group) && <div className="px-3 pb-1 pt-2 text-[length:calc(12px*var(--fs,1))] text-muted">{t(group)}</div>}
                  <div id={`cmd-${i}`} role="option" aria-selected={i === sel} onMouseEnter={() => setSel(i)} onClick={() => run(c)}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-[length:calc(15px*var(--fs,1))] ${i === sel ? 'bg-ink/10' : ''}`}>
                    <span className="dtile flex size-8 shrink-0 items-center justify-center rounded-[24%]"><Ic d={ICON[c.k]} className="size-[16px]" /></span>
                    <span className="min-w-0 flex-1 truncate">{label(c.label)}</span>
                    <span className="text-[length:calc(12px*var(--fs,1))] text-muted">{t(c.kind)}</span>
                    {i === sel && <kbd className="rounded-md border border-line px-1.5 py-0.5 text-xs text-muted">↵</kbd>}
                  </div>
                </li>
              )) : (
                <li role="presentation" className="px-3 py-6 text-center text-muted">{t('nores')}<div className="mt-1 text-[length:calc(13px*var(--fs,1))]">{t('sg_try')}</div></li>
              )}
            </ul>
            <div className="border-t border-line px-5 py-2 text-[length:calc(12px*var(--fs,1))] text-muted">{t('sg_hint')}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
