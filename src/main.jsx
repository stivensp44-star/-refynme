import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, createRoutesFromElements, RouterProvider } from 'react-router-dom'
import './index.css'
import i18n from './i18n/config.js'
import { appRoutes } from './App.jsx'

/* Data router (2026-10-16, owner-approved conversion from the declarative
   <BrowserRouter>): required for the Link viewTransition prop to work —
   React Router only orchestrates document.startViewTransition in
   framework/data modes. Routes are the same <Route> JSX, unchanged, now
   fed through createRoutesFromElements. i18n config still imports before
   the routes, same as before. */
const router = createBrowserRouter(createRoutesFromElements(appRoutes))

const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)

/* GEO fix (2026-12-16): pages are prerendered in English at build time
   (scripts/prerender.mjs). English visitors hydrate that markup; anyone
   else gets a fresh render in their language, exactly as before. The
   inline script after #root in index.html already cleared the English
   markup for them before first paint, so no English flashes. */
window.__rmGuard?.() // belt and braces: the guard is always off before React renders
const root = document.getElementById('root')
if (root.hasChildNodes() && i18n.resolvedLanguage === 'en') {
  hydrateRoot(root, app)
} else {
  root.textContent = ''
  // React renders each page's <title> itself (Nav / Article); drop the built one
  // so FR/ES visitors don't end up with two. /book renders no page: keep it there.
  if (!/^\/book\/?$/.test(location.pathname)) document.head.querySelector('title')?.remove()
  createRoot(root).render(app)
}
