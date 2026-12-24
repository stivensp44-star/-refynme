/* ── HOME PAGE (2026-12-24, owner's redesign brief) ───────────────────
   Every section of the home page, header to footer. Styles: home.css, all
   scoped under .home / .nav--home, so no other page is touched. Words come
   from the same i18n keys as before; the section order is unchanged. */
import { useEffect, useRef, Fragment } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import './home.css'
import Nav from '../components/Nav'
import { ZANDA_BOOKING_URL } from '../bookingUrl'
import { HERO_SHARDS } from './shards'
import { HOME_FAQ } from './faq'
import Water from './Water'

const PHONE = '774-312-9806'
const PHONE_HREF = 'tel:+17743129806'
const EMAIL = 'refynmemedical@gmail.com'
const dots = (text) => text.replaceAll(' · ', ' • ')

/* Fade-up as a section arrives. The page is fully visible without
   JavaScript: the hidden state is only added here, and only to sections
   that are still below the screen. */
function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight) return
    el.dataset.reveal = 'wait'
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { el.dataset.reveal = 'in'; io.disconnect() }
    }, { rootMargin: '0px 0px -12% 0px' })
    io.observe(el)
    return () => { io.disconnect(); delete el.dataset.reveal }
  }, [])
  return ref
}

/* A crop of the site's own waterfall photo (public/images/home/, cut from
   assets-source/seljalandsfoss-unsplash-cc0.jpg). */
function Scenery({ name, widths, size, className, sizes = '100vw', water = false }) {
  const set = (ext) => widths.map((w) => `/images/home/${name}-${w}.${ext} ${w}w`).join(', ')
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img src={`/images/home/${name}-${widths.at(-1)}.jpg`} alt="" width={size[0]} height={size[1]} loading="lazy" decoding="async" />
      {water && <Water />}
    </picture>
  )
}

function Label({ children, center, line = true }) {
  return (
    <p className={`h-label${center ? ' h-label--center' : ''}`}>
      {line && <span className="h-label__line" aria-hidden="true" />}
      <span>{children}</span>
      {line && center && <span className="h-label__line" aria-hidden="true" />}
    </p>
  )
}

const Book = ({ children, className = '' }) => (
  <a href={ZANDA_BOOKING_URL} target="_blank" rel="noopener noreferrer" className={`h-btn h-btn--pink ${className}`}>{children}</a>
)

/* ── ANNOUNCEMENT BANNER ── */
function Banner() {
  const { t } = useTranslation()
  return <aside className="banner" aria-label="Announcement"><span className="banner__text">{t('home.banner.text')}</span></aside>
}

/* ── HERO: the waterfall edge to edge, copy on the dark side, the R mark on
   the rock beside the falls. Placement is plain CSS; nothing is measured. ── */
const wide = (ext, path) => [1280, 1920, 2880].map((w) => `/images/${path}-${w}.${ext} ${w}w`).join(', ')
const DRAWN = 'max(100vw, 160vh)'     // on tall windows the photo is wider than the screen

