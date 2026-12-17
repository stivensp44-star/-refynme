/* eslint-disable react-refresh/only-export-components --
   build-time server entry, never loaded by the dev server (no Fast Refresh). */
/* Build-time prerender entry (GEO fix 2026-12-16). Used only by
   scripts/prerender.mjs at build time — never shipped to the browser.
   Renders each route in English so crawlers get the full text; the
   browser then hydrates the same markup (see src/main.jsx). */
import { renderToString } from 'react-dom/server'
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
  createRoutesFromElements,
} from 'react-router-dom'
import i18n from './i18n/config.js'
import { appRoutes, HOME_FAQ } from './App.jsx'
import articles from './blog/articles'

const handler = createStaticHandler(createRoutesFromElements(appRoutes))

export { HOME_FAQ }
export { PAGE_TITLES } from './pageTitles.js'

export const blogArticles = articles.map(({ slug, title, description, date }) => ({ slug, title, description, date }))

export async function render(url) {
  await i18n.changeLanguage('en')
  const context = await handler.query(new Request(`https://refynme.com${url}`))
  if (context instanceof Response) throw new Error(`prerender: ${url} redirected (${context.status})`)
  const router = createStaticRouter(handler.dataRoutes, context)
  return renderToString(<StaticRouterProvider router={router} context={context} hydrate={false} />)
}
