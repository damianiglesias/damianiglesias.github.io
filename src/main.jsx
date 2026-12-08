import '@fontsource-variable/inter/opsz.css'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

const root = document.getElementById('root')
createRoot(root).render(<App />)
// Keep the crawlable fallback from flashing for a frame before React replaces it.
root.classList.add('hydrated')
