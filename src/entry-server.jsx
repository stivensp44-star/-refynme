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
import { appRoutes } from './App.jsx'
import articles from './blog/articles'

const handler = createStaticHandler(createRoutesFromElements(appRoutes))

export const blogArticles = articles.map(({ slug, title, description, date }) => ({ slug, title, description, date }))

export async function render(url) {
  await i18n.changeLanguage('en')
  const context = await handler.query(new Request(`https://refynme.com${url}`))
  if (context instanceof Response) throw new Error(`prerender: ${url} redirected (${context.status})`)
  const router = createStaticRouter(handler.dataRoutes, context)
  return renderToString(<StaticRouterProvider router={router} context={context} hydrate={false} />)
}
