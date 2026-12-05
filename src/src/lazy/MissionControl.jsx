import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useLang } from '../i18n.jsx'
import { CloseButton, Ic, ICON, PROJ, openProject, openTerminal, scrollToId, useFocusTrap, useWinsAll } from '../extras.jsx'

const SPACES = [['top', 'home', 'home'], ['work', 'work', 'nav_work'], ['stack', 'stack', 'nav_stack'], ['terminal', 'term', 'term_h'], ['contact', 'mail', 'nav_contact']]

/* Mission Control (Ctrl+Up): the sections as "spaces" on top, every window below */
export default function MissionControl() {
  const { t } = useLang()
  const wins = useWinsAll()
  const [open, setOpen] = useState(false)
  const trap = useFocusTrap(open)
  useEffect(() => {
    const op = () => setOpen(true)
    const k = (e) => {
      const el = e.target, typing = el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable
      if (e.ctrlKey && e.key === 'ArrowUp' && !typing) { e.preventDefault(); setOpen((o) => !o) }
      else if (e.key === 'Escape') setOpen(false)
    }
    addEventListener('open-mission', op); addEventListener('keydown', k)
    return () => { removeEventListener('open-mission', op); removeEventListener('keydown', k) }
  }, [])
  const list = [
    ...PROJ.map(([id, title, letter]) => ({ title, letter, state: wins[id].s, go: () => openProject(id) })),
    { title: 'Finder', letter: 'F', state: 'open', go: () => scrollToId('stack') },
    { title: 'Terminal', letter: 'T', state: 'open', go: () => openTerminal() },
    { title: 'Mail', letter: 'M', state: 'open', go: () => scrollToId('contact') },
  ]
  const pick = (fn) => { setOpen(false); setTimeout(fn, 180) }
  const badge = { open: t('mc_open'), min: t('mc_min'), closed: t('mc_closed') }
  return (
    <AnimatePresence>
      {open && (
        <motion.div data-lenis-prevent ref={trap} role="dialog" aria-modal="true" aria-label="Mission Control"
          initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} transition={{ duration: 0.25 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false) }}
          className="fixed inset-0 z-[76] overflow-auto px-6 pb-28 pt-[8vh]"
          style={{ background: 'color-mix(in srgb, var(--color-bg) 72%, transparent)', backdropFilter: 'blur(26px)' }}>
          <CloseButton onClick={() => setOpen(false)} className="fixed right-5 top-5" />
          <div className="mx-auto max-w-[980px]">
            <h2 className="mb-3 text-[length:calc(13px*var(--fs,1))] text-muted">{t('mc_spaces')}</h2>
            <ul className="flex flex-wrap gap-3">
              {SPACES.map(([id, ic, k]) => (
                <li key={id}>
                  <button type="button" autoFocus={id === 'top'} onClick={() => pick(() => scrollToId(id))}
                    className="gborder flex w-[130px] cursor-pointer flex-col items-center gap-2 rounded-2xl px-3 py-4 text-[length:calc(14px*var(--fs,1))]">
                    <Ic d={ICON[ic]} className="size-6 text-muted" />{t(k)}
                  </button>
                </li>
              ))}
            </ul>
            <h2 className="mb-3 mt-10 text-[length:calc(13px*var(--fs,1))] text-muted">{t('mc_windows')}</h2>
            <motion.ul initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.04 } } }} className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {list.map((w) => (
                <motion.li key={w.title} variants={{ h: { opacity: 0, scale: 0.9 }, s: { opacity: 1, scale: 1 } }}>
                  <button type="button" onClick={() => pick(w.go)} className="gborder flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl text-left">
                    <span className="tbar flex items-center gap-1.5 px-3 py-2.5" aria-hidden="true">
                      <i className="size-2.5 rounded-full bg-[#ff5f57]" /><i className="size-2.5 rounded-full bg-[#febc2e]" /><i className="size-2.5 rounded-full bg-[#28c840]" />
                    </span>
                    <span className="flex items-center gap-3 px-4 py-5">
                      <span className="dtile flex size-12 shrink-0 items-center justify-center rounded-[24%] font-display text-[length:calc(20px*var(--fs,1))] font-bold">{w.letter}</span>
                      <span className="min-w-0"><span className="block truncate font-medium">{w.title}</span><span className="block text-[length:calc(12px*var(--fs,1))] text-muted">{badge[w.state]}</span></span>
                    </span>
                  </button>
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
