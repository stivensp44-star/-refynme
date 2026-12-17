/* Build-time prerender (GEO fix 2026-12-16).
   Runs after `vite build` (client) and `vite build --ssr` (server entry).
   For every public route it renders the English page into the built
   index.html template so crawlers get the full text without JavaScript:
     /                 -> dist/index.html
     /<route>          -> dist/_p/<route>.html   (served by public/.htaccess)
   It also writes dist/404.html (the plain app shell, served with status
   404 by public/.htaccess) and dist/sitemap.xml.
   Fails the build loudly if any page renders empty. */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const SITE = 'https://refynme.com'

const { render, blogArticles, HOME_FAQ, PAGE_TITLES } = await import(pathToFileURL(join(ROOT, 'dist-ssr', 'entry-server.js')).href)

// Per-page meta description: 150 characters or fewer, unique, statewide
// (Absolute Rule 8 — no street address or town in meta).
const PAGES = [
  { path: '/', description: 'Medical weight loss, Botox and fillers, hormone and vitamin therapy, and DOT exams with a board-certified Nurse Practitioner in Massachusetts.' },
  { path: '/about', description: 'Meet Mydwine Pierre Louis, NP, a board-certified Nurse Practitioner with twenty years in healthcare. Evidence first, education always.' },
  { path: '/services', description: 'Medical weight loss, Botox and dermal fillers, hormone and IV vitamin therapy, and DOT medical exams by a board-certified Nurse Practitioner.' },
  { path: '/weight-loss', description: 'Medically supervised weight loss with GLP-1 injections, oral medications and dietary guidance, led by a board-certified Nurse Practitioner.' },
  { path: '/aesthetics', description: 'Botox, Dysport and lip filler administered by a board-certified Nurse Practitioner in Massachusetts, customized to your anatomy and goals.' },
  { path: '/contact', description: 'Contact RefynMe Medical and Wellness: call 774-312-9806 or send a message. Open Monday to Friday, 9am to 6pm. Visits by appointment only.' },
  { path: '/services/dot-exams', description: 'DOT physical exams for commercial drivers, performed to FMCSA standards by a board-certified Nurse Practitioner in Massachusetts.' },
  { path: '/services/hormone-vitamin-therapy', description: 'Customized IV vitamin therapy and hormone support from a board-certified Nurse Practitioner, shaped around your labs, symptoms and goals.' },
  { path: '/privacy-policy', description: 'How the RefynMe Medical and Wellness website collects, uses and protects the information you share through the contact form.' },
  { path: '/terms', description: 'The terms for using the RefynMe Medical and Wellness website, including consultations, pricing and the limits of online medical information.' },
  { path: '/blog', description: 'Real conversations about weight, wellness and feeling like yourself again, from the RefynMe Medical and Wellness practice in Massachusetts.' },
  ...blogArticles.map((a) => ({ path: `/blog/${a.slug}`, title: a.title, description: a.description, article: true })),
  // /book only redirects to the Zanda booking page in the browser: keep it out of search.
  { path: '/book', noindex: true },
]

