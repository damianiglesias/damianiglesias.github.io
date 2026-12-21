import { createContext, useContext, useEffect, useState } from 'react'

export const LINKEDIN = 'https://www.linkedin.com/in/dami%C3%A1n-iglesias-804973407'

const dict = {
  en: {
    nav_work: 'Work', nav_stack: 'Stack', nav_contact: 'Contact', lang: 'Language', theme: 'Toggle theme',
    status: 'Open to opportunities in Valladolid, Spain',
    lead: 'Systems administration and networking student. I automate infrastructure and build Linux systems from scratch.',
    see: 'See my work',
    work_h: 'Selected work', work_p: 'Four open source projects, from automation to the desktop.', search_projects: 'Search projects', project_filters: 'Filter projects', filter_all: 'All', stat_projects: 'open source projects', stat_domains: 'technical areas', stat_open: 'open and documented',
    k_os: 'Operating system', k_app: 'Desktop app', k_auto: 'Automation',
    p_omni: 'Paste a link, pick a format, get the file. Video and audio downloads with a queue and live progress.',
    p_fstudio: 'Desktop app for PDFs, images, Office documents, audio and video. Everything is processed on your computer: nothing is uploaded.', p_pihole: 'One script sets up a private, recursive DNS server on Ubuntu Server, with a static IP and hardening included.',
    l_iso: 'Download ISO', l_dl: 'Download', l_gh: 'GitHub', l_docs: 'Docs',
    stack_h: 'What I work with', stack_p: 'The tools I use day to day.',
    s_prog: 'Programming', s_prog_d: 'Rust, Java, Python, JavaScript, Bash',
    s_linux: 'Linux administration', s_linux_d: 'Ubuntu, Debian, Netplan',
    s_auto: 'Automation', s_auto_d: 'Ansible, Docker, infrastructure as code',
    s_net: 'Networking and DNS', s_net_d: 'Pi-hole, Unbound, BIND',
    s_virt: 'Virtualization and self-hosting', s_virt_d: 'Proxmox, KVM, LXC, Jellyfin',
    s_sec: 'Security', s_sec_d: 'Firewalls, SSH hardening, encrypted DNS',
    contact_h: "Let's work together", contact_p: 'Have a project, question or idea? Send me a message and I will get back to you.', contact_hint: 'Send a message or copy the address to contact me directly.', send: 'Send email', copy: 'Copy email', copied: 'Copied', more: 'More options',
    gmail: 'Write in Gmail', outlook: 'Write in Outlook', save: 'Save contact',
    reveal: 'Interfaces that feel alive: they react, they move and they answer back.',
    home: 'Home', search: 'Search', ph: 'Search sections, projects, tools…', nores: 'No results', c_go: 'Go to',
    c_theme: 'Toggle light / dark theme', c_lang: 'Switch language', c_copy: 'Copy email address', c_send: 'Send an email', c_vcard: 'Save contact card', c_gh: 'Open GitHub', c_li: 'Open LinkedIn', copied_toast: 'Email copied to clipboard',
    skip: 'Skip to content', close: 'Close', l_page: 'Details', p_mchose: 'GTK4/libadwaita app to configure MCHOSE gaming mice on Linux: DPI, polling rate, LOD, debounce, sleep and battery.', w_all: 'See all', sc_p: 'The whole site can be used from the keyboard.', k_launchpad: 'Open Launchpad', k_widgets: 'Open widgets', k_about: 'About this site', k_term: 'Jump to the terminal', k_theme: 'Toggle light / dark theme', k_copy: 'Copy email address', k_off: 'Single-key shortcuts can be turned off in Settings (the gear in the top bar).', cc_keys: 'Single-key shortcuts', kind_section: 'Section', kind_project: 'Project', kind_tool: 'Tool', kind_action: 'Action', sg_recent: 'Recent', sg_suggested: 'Suggestions', sg_hint: '↑↓ navigate · ↵ open · esc close', sg_try: 'Try “work”, “ansible” or “theme”',
    cc_text: 'Text size', cc_contrast: 'High contrast', cc_transp: 'Reduce transparency', term_h: 'Terminal', term_p: 'Poke around: type help or tap a command.', term_try: 'Try:', ql_hint: 'Space: Quick Look', fan: 'Projects',
    c_keys: 'Keyboard shortcuts', k_search: 'Open search', k_help: 'Show this window', k_close: 'Close any window', k_dock: 'Move through the dock', k_ql: 'Quick Look in the Finder', k_hist: 'Terminal history', k_tab: 'Complete a command', k_clear: 'Clear the terminal',
    about_t: 'About this site', about_sub: 'A portfolio built to experiment with the web.', ab_framework: 'Framework', ab_styles: 'Styling', ab_anim: 'Animation', ab_scroll: 'Smooth scroll', ab_font: 'Typeface', ab_host: 'Hosting', ab_weight: 'Page weight', ab_load: 'Load time', ab_lang: 'Language', ab_theme: 'Theme',
    widgets: 'Widgets', w_clock: 'Clock', w_status: 'System status', w_here: 'Valladolid', w_you: 'Your time', w_fcp: 'First paint', w_lcp: 'Main content', w_cls: 'Layout shift', w_net: 'Connection',
    mc_spaces: 'Sections', mc_windows: 'Windows', mc_open: 'Open', mc_min: 'Minimized', mc_closed: 'Closed', k_mc: 'Mission Control', konami: 'Konami code unlocked', cc_sound: 'Sounds',
    mail_title: 'New Message', mail_to: 'To', mail_subject: 'Subject', mail_ph: 'Write your message…', mail_send: 'Send', mail_opening: 'Opening…', mail_copy: 'Copy message', mail_hint: 'Opens your email app with the message ready.', mail_copied: 'Message copied',
    w_projects: 'Projects', w_links: 'Links', w_tip: 'Tip', w_next: 'Another tip',
    tip1: 'Press Ctrl+Space to search sections, projects and tools.', tip2: 'Select a tool in the Finder and press Space for Quick Look.', tip3: 'Drag the project windows by their title bar, or minimize them to the dock.',
    tip4: 'Right-click anywhere for quick actions.', tip5: 'Ctrl+↑ opens Mission Control with every window.', tip6: 'Type help in the terminal to see what it can do.', items: 'items', c_term: 'Open Terminal', view_icons: 'Icon view', view_list: 'List view',
    meta_title: 'Damian Iglesias — Systems Administration & Networking',
    meta_desc: 'Damian Iglesias, systems administration and networking student in Valladolid. Linux, automation with Ansible and Docker, DNS and open source projects like Omniform.',
    w_close: 'Close', w_min: 'Minimize', w_zoom: 'Zoom', empty: 'All windows are closed or minimized.', restore_all: 'Restore windows',
    cc: 'Control center', cc_appearance: 'Appearance', cc_light: 'Light', cc_dark: 'Dark', cc_anim: 'Animations', c_lp: 'Open Launchpad',
  },
  es: {
    nav_work: 'Proyectos', nav_stack: 'Tecnologías', nav_contact: 'Contacto', lang: 'Idioma', theme: 'Cambiar tema',
    status: 'Abierto a oportunidades en Valladolid, España',
    lead: 'Estudiante de sistemas y redes. Automatizo infraestructura y construyo sistemas Linux desde cero.',
    see: 'Ver proyectos',
    work_h: 'Proyectos destacados', work_p: 'Cuatro proyectos open source, de la automatización al escritorio.', search_projects: 'Buscar proyectos', project_filters: 'Filtrar proyectos', filter_all: 'Todos', stat_projects: 'proyectos open source', stat_domains: 'áreas técnicas', stat_open: 'abierto y documentado',
    k_os: 'Sistema operativo', k_app: 'Aplicación de escritorio', k_auto: 'Automatización',
    p_omni: 'Pega un enlace, elige un formato y obtén el archivo. Descargas de vídeo y audio con cola y progreso en directo.',
    p_fstudio: 'App de escritorio para PDF, imágenes, documentos de Office, audio y vídeo. Todo se procesa en tu ordenador: no se sube nada.', p_pihole: 'Un solo script configura un servidor DNS recursivo y privado en Ubuntu Server, con IP estática y hardening incluidos.',
    l_iso: 'Descargar ISO', l_dl: 'Descargar', l_gh: 'GitHub', l_docs: 'Docs',
    stack_h: 'Con qué trabajo', stack_p: 'Las herramientas que uso a diario.',
    s_prog: 'Programación', s_prog_d: 'Rust, Java, Python, JavaScript, Bash',
    s_linux: 'Administración Linux', s_linux_d: 'Ubuntu, Debian, Netplan',
    s_auto: 'Automatización', s_auto_d: 'Ansible, Docker, infraestructura como código',
    s_net: 'Redes y DNS', s_net_d: 'Pi-hole, Unbound, BIND',
    s_virt: 'Virtualización y self-hosting', s_virt_d: 'Proxmox, KVM, LXC, Jellyfin',
    s_sec: 'Seguridad', s_sec_d: 'Firewalls, hardening de SSH, DNS cifrado',
    contact_h: 'Trabajemos juntos', contact_p: '¿Tienes un proyecto, una pregunta o una idea? Escríbeme y te responderé.', contact_hint: 'Envíame un mensaje o copia la dirección para contactar conmigo directamente.', send: 'Enviar correo', copy: 'Copiar correo', copied: 'Copiado', more: 'Más opciones',
    gmail: 'Escribir en Gmail', outlook: 'Escribir en Outlook', save: 'Guardar contacto',
    reveal: 'Interfaces que se sienten vivas: reaccionan, se mueven y responden.',
    home: 'Inicio', search: 'Buscar', ph: 'Busca secciones, proyectos, herramientas…', nores: 'Sin resultados', c_go: 'Ir a',
    c_theme: 'Cambiar tema claro / oscuro', c_lang: 'Cambiar idioma', c_copy: 'Copiar dirección de correo', c_send: 'Enviar un correo', c_vcard: 'Guardar tarjeta de contacto', c_gh: 'Abrir GitHub', c_li: 'Abrir LinkedIn', copied_toast: 'Correo copiado al portapapeles',
    skip: 'Saltar al contenido', close: 'Cerrar', l_page: 'Detalles', p_mchose: 'App GTK4/libadwaita para configurar ratones gaming MCHOSE en Linux: DPI, frecuencia de sondeo, LOD, debounce, suspensión y batería.', w_all: 'Ver todos', sc_p: 'Todo el sitio se puede usar con el teclado.', k_launchpad: 'Abrir Launchpad', k_widgets: 'Abrir widgets', k_about: 'Acerca de este sitio', k_term: 'Ir a la terminal', k_theme: 'Cambiar tema claro / oscuro', k_copy: 'Copiar dirección de correo', k_off: 'Los atajos de una sola tecla se pueden desactivar en Ajustes (la rueda de la barra superior).', cc_keys: 'Atajos de una tecla', kind_section: 'Sección', kind_project: 'Proyecto', kind_tool: 'Herramienta', kind_action: 'Acción', sg_recent: 'Recientes', sg_suggested: 'Sugerencias', sg_hint: '↑↓ navegar · ↵ abrir · esc cerrar', sg_try: 'Prueba “proyectos”, “ansible” o “tema”',
    cc_text: 'Tamaño del texto', cc_contrast: 'Alto contraste', cc_transp: 'Reducir transparencias', term_h: 'Terminal', term_p: 'Explora: escribe help o pulsa un comando.', term_try: 'Prueba:', ql_hint: 'Espacio: vista rápida', fan: 'Proyectos',
    c_keys: 'Atajos de teclado', k_search: 'Abrir la búsqueda', k_help: 'Mostrar esta ventana', k_close: 'Cerrar cualquier ventana', k_dock: 'Moverse por el dock', k_ql: 'Vista rápida en el Finder', k_hist: 'Historial del terminal', k_tab: 'Completar un comando', k_clear: 'Limpiar el terminal',
    about_t: 'Acerca de este sitio', about_sub: 'Un portfolio hecho para experimentar con la web.', ab_framework: 'Framework', ab_styles: 'Estilos', ab_anim: 'Animación', ab_scroll: 'Scroll suave', ab_font: 'Tipografía', ab_host: 'Alojamiento', ab_weight: 'Peso de la página', ab_load: 'Tiempo de carga', ab_lang: 'Idioma', ab_theme: 'Tema',
    widgets: 'Widgets', w_clock: 'Reloj', w_status: 'Estado del sistema', w_here: 'Valladolid', w_you: 'Tu hora', w_fcp: 'Primer pintado', w_lcp: 'Contenido principal', w_cls: 'Cambios de diseño', w_net: 'Conexión',
    mc_spaces: 'Secciones', mc_windows: 'Ventanas', mc_open: 'Abierta', mc_min: 'Minimizada', mc_closed: 'Cerrada', k_mc: 'Mission Control', konami: 'Código Konami desbloqueado', cc_sound: 'Sonidos',
    mail_title: 'Mensaje nuevo', mail_to: 'Para', mail_subject: 'Asunto', mail_ph: 'Escribe tu mensaje…', mail_send: 'Enviar', mail_opening: 'Abriendo…', mail_copy: 'Copiar mensaje', mail_hint: 'Abre tu aplicación de correo con el mensaje listo.', mail_copied: 'Mensaje copiado',
    w_projects: 'Proyectos', w_links: 'Enlaces', w_tip: 'Consejo', w_next: 'Otro consejo',
    tip1: 'Pulsa Ctrl+Espacio para buscar secciones, proyectos y herramientas.', tip2: 'Selecciona una herramienta en el Finder y pulsa Espacio para la vista rápida.', tip3: 'Arrastra las ventanas de proyectos por su barra de título o minimízalas al dock.',
    tip4: 'Haz clic derecho en cualquier sitio para acciones rápidas.', tip5: 'Ctrl+↑ abre Mission Control con todas las ventanas.', tip6: 'Escribe help en la terminal para ver qué puede hacer.', items: 'elementos', c_term: 'Abrir Terminal', view_icons: 'Vista de iconos', view_list: 'Vista de lista',
    meta_title: 'Damian Iglesias — Administración de sistemas y redes',
    meta_desc: 'Damian Iglesias, estudiante de administración de sistemas y redes en Valladolid. Linux, automatización con Ansible y Docker, DNS y proyectos open source como Omniform.',
    w_close: 'Cerrar', w_min: 'Minimizar', w_zoom: 'Ampliar', empty: 'Todas las ventanas están cerradas o minimizadas.', restore_all: 'Restaurar ventanas',
    cc: 'Centro de control', cc_appearance: 'Apariencia', cc_light: 'Claro', cc_dark: 'Oscuro', cc_anim: 'Animaciones', c_lp: 'Abrir Launchpad',
  },
}

const Ctx = createContext({ lang: 'en', setLang: () => {}, t: (k) => k })

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { const s = localStorage.getItem('lang'); if (s === 'en' || s === 'es') return s } catch {}
    return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en'
  })
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = dict[lang].meta_title
    document.querySelector('meta[name="description"]')?.setAttribute('content', dict[lang].meta_desc)
    try { localStorage.setItem('lang', lang) } catch {}
  }, [lang])
  const t = (k) => dict[lang][k] ?? k
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>
}
export const useLang = () => useContext(Ctx)
export const useT = () => useContext(Ctx).t
