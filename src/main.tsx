import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
// Fonts are served from this site rather than Google Fonts, so a visit
// doesn't send the visitor's IP address to Google (and the page loads faster).
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-400-italic.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/cormorant-garamond/latin-600-italic.css'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import './index.css'
import App from './App.tsx'
import { AppErrorBoundary } from './components/AppErrorBoundary'
import { startCloud } from './lib/cloud'
import { initAnalytics } from './lib/analytics'

// Installable app: the service worker keeps opened passports readable offline.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => undefined) })
}

// Product analytics (PostHog), loaded after the page so it never slows the first paint.
if (document.readyState === 'complete') initAnalytics()
else window.addEventListener('load', () => initAnalytics(), { once: true })

// Optional accounts: resumes wardrobe sync for someone signed in.
startCloud()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
    <Analytics />
  </StrictMode>,
)
