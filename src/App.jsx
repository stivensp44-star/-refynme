/* eslint-disable react-refresh/only-export-components --
   appRoutes (a Route-element export, not a component) must live beside the
   page components per the approved 2026-10-16 router-conversion scope; the
   rule only guards dev-time Fast Refresh granularity, not production. */
import { useState, useEffect, useRef, Fragment } from 'react'
import { Route, Link, Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import './App.css'
import Nav from './components/Nav'
import About from './pages/About'
import Services from './pages/Services'
import WeightLoss from './pages/WeightLoss'
import Aesthetics from './pages/Aesthetics'
import Contact from './pages/Contact'
import DotExams from './pages/DotExams'
import HormoneVitaminTherapy from './pages/HormoneVitaminTherapy'
import PrivacyPolicy from './pages/PrivacyPolicy'
import TermsAndConditions from './pages/TermsAndConditions'
import BlogIndex from './pages/BlogIndex'
import Article from './pages/Article'
import { ZANDA_BOOKING_URL } from './bookingUrl'
import LiquidRings from './components/LiquidRings'
import HeroFalls from './components/HeroFalls'

/* ── useInView hook ─────────────────────────────────────── */
function useInView(threshold = 0.15) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])

  return [ref, inView]
}

/* ── ANNOUNCEMENT BANNER ────────────────────────────────── */
function Banner() {
  const { t } = useTranslation()
  return (
    <div className="banner">
      <span className="banner__text">{t('home.banner.text')}</span>
    </div>
  )
}

/* ── NAV — unified shared component (src/components/Nav.jsx).
   Homepage renders <Nav banner /> (below the 40px banner, transparent at
   rest over the hero); all other pages render <Nav /> via PageShell. ── */

/* ── HERO ───────────────────────────────────────────────── */
/* Hero exploded view — shard geometry (deterministic, built once).
   A jittered 4×5 grid over the mark, each cell split into two triangles.
   Every shard carries its own clip polygon + flight path as CSS variables;
   all motion lives in App.css / index.css. */
const HERO_SHARDS = (() => {
  let seed = 7
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const COLS = 4, ROWS = 5
  const pts = []
  for (let y = 0; y <= ROWS; y++) for (let x = 0; x <= COLS; x++) {
    const edgeX = x === 0 || x === COLS, edgeY = y === 0 || y === ROWS
    pts.push([
      (x / COLS) * 100 + (edgeX ? 0 : (rnd() - 0.5) * 14),
      (y / ROWS) * 100 + (edgeY ? 0 : (rnd() - 0.5) * 12),
    ])
  }
  const at = (x, y) => pts[y * (COLS + 1) + x]
  const shards = []
  const add = (tri) => {
    const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3
    const cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3
    // grow each shard 12% about its centre so neighbours overlap (no seams)
    const poly = tri.map(([px, py]) => `${(cx + (px - cx) * 1.12).toFixed(2)}% ${(cy + (py - cy) * 1.12).toFixed(2)}%`).join(',')
    const ang = Math.atan2(cy - 50, cx - 50) + (rnd() - 0.5) * 0.9
    const dist = 70 + rnd() * 130
    shards.push({
      clipPath: `polygon(${poly})`,
      transformOrigin: `${cx.toFixed(1)}% ${cy.toFixed(1)}%`,
      '--dx': `${(Math.cos(ang) * dist).toFixed(0)}px`,
      '--dy': `${(Math.sin(ang) * dist).toFixed(0)}px`,
      '--dz': `${(rnd() * 240 - 40).toFixed(0)}px`,
      '--rx': `${((rnd() - 0.5) * 120).toFixed(0)}deg`,
      '--ry': `${((rnd() - 0.5) * 120).toFixed(0)}deg`,
      '--rz': `${((rnd() - 0.5) * 110).toFixed(0)}deg`,
      animationDelay: `${(0.35 + rnd() * 0.55).toFixed(2)}s`,
    })
  }
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const a = at(x, y), b = at(x + 1, y), c = at(x + 1, y + 1), d = at(x, y + 1)
    if ((x + y) % 2) { add([a, b, c]); add([a, c, d]) } else { add([a, b, d]); add([b, c, d]) }
  }
  return shards
})()

