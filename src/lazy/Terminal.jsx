import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import { LINKEDIN, useLang } from '../i18n.jsx'
import { EMAIL, GITHUB, PROJ, copyEmail, getMotion, scrollToId, setMotion, setPref, setTheme, useTheme } from '../extras.jsx'
import StaticWindow from '../StaticWindow.jsx'

const V = __VERSIONS__
const CMDS = ['help', 'about', 'ls', 'cat', 'open', 'projects', 'stack', 'theme', 'lang', 'motion', 'sound', 'email', 'github', 'linkedin', 'fastfetch', 'neofetch', 'whoami', 'uname', 'fortune', 'coffee', 'matrix', 'history', 'clear', 'date', 'echo', 'sudo', 'rm', 'exit']
const HELP = ['help          list commands', 'about         who is behind this site', 'ls            list sections', 'cat <project>  amnesiaos | omniform | filestudio | pihole | mchose', 'open <x>       home | work | stack | contact', 'projects      list projects', 'stack         list tools', 'theme <x>      dark | light | toggle', 'lang <x>       en | es', 'motion <x>     on | off', 'sound <x>      on | off', 'email         copy the email address', 'github | linkedin', 'fastfetch     system info', 'whoami | uname | fortune | coffee | matrix', 'history | clear | date | echo']
const CAT = {
  amnesiaos: ['AmnesiaOS', 'Minimal Linux built from scratch that boots entirely into RAM.', 'stack: Linux From Scratch, Kernel 6.16.1, initramfs, BusyBox', 'repo:  github.com/damianiglesias/amnesiaOS'],
  omniform: ['Omniform', 'Paste a link, pick a format, get the file.', 'stack: Tauri, React, Rust', 'repo:  github.com/damianiglesias/omniform'],
  filestudio: ['File Studio', 'PDFs, images, Office documents, audio and video, all processed locally.', 'stack: Tauri, React, Rust', 'repo:  github.com/damianiglesias/file-studio'],
  mchose: ['MCHOSE Linux Hub', 'Configure MCHOSE gaming mice on Linux with a native GTK4 app.', 'stack: Python, GTK4, libadwaita', 'repo:  github.com/damianiglesias/mchose-hub-linux'],
  pihole: ['Pi-hole & Unbound deploy', 'One script sets up a private, recursive DNS server on Ubuntu Server.', 'stack: Bash, Ansible, Docker', 'repo:  github.com/damianiglesias/pihole-ubuntu-deploy'],
}
const FORTUNES = ["There is no cloud, just someone else's computer.", 'It works on my machine.', 'Have you tried turning it off and on again?', 'Real programmers read the man pages.', 'Always back up before you rm.']
const TRY = ['help', 'fastfetch', 'ls', 'cat amnesiaos', 'theme light']
const LOGO = ['██████╗ ██╗', '██╔══██╗██║', '██║  ██║██║', '██║  ██║██║', '██████╔╝██║', '╚═════╝ ╚═╝']
const SWATCH = ['#ff5f57', '#febc2e', '#28c840', '#60a5fa', '#c084fc', '#f472b6', '#f4f4f5', '#8b8b92']
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let uid = 0

/* output lines slide in one after another */
function Out({ lines }) {
  return (
    <div className="mb-1">
      {lines.map((l, i) => (
        <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.035, duration: 0.25 }} className="text-muted">{l}</motion.div>
      ))}
    </div>
  )
}
/* fastfetch-style block: logo on the left, info on the right, colour bar at the end */
function Fetch({ rows }) {
  return (
    <div className="my-2 flex flex-wrap gap-x-8 gap-y-3">
      <motion.pre initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} aria-hidden="true" className="leading-[1.15] text-ink">{LOGO.join('\n')}</motion.pre>
      <ul>
        {rows.map(([k, val], i) => (
          <motion.li key={k} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.06 }} className="flex gap-3">
            <span className="w-16 shrink-0 text-emerald-400">{k}</span><span className="text-ink">{val}</span>
          </motion.li>
        ))}
        <motion.li initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + rows.length * 0.06 }} className="mt-2 flex gap-1" aria-hidden="true">
          {SWATCH.map((c) => <i key={c} className="size-3 rounded-[3px]" style={{ background: c }} />)}
        </motion.li>
      </ul>
    </div>
  )
}

