// Content for the static project pages (one per project). Add a project here and it gets its own URL, sitemap entry and structured data.
export const SITE = 'https://damianiglesias.github.io'

export const projects = [
  {
    slug: 'amnesiaos', name: 'AmnesiaOS', repo: 'https://github.com/damianiglesias/amnesiaOS',
    title: 'AmnesiaOS — a Linux From Scratch system that boots entirely into RAM',
    desc: 'AmnesiaOS is a minimal Linux built from scratch (Linux From Scratch) that boots entirely into RAM as an initramfs, so nothing remains on disk after shutdown.',
    kind: { en: 'Operating system', es: 'Sistema operativo' },
    lead: {
      en: 'A minimal Linux built from scratch that boots entirely into RAM. Shut it down and nothing remains on disk.',
      es: 'Un Linux mínimo construido desde cero que arranca por completo en la RAM. Al apagarlo, no queda nada en el disco.',
    },
    points: {
      en: ['Boots entirely into RAM as an initramfs: nothing persists on disk after shutdown.', 'Built from scratch following Linux From Scratch, on Linux kernel 6.16.1 with a BusyBox userland.', 'DHCP networking with udhcpc.', 'Spanish keyboard layout support through loadkeys.', 'A quiet, silenced boot sequence.', 'Distributed as an ISO in the GitHub releases.'],
      es: ['Arranca por completo en la RAM como initramfs: no persiste nada en disco al apagar.', 'Construido desde cero siguiendo Linux From Scratch, con el kernel Linux 6.16.1 y un userland BusyBox.', 'Red por DHCP con udhcpc.', 'Soporte del teclado en español mediante loadkeys.', 'Un arranque silencioso, sin ruido en pantalla.', 'Se distribuye como ISO en las releases de GitHub.'],
    },
    tags: ['Linux From Scratch', 'Kernel 6.16.1', 'initramfs', 'BusyBox'],
    links: [['Download ISO', 'https://github.com/damianiglesias/amnesiaOS/releases'], ['GitHub', 'https://github.com/damianiglesias/amnesiaOS'], ['Docs', 'https://mintlify.wiki/damianiglesias/amnesiaOS']],
  },
  {
    slug: 'omniform', name: 'Omniform', repo: 'https://github.com/damianiglesias/omniform', lang: 'Rust, TypeScript',
    title: 'Omniform — open source desktop app to download video and audio (Tauri, React, Rust)',
    desc: 'Omniform is an open source desktop app built with Tauri, React and Rust: paste a link, pick a format and download video or audio with a queue and live progress.',
    kind: { en: 'Desktop app', es: 'Aplicación de escritorio' },
    lead: {
      en: 'Paste a link, pick a format, get the file. Video and audio downloads with a queue and live progress.',
      es: 'Pega un enlace, elige un formato y obtén el archivo. Descargas de vídeo y audio con cola y progreso en directo.',
    },
    points: {
      en: ['Downloads video or audio from a link, powered by yt-dlp and ffmpeg.', 'A queue with live progress for every download.', 'Metadata is fetched before downloading, with audio quality selection.', 'Batch input (several links at once) and clipboard auto-paste when the window gains focus.', 'Persistent download history with an "Open folder" button on finished items.', 'Checks for yt-dlp updates on startup.', 'Friendly error messages and no stray console window on Windows.'],
      es: ['Descarga vídeo o audio desde un enlace, con yt-dlp y ffmpeg por debajo.', 'Una cola con progreso en directo de cada descarga.', 'Los metadatos se obtienen antes de descargar, con selección de calidad de audio.', 'Entrada por lotes (varios enlaces a la vez) y pegado automático del portapapeles al enfocar la ventana.', 'Historial de descargas persistente con un botón "Abrir carpeta" en las terminadas.', 'Comprueba actualizaciones de yt-dlp al arrancar.', 'Mensajes de error claros y sin ventana de consola suelta en Windows.'],
    },
    tags: ['Tauri', 'React', 'Rust'],
    links: [['Download', 'https://github.com/damianiglesias/omniform/releases'], ['GitHub', 'https://github.com/damianiglesias/omniform'], ['Docs', 'https://mintlify.wiki/damianiglesias/omniform']],
  },
  {
    slug: 'file-studio', name: 'File Studio', repo: 'https://github.com/damianiglesias/file-studio', lang: 'Rust, TypeScript',
    title: 'File Studio — local desktop app for PDF, image, Office, audio and video tools',
    desc: 'File Studio is an open source desktop app built with Tauri, React and Rust to work with PDFs, images, Office documents, audio and video. Everything runs locally.',
    kind: { en: 'Desktop app', es: 'Aplicación de escritorio' },
    lead: {
      en: 'Desktop app for PDFs, images, Office documents, audio and video. Everything is processed on your computer: nothing is uploaded.',
      es: 'App de escritorio para PDF, imágenes, documentos de Office, audio y vídeo. Todo se procesa en tu ordenador: no se sube nada.',
    },
    points: {
      en: ['PDF tools: merge, split, reorder, rotate, watermark, compress, repair and password-protect (AES-256), among others.', 'Images: convert, compress, resize, rotate and turn them into a PDF.', 'Office documents to PDF, audio and video conversion, and GIF to or from video.', 'Drop a file and only the tools that work with its format are shown.', 'Several files at once come back as a ZIP, and results can be chained into another tool.', 'Built-in Rust engine; LibreOffice, FFmpeg, Poppler or Ghostscript are only needed for some tools.', 'AppImage for Linux and a portable build for Windows (not yet tested on a real Windows machine).'],
      es: ['Herramientas PDF: unir, dividir, reordenar, girar, marca de agua, comprimir, reparar y proteger con contraseña (AES-256), entre otras.', 'Imágenes: convertir, comprimir, redimensionar, girar y pasarlas a PDF.', 'Documentos de Office a PDF, conversión de audio y vídeo, y de GIF a vídeo o al revés.', 'Al soltar un archivo solo se muestran las herramientas compatibles con su formato.', 'Con varios archivos a la vez obtienes un ZIP, y puedes encadenar una herramienta tras otra.', 'Motor propio en Rust; LibreOffice, FFmpeg, Poppler o Ghostscript solo hacen falta para algunas herramientas.', 'AppImage para Linux y versión portable para Windows (aún sin probar en un Windows real).'],
    },
    tags: ['Tauri', 'React', 'Rust'],
    links: [['Download', 'https://github.com/damianiglesias/file-studio/releases'], ['GitHub', 'https://github.com/damianiglesias/file-studio']],
  },
  {
    slug: 'pihole', name: 'Pi-hole & Unbound deploy', repo: 'https://github.com/damianiglesias/pihole-ubuntu-deploy', lang: 'Shell',
    title: 'Pi-hole & Unbound deploy — a private recursive DNS server on Ubuntu Server',
    desc: 'A script that sets up a private, recursive DNS server with Pi-hole and Unbound on Ubuntu Server, including a static IP and security hardening. Bash, Ansible and Docker.',
    kind: { en: 'Automation', es: 'Automatización' },
    lead: {
      en: 'One script sets up a private, recursive DNS server on Ubuntu Server, with a static IP and hardening included.',
      es: 'Un solo script configura un servidor DNS recursivo y privado en Ubuntu Server, con IP estática y hardening incluidos.',
    },
    points: {
      en: ['Sets up Pi-hole with Unbound as a private, recursive DNS resolver.', 'Configures a static IP on the server.', 'Applies security hardening as part of the same run.', 'Automation with Bash and Ansible, with Docker in the toolbox.', 'Documentation of each component in the docs.'],
      es: ['Configura Pi-hole con Unbound como resolvedor DNS recursivo y privado.', 'Configura una IP estática en el servidor.', 'Aplica hardening de seguridad en la misma ejecución.', 'Automatización con Bash y Ansible, con Docker en la caja de herramientas.', 'Documentación de cada componente en la documentación.'],
    },
    tags: ['Bash', 'Ansible', 'Docker'],
    links: [['GitHub', 'https://github.com/damianiglesias/pihole-ubuntu-deploy'], ['Docs', 'https://mintlify.wiki/damianiglesias/pihole-ubuntu-deploy/components/log2ram']],
  },
  {
    slug: 'mchose', name: 'MCHOSE Linux Hub', repo: 'https://github.com/damianiglesias/mchose-hub-linux', lang: 'Python',
    title: 'MCHOSE Linux Hub — GTK4 app to configure MCHOSE gaming mice on Linux',
    desc: 'GTK4/libadwaita app to configure MCHOSE gaming mice on Linux: DPI, polling rate, LOD, debounce, sleep and battery. Built on top of alexfrih/mchose-linux.',
    kind: { en: 'Desktop app', es: 'Aplicación de escritorio' },
    lead: {
      en: 'Configure MCHOSE gaming mice on Linux with a native GTK4 app: DPI, polling rate, lift-off distance, debounce, sleep and battery.',
      es: 'Configura ratones gaming MCHOSE en Linux con una app GTK4 nativa: DPI, frecuencia de sondeo, distancia de despegue, debounce, suspensión y batería.',
    },
    points: {
      en: ['GTK4/libadwaita GUI — no Windows driver, no browser needed.', '6 DPI profiles from 100 to 26 000 DPI, with active profile selector.', 'Polling rate up to 8000 Hz (wireless and wired independently).', 'Sensor settings: LOD (1/2 mm), ripple control, angle snap, motion sync.', 'Debounce 0–20 ms, configurable sleep timeout.', 'Live battery percentage.', 'Hot-plug: automatic detection on connect/disconnect.', 'Supports L7, M7, A7, K7 Ultra, AX5, A5 and related models. Developed on an A7 V2 Pro.'],
      es: ['GUI con GTK4/libadwaita: sin driver de Windows, sin navegador.', '6 perfiles de DPI de 100 a 26 000 DPI con selector de perfil activo.', 'Frecuencia de sondeo hasta 8000 Hz (inalámbrico y por cable por separado).', 'Ajustes del sensor: LOD (1/2 mm), ripple control, angle snap, motion sync.', 'Debounce de 0 a 20 ms y tiempo de suspensión configurable.', 'Porcentaje de batería en tiempo real.', 'Hot-plug: detección automática al conectar/desconectar.', 'Compatible con L7, M7, A7, K7 Ultra, AX5, A5 y modelos relacionados. Desarrollado en un A7 V2 Pro.'],
    },
    tags: ['Python', 'GTK4', 'libadwaita'],
    links: [['GitHub', 'https://github.com/damianiglesias/mchose-hub-linux']],
  },
]