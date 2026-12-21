import { lazy, Suspense, useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { LangProvider, useT } from './i18n.jsx'
import { FloatingNav, Hero, Work, Stack, TerminalSection, Contact, Footer } from './components.jsx'
import { Dock, Greeting, ScrollProgress, TextReveal, Toast, useAnalytics, useLenis, useMotion, useShortcuts, useSounds } from './extras.jsx'

const CommandPalette = lazy(() => import('./lazy/Palette.jsx'))
const Launchpad = lazy(() => import('./lazy/Launchpad.jsx'))
const Shortcuts = lazy(() => import('./lazy/Shortcuts.jsx'))
const About = lazy(() => import('./lazy/About.jsx'))
const Widgets = lazy(() => import('./lazy/Widgets.jsx'))
const MissionControl = lazy(() => import('./lazy/MissionControl.jsx'))
const ContextMenu = lazy(() => import('./lazy/ContextMenu.jsx'))
const Matrix = lazy(() => import('./lazy/Matrix.jsx'))

function Skip() {
  const t = useT()
  return <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg">{t('skip')}</a>
}

export default function App() {
  useLenis()
  useAnalytics()
  useSounds()
  useShortcuts()
  const motionOn = useMotion()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const set = (e) => {
      const b = e.target.closest?.('.splash')
      if (!b || b.contains(e.relatedTarget)) return
      const r = b.getBoundingClientRect()
      b.style.setProperty('--x', `${e.clientX - r.left}px`); b.style.setProperty('--y', `${e.clientY - r.top}px`)
    }
    document.addEventListener('pointerover', set); document.addEventListener('pointerout', set)
    return () => { document.removeEventListener('pointerover', set); document.removeEventListener('pointerout', set) }
  }, [])
  // the overlays (search, launchpad, widgets...) are fetched on the first interaction, and whatever the visitor asked for is replayed once they are in
  useEffect(() => {
    const names = ['open-palette', 'open-launchpad', 'open-mission', 'open-about', 'open-widgets', 'open-shortcuts']
    const evs = ['keydown', 'pointerdown', 'pointermove', 'touchstart', 'wheel', 'scroll']
    let started = false, pending = null
    const off = () => { evs.forEach((n) => removeEventListener(n, onUser)); names.forEach((n) => removeEventListener(n, onOpen)) }
    const kick = () => {
      if (started) return
      started = true; setReady(true)
      Promise.all([import('./lazy/Palette.jsx'), import('./lazy/Launchpad.jsx'), import('./lazy/Shortcuts.jsx'), import('./lazy/MissionControl.jsx'), import('./lazy/About.jsx'), import('./lazy/Widgets.jsx')])
        .then(() => setTimeout(() => { off(); pending?.() }, 400))
    }
    function onOpen(e) { kick(); pending = () => window.dispatchEvent(new Event(e.type)) }
    function onUser(e) {
      kick()
      if (e.type === 'keydown' && (e.key === '?' || e.ctrlKey || e.metaKey)) {
        const init = { key: e.key, code: e.code, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey, bubbles: true }
        pending = () => window.dispatchEvent(new KeyboardEvent('keydown', init))
      }
    }
    evs.forEach((n) => addEventListener(n, onUser, { passive: true })); names.forEach((n) => addEventListener(n, onOpen))
    return off
  }, [])
  return (
    <MotionConfig reducedMotion={motionOn ? 'user' : 'always'}>
      <LangProvider>
        <Skip />
        <ScrollProgress />
        <FloatingNav />
        <Greeting />
        <Hero />
        <TextReveal />
        <main id="main">
          <Work />
          <Stack />
          <TerminalSection />
          <Contact />
        </main>
        <Footer />
        <Dock />
        <Toast />
        {ready && <Suspense fallback={null}><CommandPalette /><Launchpad /><Shortcuts /><About /><Widgets /><MissionControl /><ContextMenu /><Matrix /></Suspense>}
      </LangProvider>
    </MotionConfig>
  )
}
