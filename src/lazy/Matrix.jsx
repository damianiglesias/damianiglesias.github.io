import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n.jsx'
import { getMotion, toast } from '../extras.jsx'

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
const CHARS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ0123456789'

/* easter egg: Konami code or the "matrix" terminal command makes characters rain for a few seconds */
export default function Matrix() {
  const { t } = useLang()
  const [on, setOn] = useState(false)
  const [fade, setFade] = useState(false)
  const cv = useRef(null)
  useEffect(() => {
    let seq = [], timer
    const start = () => { if (!getMotion()) return; clearTimeout(timer); setFade(false); setOn(true); timer = setTimeout(() => setFade(true), 6200); setTimeout(() => setOn(false), 7000) }
    const key = (e) => {
      seq = [...seq, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-KONAMI.length)
      if (seq.join() === KONAMI.join()) { seq = []; toast(t('konami')); start() }
    }
    addEventListener('keydown', key); addEventListener('matrix', start)
    return () => { removeEventListener('keydown', key); removeEventListener('matrix', start); clearTimeout(timer) }
  }, [t])
  useEffect(() => {
    if (!on) return
    const c = cv.current, ctx = c.getContext('2d'), size = 16
    c.width = innerWidth; c.height = innerHeight
    const cols = Math.ceil(c.width / size), drops = Array.from({ length: cols }, () => Math.random() * -40)
    let raf
    const draw = () => {
      ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(0, 0, c.width, c.height)
      ctx.font = `${size}px monospace`
      drops.forEach((y, i) => {
        const ch = CHARS[(Math.random() * CHARS.length) | 0]
        ctx.fillStyle = '#c8ffd4'; ctx.fillText(ch, i * size, y * size)
        ctx.fillStyle = '#22c55e'; ctx.fillText(CHARS[(Math.random() * CHARS.length) | 0], i * size, (y - 1) * size)
        drops[i] = y * size > c.height && Math.random() > 0.975 ? 0 : y + 1
      })
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [on])
  if (!on) return null
  return <canvas ref={cv} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[95] size-full transition-opacity duration-700" style={{ opacity: fade ? 0 : 0.92 }} />
}
