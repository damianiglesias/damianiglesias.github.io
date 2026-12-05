import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { LINKEDIN, useLang } from '../i18n.jsx'
import { GITHUB, Ic, ICON, PROJ, copyEmail, downloadVcard, CloseButton, openProject, openTerminal, setTheme, toast, useFocusTrap, useTheme } from '../extras.jsx'

export default function Launchpad() {
  const { t, lang, setLang } = useLang()
  const theme = useTheme()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const trap = useFocusTrap(open)
  useEffect(() => {
    const op = () => { setQ(''); setOpen(true) }
    const key = (e) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('open-launchpad', op); addEventListener('keydown', key)
    return () => { removeEventListener('open-launchpad', op); removeEventListener('keydown', key) }
  }, [])
  const go = (id) => () => document.querySelector(`a[href="#${id}"]`)?.click()
  const items = [
    { k: 'home', label: t('home'), run: go('top') },
    { k: 'work', label: t('nav_work'), run: go('work') },
    { k: 'stack', label: t('nav_stack'), run: go('stack') },
    { k: 'mail', label: t('nav_contact'), run: go('contact') },
    ...PROJ.map(([id, title, letter]) => ({ k: id, label: title, letter, run: () => openProject(id) })),
    { k: 'term', label: 'Terminal', run: openTerminal },
    { k: 'keys', label: t('c_keys'), run: () => window.dispatchEvent(new Event('open-shortcuts')) },
    { k: 'mission', label: 'Mission Control', run: () => window.dispatchEvent(new Event('open-mission')) },
    { k: 'widgets', label: t('widgets'), run: () => window.dispatchEvent(new Event('open-widgets')) },
    { k: 'info', label: t('about_t'), run: () => window.dispatchEvent(new Event('open-about')) },
    { k: 'github', label: 'GitHub', run: () => window.open(GITHUB, '_blank', 'noopener') },
    { k: 'linkedin', label: 'LinkedIn', run: () => window.open(LINKEDIN, '_blank', 'noopener') },
    { k: 'search', label: t('search'), run: () => window.dispatchEvent(new Event('open-palette')) },
    { k: theme === 'dark' ? 'sun' : 'moon', label: t('cc_appearance'), run: () => setTheme(theme === 'dark' ? 'light' : 'dark') },
    { k: 'lang', label: t('lang'), run: () => setLang(lang === 'en' ? 'es' : 'en') },
    { k: 'copy', label: t('copy'), run: async () => { if (await copyEmail()) toast(t('copied_toast')) } },
    { k: 'vcard', label: t('save'), run: downloadVcard },
  ]
  const list = items.filter((i) => i.label.toLowerCase().includes(q.trim().toLowerCase()))
  const pick = (i) => { setOpen(false); setTimeout(i.run, 160) }
  return (
    <AnimatePresence>
      {open && (
        <motion.div data-lenis-prevent ref={trap} role="dialog" aria-modal="true" aria-label="Launchpad"
          initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.25 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false) }}
          className="fixed inset-0 z-[75] flex flex-col items-center overflow-auto px-6 pb-24 pt-[9vh]"
          style={{ background: 'color-mix(in srgb, var(--color-bg) 72%, transparent)', backdropFilter: 'blur(28px)' }}>
          <CloseButton onClick={() => setOpen(false)} className="fixed right-5 top-5" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} aria-label={t('search')}
            className="w-[min(280px,80vw)] rounded-full border border-line bg-panel/70 transition-colors focus:border-ink/60 px-5 py-2 text-center text-[length:calc(15px*var(--fs,1))] outline-none placeholder:text-muted" />
          <motion.ul initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.025, delayChildren: 0.05 } } }}
            className="mt-12 grid w-full max-w-[860px] grid-cols-3 gap-x-4 gap-y-9 sm:grid-cols-5 md:grid-cols-6">
            {list.map((i) => (
              <motion.li key={i.label} variants={{ h: { opacity: 0, scale: 0.6 }, s: { opacity: 1, scale: 1 } }} className="flex justify-center">
                <button type="button" onClick={() => pick(i)} className="group flex cursor-pointer flex-col items-center gap-2.5 outline-offset-4">
                  <span className="dtile flex size-[72px] items-center justify-center rounded-[24%] text-ink transition-transform duration-200 group-hover:scale-105 sm:size-[88px]">
                    {i.letter ? <span className="font-display text-[length:calc(34px*var(--fs,1))] font-bold">{i.letter}</span> : <Ic d={ICON[i.k]} className="size-[42%]" />}
                  </span>
                  <span className="max-w-[96px] truncate text-[length:calc(13px*var(--fs,1))]">{i.label}</span>
                </button>
              </motion.li>
            ))}
          </motion.ul>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