const template = readFileSync(join(DIST, 'index.html'), 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Replace exactly one tag in the template; throw if the template changed shape.
function swap(html, re, replacement, label) {
  const hits = html.match(new RegExp(re.source, 'g')) || []
  if (hits.length !== 1) throw new Error(`prerender: expected 1 ${label} in template, found ${hits.length}`)
  return html.replace(re, () => replacement) // function form: a '$' in page text is never read as a replace pattern
}

const visibleText = (html) => html.replace(/<(script|style|title)[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

for (const page of PAGES) {
  let body = await render(page.path)
  const url = page.path === '/' ? `${SITE}/` : `${SITE}${page.path}`
  let html = template

  // React 19 emits hoisted <link>/<meta>/<title> tags at the start of the
  // markup; they belong in <head>.
  const lead = body.match(/^(?:<(?:link|meta)\b[^>]*\/?>|<title>[^<]*<\/title>)+/)
  let hoisted = lead ? lead[0] : ''
  body = body.slice(hoisted.length)

  // Every page renders its own <title> (Nav.jsx / Article.jsx): drop the template's.
  // (/book renders no page of its own: it keeps the template title.)
  const titles = hoisted.match(/<title>[^<]*<\/title>/g) || []
  if (!page.noindex) {
    html = swap(html, /<title>[^<]*<\/title>/, '', 'title')
    if (titles.length !== 1) throw new Error(`prerender: ${page.path} has ${titles.length} <title> tags`)
    const plain = titles[0].slice(7, -8).replace(/&amp;/g, '&')
    if (plain.length > 60) throw new Error(`prerender: ${page.path} title is ${plain.length} chars`)
  }

  if (page.article) {
    // Article.jsx already renders its own description/canonical/og tags:
    // drop the site-wide ones so each appears once.
    for (const [re, label] of [
      [/<meta\s+name="description"[^>]*>/, 'description'],
      [/<link rel="canonical"[^>]*>/, 'canonical'],
      [/<meta property="og:type"[^>]*>/, 'og:type'],
      [/<meta property="og:title"[^>]*>/, 'og:title'],
      [/<meta\s+property="og:description"[^>]*>/, 'og:description'],
      [/<meta property="og:url"[^>]*>/, 'og:url'],
    ]) html = swap(html, re, '', label)
    html = swap(html, /<meta\s+name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${esc(page.description)}" />`, 'twitter:description')
    html = swap(html, /<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(page.title)}" />`, 'twitter:title')
  } else {
    html = swap(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`, 'canonical')
    html = swap(html, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}" />`, 'og:url')
    if (!page.noindex) {
      const t = esc(PAGE_TITLES[page.path])
      html = swap(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${t}" />`, 'og:title')
      html = swap(html, /<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${t}" />`, 'twitter:title')
    }
    if (page.description) {
      if (page.description.length > 150) throw new Error(`prerender: ${page.path} description is ${page.description.length} chars`)
      const d = esc(page.description)
      html = swap(html, /<meta\s+name="description"[^>]*>/, `<meta name="description" content="${d}" />`, 'description')
      html = swap(html, /<meta\s+property="og:description"[^>]*>/, `<meta property="og:description" content="${d}" />`, 'og:description')
      html = swap(html, /<meta\s+name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${d}" />`, 'twitter:description')
    }
  }
  if (page.noindex) hoisted += '<meta name="robots" content="noindex" />'
  if (page.path === '/') {
    // FAQPage JSON-LD from the same strings the homepage FAQ renders.
    const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: HOME_FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    hoisted += `<script type="application/ld+json">${JSON.stringify(faq).replace(/</g, '\\u003c')}</script>`
  }
  if (page.noindex) html = swap(html, /<meta name="robots"[^>]*>/, '', 'robots')

  html = swap(html, /<\/head>/, `${hoisted}</head>`, '</head>')
  html = swap(html, /<div id="root"><\/div>/, `<div id="root">${body}</div>`, 'root')

  if (!page.noindex && visibleText(body).length < 500) throw new Error(`prerender: ${page.path} rendered almost no text`)

  const file = page.path === '/' ? join(DIST, 'index.html') : join(DIST, '_p', `${page.path.slice(1)}.html`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
  console.log(`prerender: ${page.path} -> ${file.slice(DIST.length + 1)} (${visibleText(body).length} chars of text)`)
}


// 404.html: the plain app shell (the app's catch-all sends visitors home).
writeFileSync(join(DIST, '404.html'), swap(swap(template, /<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex" />', 'robots'), /<link rel="canonical"[^>]*>/, '', 'canonical'))

// sitemap.xml: every indexable page, https, one host (refynme.com).
const urls = PAGES.filter((p) => !p.noindex).map((p) => `  <url><loc>${p.path === '/' ? `${SITE}/` : SITE + p.path}</loc></url>`)
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`)

rmSync(join(ROOT, 'dist-ssr'), { recursive: true, force: true })
console.log(`prerender: ${PAGES.length} pages, 404.html, sitemap.xml (${urls.length} urls)`)
