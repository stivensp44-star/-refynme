import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PageShell } from './PageShell'
import { ZANDA_BOOKING_URL } from '../bookingUrl'
import ResultsGallery from '../components/ResultsGallery'

import './weight-loss.css'

const CARD_KEYS = ['glp1', 'oral', 'diet', 'support']
const STEPS = [
  { num: '01', key: 'step1' },
  { num: '02', key: 'step2' },
  { num: '03', key: 'step3' },
]

/* The wording comes from the translation files untouched. These two helpers
   only decide where the colour changes inside a heading; the characters and
   their order stay exactly as written, in every language. */
function splitFirstWord(text) {
  const i = text.indexOf(' ')
  return i < 1 ? [text, ''] : [text.slice(0, i), text.slice(i)]
}
function splitLastWords(text, count = 2) {
  const words = text.split(' ')
  let i = words.length
  for (let found = 0; i > 0 && found < count; ) {
    i -= 1
    if (/\p{L}/u.test(words[i])) found += 1
  }
  return i < 1 ? [text, ''] : [words.slice(0, i).join(' '), ' ' + words.slice(i).join(' ')]
}

/* Decorative gold threads. Lines only, no text; hidden from screen readers. */
function Thread({ flip }) {
  return (
    <svg className={`wl-thread${flip ? ' wl-thread--flip' : ''}`} viewBox="0 0 280 44" fill="none" aria-hidden="true" focusable="false">
      <path pathLength="1" d="M2 26 C 58 4, 112 40, 170 22 S 246 10, 278 20" />
      <path pathLength="1" d="M18 32 C 70 14, 118 42, 176 28 S 240 18, 270 26" />
    </svg>
  )
}
function Sweep({ flip }) {
  return (
    <svg className={`wl-sweep${flip ? ' wl-sweep--flip' : ''}`} viewBox="0 0 600 300" fill="none" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
        <path key={k} pathLength="1" style={{ '--i': k }} d={`M-4 ${96 + k * 26} C 190 ${112 + k * 24}, 400 ${262 + k * 5}, 604 ${297 - k * 0.6}`} />
      ))}
    </svg>
  )
}

export default function WeightLoss() {
  const { t } = useTranslation()
  const root = useRef(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const el = root.current
    if (!el || !('IntersectionObserver' in window)) return undefined

    /* Section entrances. Everything is visible without JavaScript: the
       "start hidden" styles only apply once data-js is set here, and anything
       already on screen is marked as shown first, so nothing flashes. */
    const sections = el.querySelectorAll('[data-reveal], .wl-results, .dot-cta-section')
    sections.forEach((s) => {
      if (s.getBoundingClientRect().top < window.innerHeight * 0.92) s.setAttribute('data-in', '')
    })
    el.setAttribute('data-js', '')
    const reveal = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      /* Show the section that arrived, and any section a fast scroll
         jumped past, so nothing can be left hidden above the reader. */
      const line = window.innerHeight * 0.9
      sections.forEach((s) => {
        if (s.hasAttribute('data-in') || s.getBoundingClientRect().top > line) return
        s.setAttribute('data-in', '')
        reveal.unobserve(s)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    sections.forEach((s) => reveal.observe(s))

    /* The portrait's slow camera and light only run while the hero is on
       screen and the tab is open. */
    const hero = el.querySelector('.page-hero')
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.removeAttribute('data-hero-off')
      else el.setAttribute('data-hero-off', '')
    })
    if (hero) seen.observe(hero)
    const onTab = () => {
      if (document.hidden) el.setAttribute('data-tab-off', '')
      else el.removeAttribute('data-tab-off')
    }
    document.addEventListener('visibilitychange', onTab)

    return () => {
      reveal.disconnect()
      seen.disconnect()
      document.removeEventListener('visibilitychange', onTab)
    }
  }, [])

  const [titleLead, titleRest] = splitFirstWord(t('weightLoss.title'))
  const [fitLead, fitRest] = splitLastWords(t('weightLoss.isThisRight'))

  const heroArt = (
    <>
      <div className="wl-hero-art" aria-hidden="true">
        <div className="wl-hero-art__cam">
          <picture>
            <source media="(max-width: 700px)" srcSet="/images/weight-loss/portrait-phone.webp" width="850" height="680" />
            <img src="/images/weight-loss/portrait.webp" alt="" width="1860" height="846" fetchPriority="high" decoding="async" />
          </picture>
          <span className="wl-hero-art__glow" />
          <span className="wl-hero-art__ray" />
          <span className="wl-hero-art__sheen" />
        </div>
        <span className="wl-hero-art__grain" />
      </div>
      <button
        type="button"
        className="wl-motion"
        aria-pressed={paused}
        aria-label="Pause background motion"
        onClick={() => setPaused((p) => !p)}
      >
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
          {paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h4v14H7zM13 5h4v14h-4z" />}
        </svg>
      </button>
    </>
  )

  return (
    <div className="wl-espresso" ref={root} data-motion={paused ? 'paused' : undefined}>
      <PageShell
        title={<><span className="wl-title__a">{titleLead}</span><span className="wl-title__b">{titleRest}</span></>}
        credential={t('weightLoss.credential')}
        subtitle={t('weightLoss.subtitle')}
        heroExtra={heroArt}
      >

        {/* Section 2 — How We Help */}
        <section className="dot-section wl-help" data-reveal>
          <div className="dot-section__inner">
            <div className="wl-help__head">
              <Thread />
              <h2 className="dot-heading">{t('weightLoss.howWeHelp')}</h2>
              <Thread flip />
            </div>
            <div className="dot-cards">
              {CARD_KEYS.map((key, i) => (
                <div key={key} className="dot-card" style={{ '--i': i }}>
                  <h3 className="dot-card__title">{t(`weightLoss.cards.${key}.title`)}</h3>
                  <p className="dot-card__body">{t(`weightLoss.cards.${key}.body`)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3 — Is This Right For You? */}
        <section className="dot-section dot-section--alt wl-fit" data-reveal>
          <div className="dot-section__inner">
            <h2 className="dot-heading">
              <span className="wl-fit__a">{fitLead}</span>
              {fitRest && <em className="wl-fit__b">{fitRest}</em>}
            </h2>
            <p className="dot-body">
              {t('weightLoss.isThisRightBody')}
            </p>
          </div>
        </section>

        {/* Section 4 — What to Expect */}
        <section className="dot-section wl-expect" data-reveal>
          <div className="dot-section__inner">
            <h2 className="dot-heading">{t('weightLoss.whatToExpect')}</h2>
            <div className="wl-steps">
              {STEPS.map(({ num, key }, i) => (
                <div key={num} className="wl-step" style={{ '--i': i }}>
                  <span className="wl-step__num">{num}</span>
                  <h3 className="wl-step__title">{t(`weightLoss.steps.${key}.title`)}</h3>
                  <p className="wl-step__body">{t(`weightLoss.steps.${key}.body`)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4.5 — Real Results (before/after gallery) — component untouched */}
        <ResultsGallery />

        {/* Section 5 — CTA */}
        <section className="dot-cta-section">
          <Sweep />
          <Sweep flip />
          <h2 className="dot-cta-heading">{t('weightLoss.ctaHeading')}</h2>
          <a href={ZANDA_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn btn--rose">{t('weightLoss.cta')}</a>
        </section>

      </PageShell>
    </div>
  )
}