function Hero() {
  const { t } = useTranslation()
  const markRef = useRef(null)
  const wrapRef = useRef(null)

  /* Off screen, the drifting mist and the slow zoom stop (the water layer
     stops itself). */
  useEffect(() => {
    const el = wrapRef.current
    const io = new IntersectionObserver(([en]) => { el.toggleAttribute('data-paused', !en.isIntersecting) }, { rootMargin: '120px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  /* The R assembles when it comes into view and separates as the page
     scrolls: ONE CSS variable, --ex (0 → 1). Reduced motion: it stays whole. */
  useEffect(() => {
    const el = markRef.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.dataset.mark = 'wait'
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { el.dataset.mark = 'in'; io.disconnect() }
    }, { threshold: 0.35 })
    io.observe(el)
    const anchor = Math.min(el.getBoundingClientRect().top + window.scrollY, window.innerHeight * 0.3)
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        el.style.setProperty('--ex', Math.min(1, Math.max(0, (anchor - el.getBoundingClientRect().top) / 320)).toFixed(3))
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [])

  return (
    <div className="h-hero" ref={wrapRef}>
      <picture className="h-hero__photo">
        <source media="(max-width: 900px)" type="image/avif" srcSet="/images/home/falls-phone-v1-640.avif 640w, /images/home/falls-phone-v1-760.avif 760w, /images/home/falls-phone-v1-960.avif 960w" sizes="100vw" />
        <source media="(max-width: 900px)" type="image/webp" srcSet="/images/home/falls-phone-v1-640.webp 640w, /images/home/falls-phone-v1-760.webp 760w, /images/home/falls-phone-v1-960.webp 960w" sizes="100vw" />
        <source type="image/avif" srcSet={wide('avif', 'home/falls-wide-v1')} sizes={DRAWN} />
        <source type="image/webp" srcSet={wide('webp', 'hero/waterfall-v2')} sizes={DRAWN} />
        <img src="/images/hero/waterfall-v2-1920.jpg" alt="" width="1920" height="1162" fetchPriority="high" />
        <Water />
      </picture>
      <div className="h-hero__shade" aria-hidden="true" />
      <div className="h-hero__mist" aria-hidden="true"><span /><span /></div>

      <section className="h-hero__inner">
        <div className="h-hero__copy">
          <p className="h-hero__services">
            <span className="h-label__line" aria-hidden="true" />
            <span>
              {t('home.hero.services').split(' · ').map((item, i, all) => (
                <Fragment key={item}>
                  <span className="h-nowrap">{item}{i < all.length - 1 ? ' •' : ''}</span>{' '}
                </Fragment>
              ))}
            </span>
          </p>
          {/* ONE h1 (owner ruling 2026-12-16); {' '} keeps the words apart for
              crawlers and screen readers. */}
          <h1 className="h-hero__h1">
            <span>{t('home.hero.heading1')}</span>{' '}
            <em>{t('home.hero.heading2')}</em>{' '}
            <span>{t('home.hero.heading3')}</span>
          </h1>
          <p className="h-hero__lead">{t('home.hero.subHeading')}</p>
          <p className="h-hero__sub">{t('home.hero.sub')}</p>
          <div className="h-btns">
            <Book>{t('home.hero.ctaPrimary')}</Book>
            <Link to="/services" viewTransition className="h-btn h-btn--line">{t('home.hero.ctaSecondary')}</Link>
          </div>
          <p className="h-hero__led">
            {t('home.hero.ledBy')}{' '}
            {/* provider name is never translated (never-extract rule) */}
            <Link to="/about" viewTransition>Mydwine Pierre Louis, NP</Link>
          </p>
          <p className="h-hero__where">{dots(t('home.hero.note'))}</p>
        </div>

        <div className="h-seal">
          {/* The original R file, drawn as clipped pieces that assemble. */}
          <div className="h-seal__mark" ref={markRef} aria-hidden="true">
            {HERO_SHARDS.map((sh, i) => (
              <img key={i} src="/images/refynme-r-mark-v2.svg" alt="" width="704" height="832" style={sh} />
            ))}
          </div>
          <p className="h-seal__cap">
            <span className="h-seal__title">{t('home.hero.badgeTitle')}</span>{' '}
            <span className="h-seal__sub">{t('home.hero.badgeSub')}</span>
          </p>
        </div>
      </section>
    </div>
  )
}

/* ── OUR MISSION ── */
function MissionStrip() {
  const { t } = useTranslation()
  const ref = useReveal()
  return (
    <section className="h-mission">
      <div className="h-wrap" ref={ref}>
        <Label center>{t('home.mission.label')}</Label>
        <h2 className="h-title h-title--xl">
          {t('home.mission.heading')} <em>{t('home.mission.headingGold')}</em>
        </h2>
        <p className="h-mission__body">{t('home.mission.body')}</p>
        <ul className="h-stats">
          {[['100%', 'stat1Label'], ['NP', 'stat2Label'], ['MA', 'stat3Label']].map(([num, key]) => (
            <li key={key}><span className="h-stats__num">{num}</span>{' '}<span className="h-stats__label">{t(`home.mission.${key}`)}</span></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ── MEET YOUR PROVIDER ── No photo of Mydwine here (her ruling: About page
   only). INTERIM stock flat-lay; the frame is reserved for a real clinic
   photo (see CLAUDE.md, Trust section). */
function Trust() {
  const { t } = useTranslation()
  const ref = useReveal()
  return (
    <section className="h-provider">
      <div className="h-wrap h-provider__grid" ref={ref}>
        <figure className="h-provider__figure">
          <picture className="h-arch">
            <source srcSet="/images/provider-panel.webp" type="image/webp" />
            <img
              src="/images/provider-panel.jpg"
              alt="Clinical supplies including a nurse's cap, a stethoscope, and a case of prepared syringes"
              width="1122"
              height="1402"
              loading="lazy"
              decoding="async"
            />
          </picture>
          <figcaption className="h-provider__years">
            <span className="h-provider__num">20+</span>{' '}
            <span>{t('home.trust.yearsLabel')}</span>
          </figcaption>
        </figure>
        <div className="h-provider__copy">
          <Label>{t('home.trust.label')}</Label>
          <h2 className="h-title">
            {t('home.trust.heading1')}<br />
            {t('home.trust.heading2')} <em>{t('home.trust.headingEm')}</em>
          </h2>
          <p className="h-provider__name">Mydwine Pierre Louis, NP</p>
          <p className="h-text">{t('home.trust.body')}</p>
          <ul className="h-creds">
            {['cred1', 'cred2', 'cred3'].map((key) => <li key={key}>{t(`home.trust.${key}`)}</li>)}
          </ul>
          <Link to="/about" viewTransition className="h-btn h-btn--dark">{t('home.trust.cta')}</Link>
        </div>
      </div>
    </section>
  )
}

/* ── SERVICES: two editorial rows, then the rest of the service list ── */
/* With a picture: picture + copy side by side. Without one (Aesthetics,
   owner 2026-12-24): heading left, details right. On phones the service name
   always comes first, so a picture can't be read as the previous service's. */
function ServiceRow({ panel, to, children }) {
  const { t } = useTranslation()
  const ref = useReveal()
  const k = (key) => t(`home.services.${panel}.${key}`)
  return (
    <article className={`h-service${children ? '' : ' h-service--text'}`} ref={ref}>
      <div className="h-service__head">
        <p className="h-service__num">{k('label')}</p>
        <h3 className="h-service__title">{k('heading1')}<br />{k('heading2')}</h3>
        {!children && <p className="h-service__note">{k('badge')}</p>}
      </div>
      {children && (
        <figure className="h-service__figure">
          <div className="h-service__frame">{children}</div>
          <figcaption className="h-service__note">{k('badge')}</figcaption>
        </figure>
      )}
      <div className="h-service__copy">
        <p className="h-text">{k('body')}</p>
        <ul className="h-service__list">
          {['tag1', 'tag2', 'tag3', 'tag4'].map((key) => <li key={key}>{k(key)}</li>)}
        </ul>
        <Link to={to} viewTransition className="h-btn h-btn--line">{k('cta')}</Link>
      </div>
    </article>
  )
}

function ServicesPanels() {
  const { t } = useTranslation()
  const ref = useReveal()
  return (
    <section className="h-services">
      <Scenery name="moss-v1" widths={[800]} size={[800, 576]} className="h-services__moss" />
      <div className="h-wrap">
        <Label center>{t('home.services.label')}</Label>
        <h2 className="h-title h-title--center">
          {t('home.services.heading')} <em>{t('home.services.headingBrand')}</em>
        </h2>

        <ServiceRow panel="panel1" to="/weight-loss">
          <picture>
            <source srcSet="/images/weightlost.webp" type="image/webp" />
            <img
              src="/images/weightlost.jpg"
              alt="Illustration of jeans in a larger and smaller size, side by side"
              width="1536"
              height="1024"
              loading="lazy"
              decoding="async"
            />
          </picture>
        </ServiceRow>

        {/* No picture here (owner 2026-12-24: the waterfall crop was confusing next
            to Weight Loss). A future one needs: no faces, needles or before/after
            without a signed release, and no photo of Mydwine on Home. */}
        <ServiceRow panel="panel2" to="/aesthetics" />

        <div className="h-more" ref={ref}>
          <h3 className="h-more__title">{t('home.services.moreLabel')}</h3>
          <ul>
            {[['hormone', '/services/hormone-vitamin-therapy'], ['dotExams', '/services/dot-exams']].map(([key, to]) => (
              <li key={key}>
                <Link to={to} viewTransition>
                  <span className="h-more__name">{t(`services.items.${key}.name`)}</span>
                  <span className="h-more__desc">{t(`services.items.${key}.desc`)}</span>
                  <span className="h-more__arrow" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/services" viewTransition className="h-more__all">{t('home.services.moreAll')} <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  )
}

/* ── WHY REFYNME ── No button in this section (Absolute Rule 7) and no town
   name (Rule 8). */
function Signal() {
  const { t } = useTranslation()
  const ref = useReveal()
  return (
    <section className="h-why">
      <Scenery name="meadow-v1" widths={[900, 1800]} size={[1800, 878]} className="h-why__photo" />
      <div className="h-wrap" ref={ref}>
        <Label center>{t('home.signal.label')}</Label>
        <h2 className="h-why__title">{t('home.signal.heading')} <em>{t('home.signal.headingEm')}</em></h2>
        <p className="h-why__body">{t('home.signal.body')}</p>
        <ul className="h-why__values">
          {['value1', 'value2', 'value3', 'value4'].map((key) => <li key={key}>{t(`home.signal.${key}`)}</li>)}
        </ul>
      </div>
    </section>
  )
}

/* ── FAQ ── native <details>: every answer is in the page, works without
   JavaScript, keyboard ready. English only (owner ruling 5, 2026-12-16). */
function HomeFaq() {
  const { i18n } = useTranslation()
  const ref = useReveal()
  if (i18n.resolvedLanguage !== 'en') return null
  return (
    <section className="h-faq">
      <div className="h-wrap h-faq__grid" ref={ref}>
        <div className="h-faq__head">
          <Label>Common questions</Label>
          <h2 className="h-title">Good to know <em>before you book.</em></h2>
        </div>
        <div className="h-faq__list">
          {HOME_FAQ.map(({ q, a, link }, i) => {
            const [before, after] = link ? a.split(link[0]) : [a]
            return (
              <details key={q} open={i === 0}>
                <summary><h3>{q}</h3><span className="h-faq__icon" aria-hidden="true" /></summary>
                <p>
                  {before}
                  {link && <><Link to={link[1]} viewTransition>{link[0]}</Link>{after}</>}
                </p>
              </details>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ── CLOSING ── */
function Closing() {
  const { t } = useTranslation()
  const ref = useReveal()
  return (
    <section className="h-close">
      <Scenery name="pool-v1" widths={[900, 1800]} size={[1800, 1154]} className="h-close__photo" water />
      <div className="h-wrap" ref={ref}>
        <Label>{t('home.cta.label')}</Label>
        <h2 className="h-title h-title--xl">
          {t('home.cta.heading')}<br /><em>{t('home.cta.headingEm')}</em>
        </h2>
        <p className="h-close__sub">{t('home.cta.sub')}</p>
        <div className="h-btns">
          <Book>{t('home.cta.button')}</Book>
          <a href={PHONE_HREF} className="h-btn h-btn--line">{t('home.cta.call')} {PHONE}</a>
        </div>
      </div>
    </section>
  )
}

/* ── FOOTER (home page only; other pages use PageShell's) ── */
function Footer() {
  const { t } = useTranslation()
  const links = (list) => list.map(([label, to]) => (
    <li key={label + to}><Link to={to} viewTransition>{label}</Link></li>
  ))
  const f = (key) => t(`footer.links.${key}`)
  return (
    <footer className="h-footer">
      <div className="h-wrap h-footer__grid">
        <div>
          <img src="/images/refynme-logo-gold.png" alt="RefynMe Medical Aesthetics & Wellness" className="h-footer__logo" width="147" height="52" loading="lazy" />
          <p className="h-footer__tagline">Results you see.<br />Confidence you own.</p>
          <a href="https://www.instagram.com/refynmemedical/" target="_blank" rel="noopener noreferrer" className="h-footer__social" aria-label="RefynMe on Instagram">Instagram</a>
        </div>
        <div>
          <h2 className="h-footer__title">{t('footer.servicesTitle')}</h2>
          <ul>{links([
            [f('medicalWeightLoss'), '/weight-loss'], [f('glp1Injections'), '/weight-loss'], [f('botox'), '/aesthetics'],
            [f('lipEnhancement'), '/aesthetics'], [f('jawlineSculpting'), '/aesthetics'],
            [t('services.items.hormone.name'), '/services/hormone-vitamin-therapy'], [t('services.items.dotExams.name'), '/services/dot-exams'],
          ])}</ul>
        </div>
        <div>
          <h2 className="h-footer__title">{t('home.footerPractice')}</h2>
          <ul>{links([
            [f('aboutUs'), '/about'], [f('ourProvider'), '/about'], [f('blog'), '/blog'],
            [f('faq'), '/aesthetics#faq'], [f('privacyPolicy'), '/privacy-policy'], [f('terms'), '/terms'],
          ])}</ul>
        </div>
        <div>
          <h2 className="h-footer__title">{t('footer.contactTitle')}</h2>
          <ul>
            <li>{t('footer.contact.location')}</li>
            <li><a href={PHONE_HREF}>{PHONE}</a></li>
            <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
            <li>{t('footer.contact.hours')}</li>
          </ul>
        </div>
      </div>
      <div className="h-wrap h-footer__bar">
        <p>{t('footer.copyright')} · Built by <a href="https://stivens.io" target="_blank" rel="noopener noreferrer">Stivens.io</a></p>
        <p><em>{t('footer.barTagline')}</em></p>
      </div>
    </footer>
  )
}

export default function Home() {
  return (
    <div className="home">
      <Banner />
      <Nav banner />
      <main>
        <Hero />
        <MissionStrip />
        <Trust />
        <ServicesPanels />
        <Signal />
        <HomeFaq />
        <Closing />
      </main>
      <Footer />
    </div>
  )
}