export default function TerminalWindow() {
  const wrap = useRef(null), inp = useRef(null), log = useRef(null)
  const { lang, setLang, t } = useLang()
  const theme = useTheme()
  const inView = useInView(wrap, { once: true, amount: 0.5 })
  const [entries, setEntries] = useState([{ id: uid++, kind: 'out', lines: ['Welcome to damian@portfolio.', 'Type "help", tap a command above, or press Tab to autocomplete.'] }])
  const [v, setV] = useState('')
  const [ok, setOk] = useState(true)
  const [busy, setBusy] = useState(false)
  const hist = useRef([]), hi = useRef(-1), auto = useRef(false)
  const push = (e) => setEntries((l) => [...l, { id: uid++, ...e }])
  useEffect(() => { log.current?.scrollTo({ top: 1e9, behavior: getMotion() ? 'smooth' : 'auto' }) }, [entries])
  useEffect(() => {
    const f = () => inp.current?.focus({ preventScroll: true })
    addEventListener('focus-terminal', f)
    return () => removeEventListener('focus-terminal', f)
  }, [])

  const fetchRows = () => [['user', 'guest@portfolio'], ['os', 'AmnesiaOS (inspired)'], ['kernel', '6.16.1-amnesia'], ['shell', 'zsh 5.9'], ['stack', `React ${V.react} · Tailwind ${V.tailwind}`], ['motion', `Motion ${V.motion}`], ['theme', theme], ['lang', lang], ['uptime', `${Math.round(performance.now() / 1000)}s`], ['font', 'Inter Variable']]

  const run = (raw) => {
    const [c = '', ...a] = raw.trim().split(/\s+/), arg = a.join(' ').toLowerCase()
    const cmd = c.toLowerCase()
    if (!cmd) return
    let out = [], fetch = false, good = true
    switch (cmd) {
      case 'help': out = HELP; break
      case 'about': out = ['Damian Iglesias: systems administration and networking student.', 'I automate infrastructure and build Linux systems from scratch.']; break
      case 'ls': out = ['home/  work/  stack/  terminal/  contact/']; break
      case 'cat': if (CAT[arg]) out = CAT[arg]; else { out = ['usage: cat <amnesiaos|omniform|filestudio|pihole|mchose>']; good = false } break
      case 'open': {
        const valid = ['home', 'work', 'stack', 'contact'].includes(arg)
        if (valid) scrollToId(arg === 'home' ? 'top' : arg); else good = false
        out = [valid ? `opening ${arg}...` : 'usage: open <home|work|stack|contact>']; break
      }
      case 'projects': out = PROJ.map(([, n]) => `- ${n}`); break
      case 'stack': out = ['rust java python javascript bash', 'ubuntu debian netplan', 'ansible docker', 'pi-hole unbound bind', 'proxmox kvm lxc jellyfin']; break
      case 'theme': {
        const n = !arg || arg === 'toggle' ? (theme === 'dark' ? 'light' : 'dark') : arg
        if (n === 'dark' || n === 'light') { setTheme(n); out = [`theme: ${n}`] } else { out = ['usage: theme <dark|light|toggle>']; good = false }
        break
      }
      case 'lang': if (arg === 'en' || arg === 'es') { setLang(arg); out = [`lang: ${arg}`] } else { out = ['usage: lang <en|es>']; good = false } break
      case 'motion': if (arg === 'on' || arg === 'off') { setMotion(arg === 'on'); out = [`animations: ${arg}`] } else { out = ['usage: motion <on|off>']; good = false } break
      case 'sound': if (arg === 'on' || arg === 'off') { setPref('sound', arg); out = [`sound: ${arg}`] } else { out = ['usage: sound <on|off>']; good = false } break
      case 'email': copyEmail().then((done) => push({ kind: 'out', lines: [done ? `copied ${EMAIL}` : 'copy failed'] })); break
      case 'github': window.open(GITHUB, '_blank', 'noopener'); out = ['opening github...']; break
      case 'linkedin': window.open(LINKEDIN, '_blank', 'noopener'); out = ['opening linkedin...']; break
      case 'fastfetch': case 'neofetch': fetch = true; break
      case 'whoami': out = ['guest']; break
      case 'uname': out = ['Linux portfolio 6.16.1-amnesia x86_64 GNU/Linux']; break
      case 'fortune': out = [FORTUNES[(Math.random() * FORTUNES.length) | 0]]; break
      case 'coffee': out = ['    ( (', '     ) )', '  .------.', '  |      |]', "  '------'", '  one coffee, coming up.']; break
      case 'matrix': window.dispatchEvent(new Event('matrix')); out = ['Wake up, Neo...', 'The Matrix has you.']; break
      case 'history': out = hist.current.map((h, i) => `${i + 1}  ${h}`); break
      case 'clear': setEntries([]); return
      case 'date': out = [new Date().toString()]; break
      case 'echo': out = [a.join(' ')]; break
      case 'sudo': out = ['damian is not in the sudoers file. This incident will be reported.']; good = false; break
      case 'rm': out = a.join(' ').includes('-rf') ? ['nice try. permission denied.'] : ['rm: missing operand']; good = false; break
      case 'exit': out = ['logout', '(the terminal lives in the page: just scroll away)']; break
      default: out = [`command not found: ${c}. Try "help".`]; good = false
    }
    push({ kind: 'cmd', text: raw, ok: good })
    if (fetch) push({ kind: 'fetch', rows: fetchRows() })
    else if (out.length) push({ kind: 'out', lines: out })
    setOk(good)
  }
  const submit = (raw) => { if (raw.trim()) hist.current.push(raw); hi.current = hist.current.length; run(raw) }

  /* types a command by itself the first time the terminal scrolls into view */
  useEffect(() => {
    if (!inView || auto.current) return
    auto.current = true
    ;(async () => {
      setBusy(true)
      await sleep(400)
      for (let i = 1; i <= 'fastfetch'.length; i++) { setV('fastfetch'.slice(0, i)); await sleep(getMotion() ? 60 : 0) }
      await sleep(getMotion() ? 280 : 0)
      submit('fastfetch'); setV(''); setBusy(false)
    })()
  }, [inView])

  const m = v.match(/^(\S*)([\s\S]*)$/), head = m[1], tail = m[2]
  const hc = !head ? '' : CMDS.includes(head.toLowerCase()) ? 'text-emerald-400' : CMDS.some((x) => x.startsWith(head.toLowerCase())) ? 'text-ink' : 'text-red-400'
  const sugg = v && !/\s/.test(v) ? (hist.current.slice().reverse().find((h) => h.startsWith(v) && h !== v) || CMDS.find((x) => x.startsWith(v.toLowerCase()) && x !== v.toLowerCase()) || '') : ''
  const rest = sugg ? sugg.slice(v.length) : ''
  const onKey = (e) => {
    if (busy) return
    if (e.key === 'Enter') { submit(v); setV('') }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hi.current > 0) setV(hist.current[--hi.current]) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (hi.current < hist.current.length - 1) setV(hist.current[++hi.current]); else { hi.current = hist.current.length; setV('') } }
    else if ((e.key === 'Tab' || e.key === 'ArrowRight') && rest) { e.preventDefault(); setV(`${sugg} `) }
    else if (e.key === 'Tab') e.preventDefault()
    else if (e.ctrlKey && e.key.toLowerCase() === 'l') { e.preventDefault(); setEntries([]) }
  }
  return (
    <StaticWindow title="damian — zsh" className="w-full">
      <div ref={wrap}>
        <div className="flex flex-wrap items-center gap-2 px-4 pb-3 text-[length:calc(13px*var(--fs,1))]" role="group" aria-label={t('term_try')}>
          <span className="text-muted">{t('term_try')}</span>
          {TRY.map((c) => (
            <button key={c} type="button" onClick={() => { submit(c); inp.current?.focus({ preventScroll: true }) }} className="obtn splash cursor-pointer rounded-full px-2.5 py-0.5 font-mono">{c}</button>
          ))}
        </div>
        <div className="focusbar">
          <div data-lenis-prevent ref={log} role="log" aria-live="polite" onClick={() => inp.current?.focus({ preventScroll: true })}
            className="h-[360px] cursor-text overflow-auto overscroll-contain px-4 pb-4 font-mono text-[length:calc(13px*var(--fs,1))] leading-6">
            {entries.map((e) => e.kind === 'cmd' ? (
              <div key={e.id} className="flex gap-2 text-ink"><span className={e.ok ? 'text-emerald-400' : 'text-red-400'} aria-hidden="true">❯</span><span className="whitespace-pre-wrap break-all">{e.text}</span></div>
            ) : e.kind === 'fetch' ? <Fetch key={e.id} rows={e.rows} /> : <Out key={e.id} lines={e.lines} />)}
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[length:calc(12px*var(--fs,1))]" aria-hidden="true">
              <span className="rounded-full bg-ink px-2.5 py-0.5 font-semibold text-bg">guest@portfolio</span>
              <span className="rounded-full border border-line px-2.5 py-0.5 text-ink">~/portfolio</span>
              <span className="text-emerald-400">main ●</span>
            </div>
            <label className="tfocus flex items-start gap-2 text-ink">
              <span className={ok ? 'text-emerald-400' : 'text-red-400'} aria-hidden="true">❯</span>
              <span className="relative min-w-0 flex-1 whitespace-pre-wrap break-all">
                <span className={hc}>{head}</span><span>{tail}</span><span className="text-muted/50">{rest}</span><i className="tcursor" aria-hidden="true" />
                <input ref={inp} value={v} readOnly={busy} onChange={(e) => setV(e.target.value)} onKeyDown={onKey} aria-label="Terminal input"
                  autoComplete="off" autoCapitalize="off" spellCheck={false} className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent outline-none" />
              </span>
            </label>
          </div>
        </div>
      </div>
    </StaticWindow>
  )
}
