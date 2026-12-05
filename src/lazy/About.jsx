import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useLang } from '../i18n.jsx'
import { pageStats, useFocusTrap, useTheme } from '../extras.jsx'

const V = __VERSIONS__

/* "About this site", like About This Mac: what it is made with, plus live numbers from this visit */
export default function About() {
  const { t, lang } = useLang()
  const theme = useTheme()
  const [open, setOpen] = useState(false)
  const [st, setSt] = useState(null)
  const trap = useFocusTrap(open)
  useEffect(() => {
    const op = () => { setSt(pageStats()); setOpen(true) }
    const k = (e) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('open-about', op); addEventListener('keydown', k)
    return () => { removeEventListener('open-about', op); removeEventListener('keydown', k) }
  }, [])
  const rows = [
    [t('ab_framework'), `React ${V.react}`], [t('ab_styles'), `Tailwind CSS ${V.tailwind}`], [t('ab_anim'), `Motion ${V.motion}`],
    [t('ab_scroll'), `Lenis ${V.lenis}`], ['Build', `Vite ${V.vite}`], [t('ab_font'), 'Inter Variable'], [t('ab_host'), 'GitHub Pages'],
    [t('ab_weight'), st ? `${st.kb} KB` : '—'], [t('ab_load'), st?.load ? `${st.load} ms` : '—'], [t('ab_lang'), lang.toUpperCase()], [t('ab_theme'), theme],
  ]
  return (
    <AnimatePresence>
      {open && (
        <motion.div ref={trap} role="dialog" aria-modal="true" aria-label={t('about_t')}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false) }}
          className="fixed inset-0 z-[74] flex items-center justify-center p-4"
          style={{ background: 'color-mix(in srgb, var(--color-bg) 45%, transparent)', backdropFilter: 'blur(6px)' }}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.18 }}
            className="w-full max-w-[400px] overflow-hidden rounded-3xl border border-line bg-panel/85 shadow-[0_30px_80px_-20px_rgba(0,0,0,.7)] backdrop-blur-2xl">
            <div className="px-4 pt-3.5">
              <button type="button" aria-label="Close" autoFocus onClick={() => setOpen(false)} className="flex size-3 cursor-pointer rounded-full bg-[#ff5f57]" />
            </div>
            <div className="px-8 pb-2 pt-3 text-center">
              <div className="dtile mx-auto flex size-20 items-center justify-center rounded-[24%] font-display text-[length:calc(30px*var(--fs,1))] font-bold">DI</div>
              <h2 className="mt-4 font-display text-[length:calc(26px*var(--fs,1))] font-bold leading-tight">Damian Iglesias</h2>
              <p className="mt-1 text-[length:calc(14px*var(--fs,1))] text-muted">{t('about_sub')}</p>
            </div>
            <dl className="px-8 pb-7 pt-3 text-[length:calc(14px*var(--fs,1))]">
              {rows.map(([k, val]) => (
                <div key={k} className="flex justify-between gap-4 py-1.5"><dt className="text-muted">{k}</dt><dd className="text-right tabular-nums">{val}</dd></div>
              ))}
            </dl>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
