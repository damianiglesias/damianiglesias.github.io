import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useLang } from '../i18n.jsx'
import { Ic, ICON, copyEmail, downloadVcard, setTheme, toast, useTheme } from '../extras.jsx'

/* macOS-style right-click menu. Native menu stays on links, text fields and selected text (or hold Shift). */
export default function ContextMenu() {
  const { t } = useLang()
  const theme = useTheme()
  const [at, setAt] = useState(null)
  const ref = useRef(null)
  const fire = (name) => () => window.dispatchEvent(new Event(name))
  const items = [
    { k: 'search', label: t('search'), run: fire('open-palette') },
    { k: 'mission', label: 'Mission Control', run: fire('open-mission') },
    { k: 'launchpad', label: 'Launchpad', run: fire('open-launchpad') },
    { k: 'widgets', label: t('widgets'), run: fire('open-widgets') },
    'sep',
    { k: theme === 'dark' ? 'sun' : 'moon', label: t('c_theme'), run: () => setTheme(theme === 'dark' ? 'light' : 'dark', at) },
    { k: 'copy', label: t('c_copy'), run: async () => { if (await copyEmail()) toast(t('copied_toast')) } },
    { k: 'vcard', label: t('c_vcard'), run: downloadVcard },
    'sep',
    { k: 'keys', label: t('c_keys'), run: fire('open-shortcuts') },
    { k: 'info', label: t('about_t'), run: fire('open-about') },
  ]
  useEffect(() => {
    const cm = (e) => {
      const el = e.target
      if (e.shiftKey || el.closest?.('input,textarea,a[href],[contenteditable="true"]') || String(getSelection())) return
      e.preventDefault(); setAt({ x: e.clientX, y: e.clientY })
    }
    const close = () => setAt(null)
    const k = (e) => { if (e.key === 'Escape') close() }
    document.addEventListener('contextmenu', cm); document.addEventListener('pointerdown', (e) => { if (!ref.current?.contains(e.target)) close() })
    addEventListener('scroll', close, { passive: true }); addEventListener('resize', close); addEventListener('keydown', k)
    return () => { document.removeEventListener('contextmenu', cm); removeEventListener('scroll', close); removeEventListener('resize', close); removeEventListener('keydown', k) }
  }, [])
  useEffect(() => { if (at) ref.current?.querySelector('button')?.focus() }, [at])
  const onKey = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const b = [...ref.current.querySelectorAll('button')], i = b.indexOf(document.activeElement)
    b[(i + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus()
  }
  if (!at) return null
  const x = Math.min(at.x, innerWidth - 250), y = Math.min(at.y, innerHeight - 400)
  return (
    <motion.div ref={ref} role="menu" onKeyDown={onKey} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.12 }}
      style={{ left: x, top: Math.max(8, y), transformOrigin: 'top left' }}
      className="fixed z-[90] w-[240px] rounded-2xl border border-line bg-panel/85 p-1.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,.65)] backdrop-blur-2xl">
      {items.map((it, i) => it === 'sep'
        ? <div key={i} className="mx-2 my-1 h-px bg-line" role="separator" />
        : (
          <button key={it.label} type="button" role="menuitem" onClick={() => { setAt(null); setTimeout(it.run, 60) }}
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left text-[length:calc(14px*var(--fs,1))] transition-colors hover:bg-ink/10 focus-visible:bg-ink/10">
            <Ic d={ICON[it.k]} className="size-4 text-muted" />{it.label}
          </button>
        ))}
    </motion.div>
  )
}
