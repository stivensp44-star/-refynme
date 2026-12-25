import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Nav, Footer } from './PageShell'
import { ZANDA_BOOKING_URL } from '../bookingUrl'
import { Sweep } from '../components/GoldLines'
import useReveal from '../hooks/useReveal'

import './aesthetics.css'

const TREATMENT_KEYS = ['botox', 'lip', 'consult']
const FAQ_KEYS = ['hurt', 'time', 'results', 'consult']
/* Real treatment-room photos supplied by the owner 2026-12-24. Alt text is
   hardcoded English (never-extract rule). */
const BOTOX_SHOTS = [
  'Injection treatment near the brow at RefynMe',
  'Close view of an injection treatment at RefynMe',
  'Injection treatment beside the eye at RefynMe',
  'Marking the treatment area before an injection at RefynMe',
]

/* Colour change inside a two-sentence heading. The characters and their
   order stay exactly as written, in every language. */
function splitSentence(text) {
  const i = text.indexOf('. ')
  return i < 1 ? [text, ''] : [text.slice(0, i + 1), text.slice(i + 1)]
}
const REVEAL = '[data-reveal]'

export default function Aesthetics() {
  const { t } = useTranslation()
  const root = useRef(null)
  useReveal(root, REVEAL)
  const [credsLead, credsRest] = splitSentence(t('aesthetics.credsHeading'))
  const { hash } = useLocation()
  /* Hash-aware scroll (2026-10-16, amended for the data router): the data
     router syncs same-page fragment navigations into location state, so the
     old "anything but #faq scrolls to top" behavior killed the native
     #treatments jump. Each known hash now scrolls to its section; only a
     hashless location scrolls to top (page entry). */
  useEffect(() => {
    if (hash === '#faq') {
      document.getElementById('faq')?.scrollIntoView()
    } else if (hash === '#treatments') {
      document.getElementById('treatments')?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
  }, [hash])

  return (
    <div className="aes-page aes-espresso" ref={root}>
      <Nav />

      {/* ── 1. Hero ───────────────────────────────── */}
      <section className="aes-hero">
        <div className="aes-hero__left">
          <p className="label label--gold">{t('aesthetics.heroLabel')}</p>
          {/* Locked brand tagline — stays English in every language */}
          <h1 className="aes-hero__heading"><span className="aes-two__a">Results you see.</span><em className="aes-two__b"> Confidence you own.</em></h1>
          <p className="aes-hero__body">
            {t('aesthetics.heroBody')}
          </p>
          <div className="aes-hero__btns">
            <a href={ZANDA_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn btn--rose">{t('aesthetics.heroCta')}</a>
            {/* Router Link (no viewTransition flag) instead of a native
                anchor: the data router treats native fragment jumps as POP
                navigations and replays the page transition on them once the
                pathname is in its applied-transitions map. An unflagged
                Link PUSH records nothing and fires nothing; the hash effect
                above does the (smooth) scroll. Same target, same classes. */}
            <Link to="#treatments" className="btn btn--outline-cream">{t('aesthetics.heroSecondary')}</Link>
          </div>
        </div>
        <div className="aes-hero__right">
          {/* Same photograph as before (botox-treatment2), same people, same
              pixels: only the blue wall was recoloured to beige (2026-12-24,
              master in assets-source/aesthetics-2026-12-24/). Alt unchanged. */}
          <picture>
            <source
              srcSet="/images/aesthetics/treatment-beige-640.webp 640w, /images/aesthetics/treatment-beige.webp 920w"
              sizes="(max-width: 900px) 60vw, 50vw"
              type="image/webp"
            />
            <img
              src="/images/aesthetics/treatment-beige.jpg"
              alt="Nurse Practitioner administering Botox at RefynMe Medical and Wellness"
              width="920"
              height="1227"
              fetchPriority="high"
              className="aes-hero__photo"
            />
          </picture>
        </div>
      </section>

      {/* ── 2. Gold Divider ───────────────────────── */}
      <div className="aes-divider" role="presentation" />

      {/* ── 3. Treatments ─────────────────────────── */}
      <section className="aes-treatments" id="treatments" data-reveal>
        <div className="aes-treatments__inner">
          <div className="aes-section-header">
            <p className="label label--rose">{t('aesthetics.treatmentsLabel')}</p>
            <h2 className="aes-h2">{t('aesthetics.treatmentsHeading')}</h2>
            <p className="aes-subtext">
              {t('aesthetics.treatmentsSub')}
            </p>
          </div>
          {/* tabIndex: the cards hold no focusable children, so keyboard users
              need the scroll container itself focusable to reach cards 2-3 on
              phone widths (hidden-scrollbar snap row; Safari doesn't auto-focus
              scrollers). Label is hardcoded English per the never-extract rule. */}
          <div
            className="aes-cards snap-row"
            tabIndex={0}
            role="group"
            aria-label="Aesthetic treatments"
          >
            {TREATMENT_KEYS.map((key, i) => (
              <div key={key} className="aes-card" style={{ '--i': i }}>
                <div className="aes-card__placeholder" />
                <div className="aes-card__content">
                  <span className="aes-card__tag">{t(`aesthetics.treatments.${key}.tag`)}</span>
                  <h3 className="aes-card__title">{t(`aesthetics.treatments.${key}.title`)}</h3>
                  <p className="aes-card__desc">{t(`aesthetics.treatments.${key}.desc`)}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="aes-shots" data-reveal>
            <div className="aes-shots__head">
              <span className="aes-card__tag">{t('aesthetics.treatments.botox.tag')}</span>
              <h3 className="aes-shots__title">{t('aesthetics.treatments.botox.title')}</h3>
            </div>
            <div className="aes-shots__grid">
              {BOTOX_SHOTS.map((alt, i) => (
                <picture key={alt}>
                  <source srcSet={`/images/aesthetics/botox-room-${i + 1}.webp`} type="image/webp" />
                  <img
                    src={`/images/aesthetics/botox-room-${i + 1}.jpg`}
                    alt={alt}
                    width="720"
                    height="960"
                    loading="lazy"
                    decoding="async"
                    className="aes-shots__photo"
                  />
                </picture>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. Credentials ────────────────────────── */}
      <section className="aes-creds" data-reveal>
        <div className="aes-creds__inner">
          <div className="aes-section-header aes-section-header--dark">
            <p className="label label--gold">{t('aesthetics.credsLabel')}</p>
            <h2 className="aes-creds__heading"><span className="aes-two__a">{credsLead}</span>{credsRest && <em className="aes-two__b">{credsRest}</em>}</h2>
          </div>
          <div className="aes-creds__grid">
            <picture>
              <source srcSet="/images/botox-treatment3.webp" type="image/webp" />
              <img
                src="/images/botox-treatment3.png"
                alt="Nurse Practitioner administering Botox injection at RefynMe Medical and Wellness"
                width="840"
                height="1120"
                loading="lazy"
                decoding="async"
                className="aes-creds__photo"
              />
            </picture>
            <div className="aes-creds__content">
              <p className="aes-creds__body">
                {t('aesthetics.credsBody1')}
              </p>
              <p className="aes-creds__body">
                {t('aesthetics.credsBody2')}
              </p>
              <div className="aes-creds__pills">
                <span className="aes-creds__pill">{t('aesthetics.credsPill1')}</span>
                <span className="aes-creds__pill">{t('aesthetics.credsPill2')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. FAQ ────────────────────────────────── */}
      <section className="aes-faq" id="faq" data-reveal>
        <div className="aes-faq__inner">
          <div className="aes-section-header">
            <p className="label label--rose">{t('aesthetics.faqLabel')}</p>
            <h2 className="aes-h2">{t('aesthetics.faqHeading')}</h2>
          </div>
          <div className="aes-faq__list">
            {FAQ_KEYS.map((key, i) => (
              <div key={key} className="aes-faq__item" style={{ '--i': i }}>
                <h3 className="aes-faq__q">{t(`aesthetics.faqs.${key}.q`)}</h3>
                <p className="aes-faq__a">{t(`aesthetics.faqs.${key}.a`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6. CTA Strip ──────────────────────────── */}
      <section className="aes-cta-strip" data-reveal>
        <Sweep />
        <Sweep flip />
        <h2 className="aes-cta-strip__heading">{t('aesthetics.ctaHeading')}</h2>
        <p className="aes-cta-strip__sub">{t('aesthetics.ctaSub')}</p>
        <a href={ZANDA_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn btn--cream-espresso">{t('aesthetics.cta')}</a>
      </section>

      <Footer />
    </div>
  )
}
