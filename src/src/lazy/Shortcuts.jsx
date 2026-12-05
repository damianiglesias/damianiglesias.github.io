import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useLang } from '../i18n.jsx'
import { CloseButton, SHORTCUTS, useFocusTrap } from '../extras.jsx'

/* "?" opens the list of keyboard shortcuts */
export default function Shortcuts() {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const trap = useFocusTrap(open)
  useEffect(() => {
    const key = (e) => {
      const el = e.target
      const typing = el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable
      if (e.key === '?' && !typing && !e.ctrlKey && !e.metaKey) { e.preventDefault(); setOpen((o) => !o) }
      else if (e.key === 'Escape') setOpen(false)
    }
    const op = () => setOpen(true)
    addEventListener('keydown', key); addEventListener('open-shortcuts', op)
    return () => { removeEventListener('keydown', key); removeEventListener('open-shortcuts', op) }
  }, [])
  const rows = SHORTCUTS.map(([keys, k]) => [keys, t(k)])
  return (
    <AnimatePresence>
      {open && (
        <motion.div ref={trap} role="dialog" aria-modal="true" aria-label={t('c_keys')}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false) }}
          className="fixed inset-0 z-[74] flex items-center justify-center p-4"
          style={{ background: 'color-mix(in srgb, var(--color-bg) 45%, transparent)', backdropFilter: 'blur(6px)' }}>
          <motion.div data-lenis-prevent initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.16 }}
            className="max-h-[88vh] w-full max-w-[460px] overflow-auto overscroll-contain rounded-3xl border border-line bg-panel/85 p-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,.7)] backdrop-blur-2xl">
            <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-[length:calc(22px*var(--fs,1))] font-bold">{t('c_keys')}</h2><CloseButton onClick={() => setOpen(false)} /></div>
            <ul className="flex flex-col gap-1">
              {rows.map(([keys, label], i) => (
                <li key={i} className="flex items-center justify-between gap-4 rounded-xl px-3 py-2 text-[length:calc(15px*var(--fs,1))]">
                  <span>{label}</span>
                  <span className="flex gap-1">{keys.map((k) => <kbd key={k} className="min-w-7 rounded-md border border-line bg-bg/60 px-2 py-0.5 text-center text-[length:calc(13px*var(--fs,1))] text-muted">{k}</kbd>)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[length:calc(13px*var(--fs,1))] text-muted">{t('k_off')}</p>
            <button type="button" autoFocus onClick={() => setOpen(false)} className="mt-4 cursor-pointer text-[length:calc(13px*var(--fs,1))] text-muted transition-colors hover:text-ink">Esc</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