/* ── HERO (2026-12-24, built from the owner's picture) ────────────────
   The waterfall photo fills the whole hero. A dark shade on the left keeps
   the copy readable, mist rises in the bottom-right corner, and the R mark
   with "Board-Certified / Nurse Practitioner" sits on the rock to the right
   of the falls. All placement is plain CSS (end of App.css), so nothing is
   measured or moved after the page paints. */
const dots = (text) => text.replaceAll(' · ', ' • ')

function Hero() {
  const { t } = useTranslation()
  const shatterRef = useRef(null)
  const wrapRef = useRef(null)
  const [heroInView, setHeroInView] = useState(true)

  /* Off screen, the water (WebGL) and the mist stop. */
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const io = new IntersectionObserver(([en]) => setHeroInView(en.isIntersecting), { rootMargin: '120px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  /* The R assembles when it first comes into view, then separates as the
     page scrolls: ONE CSS variable, --ex (0 → 1). Skipped under
     prefers-reduced-motion (the mark simply stays whole). */
  useEffect(() => {
    const el = shatterRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { el.classList.add('is-in'); io.disconnect() }
    }, { threshold: 0.35 })
    io.observe(el)
    const anchor = Math.min(el.getBoundingClientRect().top + window.scrollY, window.innerHeight * 0.3)
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const ex = Math.min(1, Math.max(0, (anchor - el.getBoundingClientRect().top) / 320))
        el.style.setProperty('--ex', ex.toFixed(3))
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [])

  return (
    <div className="hero-wrapper" ref={wrapRef} data-paused={heroInView ? undefined : ''}>
      <div className="hero__photo" aria-hidden="true">
        <HeroFalls paused={!heroInView} />
      </div>
      <div className="hero__shade" aria-hidden="true" />
      <div className="hero__mist" aria-hidden="true"><span /><span /><span /></div>

      <section className="hero">
        <div className="hero__left">
          <p className="hero__location hero__services">
            <span className="hero__location-line" aria-hidden="true" />
            <span>
              {t('home.hero.services').split(' · ').map((item, i, all) => (
                <Fragment key={item}>
                  <span className="hero__services-item">{item}{i < all.length - 1 ? ' •' : ''}</span>{' '}
                </Fragment>
              ))}
            </span>
          </p>
          {/* ONE h1 (owner ruling 2026-12-16): the three lines are block spans;
              the {' '} keeps words apart for crawlers and screen readers. */}
          <h1 className="hero__h1">
            <span className="hero__heading" style={{ animationDelay: '0.1s' }}>
              {t('home.hero.heading1')}
            </span>{' '}
            <span className="hero__heading hero__heading--italic" style={{ animationDelay: '0.25s' }}>
              <em>{t('home.hero.heading2')}</em>
            </span>{' '}
            <span className="hero__heading" style={{ animationDelay: '0.4s' }}>
              {t('home.hero.heading3')}
            </span>
          </h1>

          <div className="hero__sub-wrap" style={{ animationDelay: '0.55s' }}>
            <p className="hero__sub-heading">
              {t('home.hero.subHeading')}
            </p>
            <p className="hero__sub">
              {t('home.hero.sub')}
            </p>
          </div>

          <div className="hero__btns" style={{ animationDelay: '0.7s' }}>
            <a href={ZANDA_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn btn--rose hero__cta">{t('home.hero.ctaPrimary')}</a>
            <Link to="/services" viewTransition className="btn btn--outline-cream hero__cta">{t('home.hero.ctaSecondary')}</Link>
          </div>
          <div className="hero__note" style={{ animationDelay: '0.8s' }}>
            <p className="hero__led">
              {t('home.hero.ledBy')}{' '}
              {/* provider name is never translated (never-extract rule) */}
              <Link to="/about" viewTransition className="hero__led-name">Mydwine Pierre Louis, NP</Link>
            </p>
            <p className="hero__where">{dots(t('home.hero.note'))}</p>
          </div>
        </div>

        <div className="hero__right">
          <div className="hero__seal">
            {/* Exploded view (2026-12-08): the R is clipped copies of one SVG
                that assemble on load and separate on scroll (--ex). */}
            <div className="hero__shatter" ref={shatterRef} aria-hidden="true">
              {HERO_SHARDS.map((sh, i) => (
                <img key={i} src="/images/refynme-r-mark-v2-bright.svg" alt="" className="hero__shard" style={sh} />
              ))}
            </div>
            <p className="hero__cap">
              <span className="hero__cap-title">{t('home.hero.badgeTitle')}</span>{' '}
              <span className="hero__cap-sub">{t('home.hero.badgeSub')}</span>
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ── MISSION STRIP ──────────────────────────────────────── */
function MissionStrip() {
  const { t } = useTranslation()
  const [ref, inView] = useInView()

  return (
    <section className={`mission fade-up${inView ? ' in-view' : ''}`} ref={ref}>
      <div className="mission__circles">
        <div className="mission__circle mission__circle--1" />
        <div className="mission__circle mission__circle--2" />
      </div>
      <LiquidRings />

      <div className="mission__inner">
        {/* Label row */}
        <div className="mission__label-row">
          <span className="mission__line" />
          <span className="mission__label-text">{t('home.mission.label')}</span>
          <span className="mission__line" />
        </div>

        {/* Heading */}
        <h2 className="mission__heading">
          {t('home.mission.heading')}{' '}
          <span className="mission__heading-gold">{t('home.mission.headingGold')}</span>
        </h2>

        {/* Body */}
        <p className="mission__body">
          {t('home.mission.body')}
        </p>

        {/* Stats */}
        <div className="mission__stats">
          <div className="mission__stat">
            <span className="mission__stat-num">100%</span>
            <span className="mission__stat-label">{t('home.mission.stat1Label')}</span>
          </div>
          <div className="mission__divider" />
          <div className="mission__stat">
            <span className="mission__stat-num">NP</span>
            <span className="mission__stat-label">{t('home.mission.stat2Label')}</span>
          </div>
          <div className="mission__divider" />
          <div className="mission__stat">
            <span className="mission__stat-num">MA</span>
            <span className="mission__stat-label">{t('home.mission.stat3Label')}</span>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── TRUST BUILDER ──────────────────────────────────────── */
function Trust() {
  const { t } = useTranslation()
  const [ref, inView] = useInView()

  return (
    <section className={`trust fade-up${inView ? ' in-view' : ''}`} ref={ref}>
      <div className="trust__left">
        <div className="trust__img-wrap">
          {/* Corner brackets — decorative gold corners */}
          <div className="trust__bracket trust__bracket--tl" />
          <div className="trust__bracket trust__bracket--br" />

          {/* Image placeholder with years card fully inside.
              INTERIM stock flat-lay — frame reserved for Mydwine's
              professional photograph (see CLAUDE.md Trust section) */}
          <div className="trust__img-placeholder">
            <picture>
              <source srcSet="/images/provider-panel.webp" type="image/webp" />
              <img
                src="/images/provider-panel.jpg"
                alt="Clinical supplies including a nurse's cap, a stethoscope, and a case of prepared syringes"
                className="trust__img"
                width="1122"
                height="1402"
                loading="lazy"
              />
            </picture>
            <div className="trust__years-card">
              <span className="trust__years-num">20+</span>
              <span className="trust__years-label">{t('home.trust.yearsLabel')}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="trust__right">
        <div className="section-label">
          <span className="section-label__line" />
          <span className="label label--gold">{t('home.trust.label')}</span>
        </div>
        <h2 className="trust__heading">
          {t('home.trust.heading1')}<br />
          {t('home.trust.heading2')} <em className="italic-rose">{t('home.trust.headingEm')}</em>
        </h2>
        <p className="trust__body">
          {t('home.trust.body')}
        </p>
        <ul className="trust__creds">
          {['cred1', 'cred2', 'cred3'].map((credKey) => (
            <li key={credKey} className="trust__cred">
              <span className="trust__diamond">✦</span>
              {t(`home.trust.${credKey}`)}
            </li>
          ))}
        </ul>
        <Link to="/about" viewTransition className="btn btn--rose">{t('home.trust.cta')}</Link>
      </div>
    </section>
  )
}

/* ── SERVICES ───────────────────────────────────────────── */
function ServicesPanels() {
  const { t } = useTranslation()
  const [ref, inView] = useInView()

  return (
    <section className={`services fade-up${inView ? ' in-view' : ''}`} ref={ref}>

      <div className="services__header">
        <div className="services__header-label">
          <span className="services__header-line" />
          <span className="label label--gold">{t('home.services.label')}</span>
          <span className="services__header-line" />
        </div>
        {/* FIX 9 — italic gold 'RefynMe.' */}
        <h2 className="services__heading">
          {t('home.services.heading')} <em className="services__heading-gold">{t('home.services.headingBrand')}</em>
        </h2>
      </div>

      {/* Panel 1 — Weight Loss */}
      <div className="panel panel--dark">
        <div className="panel__content">
          <span className="label label--gold label--sm">{t('home.services.panel1.label')}</span>
          <h3 className="panel__heading">{t('home.services.panel1.heading1')}<br />{t('home.services.panel1.heading2')}</h3>
          {/* FIX 12 */}
          <p className="panel__body">
            {t('home.services.panel1.body')}
          </p>
          <ul className="panel__tags">
            {['tag1', 'tag2', 'tag3', 'tag4'].map(
              (tagKey) => (
                <li key={tagKey} className="panel__tag panel__tag--gold">{t(`home.services.panel1.${tagKey}`)}</li>
              )
            )}
          </ul>
          <Link to="/weight-loss" viewTransition className="btn btn--rose btn--panel">{t('home.services.panel1.cta')}</Link>
        </div>
        <div className="panel__media">
          <div className="panel__photo panel__photo--dark">
            <picture className="panel__photo-pic">
              <source srcSet="/images/weightlost.webp" type="image/webp" />
              <img
                src="/images/weightlost.jpg"
                alt="Illustration of jeans in a larger and smaller size, side by side"
                className="panel__photo-img"
                width="1536"
                height="1024"
                loading="lazy"
              />
            </picture>
          </div>
          <div className="panel__badge panel__badge--dark">{t('home.services.panel1.badge')}</div>
        </div>
      </div>

      {/* Panel 2 — Aesthetics */}
      <div className="panel panel--light panel--reversed">
        <div className="panel__media">
          <div className="panel__photo panel__photo--cream">
            <span className="panel__photo-label">Before / After Photo</span>
          </div>
          <div className="panel__badge panel__badge--white">{t('home.services.panel2.badge')}</div>
        </div>
        <div className="panel__content panel__content--white">
          <span className="label label--rose label--sm">{t('home.services.panel2.label')}</span>
          {/* FIX 13 */}
          <h3 className="panel__heading panel__heading--dark">
            {t('home.services.panel2.heading1')}<br />{t('home.services.panel2.heading2')}
          </h3>
          <p className="panel__body panel__body--dark">
            {t('home.services.panel2.body')}
          </p>
          <ul className="panel__tags">
            {['tag1', 'tag2', 'tag3', 'tag4'].map((tagKey) => (
              <li key={tagKey} className="panel__tag panel__tag--rose">{t(`home.services.panel2.${tagKey}`)}</li>
            ))}
          </ul>
          <Link to="/aesthetics" viewTransition className="btn btn--rose btn--panel">{t('home.services.panel2.cta')}</Link>
        </div>
      </div>
    </section>
  )
}

/* ── BROCKTON SIGNAL ────────────────────────────────────── */
function BrocktonSignal() {
  const { t } = useTranslation()
  const [ref, inView] = useInView()

  return (
    <section className={`signal fade-up${inView ? ' in-view' : ''}`} ref={ref}>
      <div className="signal__circles">
        <div className="signal__circle signal__circle--1" />
        <div className="signal__circle signal__circle--2" />
      </div>
      <div className="signal__content">
        <div className="section-label section-label--center">
          <span className="section-label__line" />
          <span className="label label--gold">{t('home.signal.label')}</span>
          <span className="section-label__line" />
        </div>
        <h2 className="signal__heading">
          {t('home.signal.heading')}<br />
          <em className="signal__italic">{t('home.signal.headingEm')}</em>
        </h2>
        {/* FIX 14 */}
        <p className="signal__body">
          {t('home.signal.body')}
        </p>
      </div>
    </section>
  )
}

/* ── FINAL CTA + FOOTER ─────────────────────────────────── */
function CtaFooter() {
  const { t } = useTranslation()
  const [ref, inView] = useInView()

  return (
    <>
      {/* FIX 16 */}
      <section className={`cta-section fade-up${inView ? ' in-view' : ''}`} ref={ref}>
        <div className="cta-box">
          <div className="cta-box__left">
            <span className="label label--gold">{t('home.cta.label')}</span>
            <h2 className="cta-box__heading">
              {t('home.cta.heading')}<br />
              <em className="cta-box__italic">{t('home.cta.headingEm')}</em>
            </h2>
            <p className="cta-box__sub">
              {t('home.cta.sub')}
            </p>
          </div>
          <div className="cta-box__right">
            <a href={ZANDA_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn btn--rose btn--lg">{t('home.cta.button')}</a>
            <p className="cta-box__phone">{t('home.cta.phonePrefix')} 774-312-9806</p>
          </div>
        </div>
      </section>

      {/* FIX 17 */}
      <footer className="footer">
        <div className="footer__grid">
          <div className="footer__col">
            <div className="footer__logo">
              <span className="footer__logo-mark">R</span>
              <span className="footer__logo-text">
                Refyn<span className="footer__logo-gold">Me</span>
              </span>
            </div>
            <p className="footer__tagline">Results you see. Confidence you own.</p>
            {/* Instagram (owner-supplied 2026-12-16; the only social link) — reuses the existing .footer__social styles */}
            <div className="footer__socials">
              <a href="https://www.instagram.com/refynmemedical/" target="_blank" rel="noopener noreferrer" className="footer__social" aria-label="RefynMe on Instagram">IG</a>
            </div>
          </div>

          <div className="footer__col">
            <h4 className="footer__col-title">{t('footer.servicesTitle')}</h4>
            <ul className="footer__nav">
              {[['medicalWeightLoss', '/weight-loss'], ['glp1Injections', '/weight-loss'], ['botox', '/aesthetics'], ['lipEnhancement', '/aesthetics'], ['jawlineSculpting', '/aesthetics']].map(([labelKey, path]) => (
                <li key={labelKey}><Link to={path} viewTransition className="footer__nav-link">{t(`footer.links.${labelKey}`)}</Link></li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h4 className="footer__col-title">{t('footer.companyTitle')}</h4>
            <ul className="footer__nav">
              {[['aboutUs', '/about'], ['ourProvider', '/about'], ['blog', '/blog'], ['faq', '/aesthetics#faq'], ['privacyPolicy', '/privacy-policy'], ['terms', '/terms']].map(([labelKey, path]) => (
                <li key={labelKey}><Link to={path} viewTransition className="footer__nav-link">{t(`footer.links.${labelKey}`)}</Link></li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h4 className="footer__col-title">{t('footer.contactTitle')}</h4>
            <ul className="footer__nav footer__nav--contact">
              <li>{t('footer.contact.location')}</li>
              <li>774-312-9806</li>
              <li>refynmemedical@gmail.com</li>
              <li>{t('footer.contact.hours')}</li>
            </ul>
          </div>
        </div>

        <div className="footer__bar">
          <p className="footer__copy">{t('footer.copyright')} · Built by <a href="https://stivens.io" target="_blank" rel="noopener noreferrer">Stivens.io</a></p>
          <p className="footer__bar-tagline">
            <em>{t('footer.barTagline')}</em>
          </p>
        </div>
      </footer>
    </>
  )
}

/* ── HOME FAQ (GEO fix 2026-12-16, owner rulings 3 + 5) ──────
   ENGLISH ONLY: shown only when the active language is English and never
   machine-translated (FR/ES/KEA to be supplied by Stivo). Geo-neutral
   (Absolute Rule 8): says Massachusetts and points to Contact for the
   address. scripts/prerender.mjs builds the FAQPage JSON-LD from this same
   array, so the structured data always matches the visible words.
   Reuses the Aesthetics FAQ classes — no new CSS. */
export const HOME_FAQ = [
  { q: 'What services does RefynMe offer?', a: 'Medical weight loss, aesthetic treatments (Botox and dermal fillers), hormone and vitamin therapy, and DOT medical exams.' },
  { q: 'Who provides care at RefynMe?', a: 'Care is led by Mydwine Pierre Louis, NP, a board-certified Nurse Practitioner.' },
  { q: 'Where is RefynMe located?', a: 'RefynMe is in Massachusetts. Visits are by appointment only. The office address is on the Contact page.', link: ['Contact page', '/contact'] },
  { q: 'What are your hours?', a: 'Monday to Friday, 9am to 6pm.' },
  { q: 'How do I book a visit?', a: 'Use any Book a Consultation button on this site to book online, or call 774-312-9806.' },
]

function HomeFaq() {
  const { i18n } = useTranslation()
  if (i18n.resolvedLanguage !== 'en') return null
  return (
    <section className="aes-faq">
      <div className="aes-faq__inner">
        <div className="aes-section-header">
          <p className="label label--rose">Common questions</p>
          <h2 className="aes-h2">Good to know before you book.</h2>
        </div>
        <div className="aes-faq__list">
          {HOME_FAQ.map(({ q, a, link }) => {
            const [before, after] = link ? a.split(link[0]) : [a]
            return (
              <div key={q} className="aes-faq__item">
                <h3 className="aes-faq__q">{q}</h3>
                <p className="aes-faq__a">
                  {before}
                  {link && <><Link to={link[1]} viewTransition>{link[0]}</Link>{after}</>}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ── HOME PAGE ──────────────────────────────────────────── */
function Home() {
  return (
    <>
      <Banner />
      <Nav banner />
      <Hero />
      <MissionStrip />
      <Trust />
      <ServicesPanels />
      <BrocktonSignal />
      <HomeFaq />
      <CtaFooter />
    </>
  )
}

/* ── /book → external Zanda booking redirect (owner ruling 2026-08-09) ── */
function BookRedirect() {
  useEffect(() => { window.location.replace(ZANDA_BOOKING_URL) }, [])
  return null
}

/* ── ROUTES (data router, 2026-10-16) ───────────────────────
   Same <Route> JSX as the old <Routes> block, exported for
   createRoutesFromElements in main.jsx. The data router is what makes
   the Link viewTransition prop functional (declarative BrowserRouter
   ignores it — React Router docs: [modes: framework, data]).
   Same routes, same paths, same components, same order. */
export const appRoutes = (
  <>
    <Route path="/" element={<Home />} />
    <Route path="/about" element={<About />} />
    <Route path="/services" element={<Services />} />
    <Route path="/weight-loss" element={<WeightLoss />} />
    <Route path="/aesthetics" element={<Aesthetics />} />
    <Route path="/book" element={<BookRedirect />} />
    <Route path="/contact" element={<Contact />} />
    <Route path="/services/dot-exams" element={<DotExams />} />
    <Route path="/services/hormone-vitamin-therapy" element={<HormoneVitaminTherapy />} />
    <Route path="/privacy-policy" element={<PrivacyPolicy />} />
    <Route path="/terms" element={<TermsAndConditions />} />
    <Route path="/blog" element={<BlogIndex />} />
    <Route path="/blog/:slug" element={<Article />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </>
)
