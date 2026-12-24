import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import LanguageSwitcher from './LanguageSwitcher'
import { ZANDA_BOOKING_URL } from '../bookingUrl'
import { titleFor } from '../pageTitles'

/* Active-page state (additive, 2026-10-16): NavLink appends is-active to the
   existing link classes; styling lives in App.css. `end` on / and /services
   stops ancestor paths lighting up on /services/dot-exams. */
const navLinkClass = (base) => ({ isActive }) => `${base}${isActive ? ' is-active' : ''}`

/* Services + its dropdown (HOME PAGE desktop row only, 2026-12-24). The word is still
   the link to /services; hovering the item or pressing the arrow opens the
   list. Escape, leaving the item or tabbing out closes it. */
function ServicesMenu() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const btnRef = useRef(null)
  const items = [
    ['/weight-loss', 'nav.weightLoss'],
    ['/aesthetics', 'nav.aesthetics'],
    ['/services/hormone-vitamin-therapy', 'nav.hormones'],
    ['/services/dot-exams', 'nav.dotExams'],
  ]
  return (
    <li
      className="nav__drop"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}
      onKeyDown={(e) => { if (e.key === 'Escape' && open) { setOpen(false); btnRef.current?.focus() } }}
    >
      <NavLink to="/services" end viewTransition className={navLinkClass('nav__link')} onClick={() => setOpen(false)}>{t('nav.services')}</NavLink>
      <button
        type="button"
        ref={btnRef}
        className="nav__drop-btn"
        aria-expanded={open}
        aria-controls="nav-services-menu"
        aria-label={t('nav.services')}
        onClick={(e) => setOpen(e.detail ? true : !open)}
      >
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" aria-hidden="true"><path d="M5 9l7 7 7-7" /></svg>
      </button>
      <ul id="nav-services-menu" className="nav__drop-menu" hidden={!open}>
        {items.map(([to, key]) => (
          <li key={to}><Link to={to} viewTransition className="nav__drop-link" onClick={() => setOpen(false)}>{t(key)}</Link></li>
        ))}
      </ul>
    </li>
  )
}

/* ── THE shared Nav (unified 2026-08-07) ─────────────────────────────────
   One component for every page. There is no second Nav to update.
   banner prop: true on the homepage (nav sits below the 40px banner,
   transparent until scroll over the hero); false/absent everywhere else
   (nav--no-banner: top 0, opaque espresso at rest).
   2026-12-24: banner also adds nav--home (styles in src/home/home.css), the
   tagline, the Hormones & Vitamins link, the Services dropdown and the phone
   Book button. Every other page renders exactly what it did before. */
export default function Nav({ banner = false }) {
  const { t } = useTranslation()
  const pageTitle = titleFor(useLocation().pathname) // React 19 hoists <title> into <head>; articles set their own
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const hamburgerRef = useRef(null)
  const overlayRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* Open state: lock background scroll, trap focus in the overlay,
     close on Escape with focus returned to the hamburger */
  useEffect(() => {
    if (!menuOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusables = () =>
      overlayRef.current
        ? [...overlayRef.current.querySelectorAll('a[href], button:not([disabled])')]
        : []
    /* Deterministic initial focus: the open state flips visibility with 0s
       transition (the 0.3s delay is close-only), so the element is focusable
       as soon as the class-applied styles are flushed — double rAF guarantees
       that flush without racing a timer against the transition */
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => focusables()[0]?.focus())
    })

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        hamburgerRef.current?.focus()
        return
      }
      if (e.key !== 'Tab') return
      const els = focusables()
      if (!els.length) return
      const first = els[0]
      const last = els[els.length - 1]
      const inOverlay = overlayRef.current?.contains(document.activeElement)
      if (!inOverlay) {
        e.preventDefault()
        first.focus()
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
    }
  }, [menuOpen])

  const close = () => setMenuOpen(false)

  return (
    <nav className={`nav${banner ? ' nav--home' : ' nav--no-banner'}${scrolled ? ' nav--solid' : ''}`}>
      {pageTitle && <title>{pageTitle}</title>}
      <div
        id="nav-overlay-menu"
        ref={overlayRef}
        className={`nav__overlay${menuOpen ? ' nav__overlay--open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <ul className="nav__overlay-links">
          <li><NavLink to="/" end viewTransition className={navLinkClass('nav__overlay-link')} onClick={close}>{t('nav.home')}</NavLink></li>
          <li><NavLink to="/about" viewTransition className={navLinkClass('nav__overlay-link')} onClick={close}>{t('nav.about')}</NavLink></li>
          <li><NavLink to="/services" end viewTransition className={navLinkClass('nav__overlay-link')} onClick={close}>{t('nav.services')}</NavLink></li>
          <li><NavLink to="/weight-loss" viewTransition className={navLinkClass('nav__overlay-link')} onClick={close}>{t('nav.weightLoss')}</NavLink></li>
          <li><NavLink to="/aesthetics" viewTransition className={navLinkClass('nav__overlay-link')} onClick={close}>{t('nav.aesthetics')}</NavLink></li>
          {banner && <li><NavLink to="/services/hormone-vitamin-therapy" viewTransition className={navLinkClass('nav__overlay-link')} onClick={close}>{t('nav.hormones')}</NavLink></li>}
          <li><NavLink to="/services/dot-exams" viewTransition className={navLinkClass('nav__overlay-link')} onClick={close}>{t('nav.dotExams')}</NavLink></li>
          <li><NavLink to="/contact" viewTransition className={navLinkClass('nav__overlay-link')} onClick={close}>{t('nav.contact')}</NavLink></li>
        </ul>
        <LanguageSwitcher variant="overlay" />
        <a href={ZANDA_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn btn--rose nav__overlay-book" onClick={close}>{t('nav.bookNow')}</a>
      </div>

      <div className="nav__inner">
        <Link to="/" viewTransition className="nav__logo">
          <img
            src="/images/refynme-logo-gold.png"
            alt="RefynMe Medical Aesthetics & Wellness"
            className="nav-logo-img"
            {...(banner && { width: 147, height: 52 })}
          />
          {banner && <span className="nav__tagline" aria-hidden="true">Medical Aesthetics &amp; Wellness</span>}
        </Link>
        <ul className="nav__links">
          <li><NavLink to="/about" viewTransition className={navLinkClass('nav__link')}>{t('nav.about')}</NavLink></li>
          {banner ? <ServicesMenu /> : <li><NavLink to="/services" end viewTransition className={navLinkClass('nav__link')}>{t('nav.services')}</NavLink></li>}
          <li><NavLink to="/weight-loss" viewTransition className={navLinkClass('nav__link')}>{t('nav.weightLoss')}</NavLink></li>
          <li><NavLink to="/aesthetics" viewTransition className={navLinkClass('nav__link')}>{t('nav.aesthetics')}</NavLink></li>
          {banner && <li className="nav__item--wide"><NavLink to="/services/hormone-vitamin-therapy" viewTransition className={navLinkClass('nav__link')}>{t('nav.hormones')}</NavLink></li>}
          <li><NavLink to="/services/dot-exams" viewTransition className={navLinkClass('nav__link')}>{t('nav.dotExams')}</NavLink></li>
          <li><NavLink to="/contact" viewTransition className={navLinkClass('nav__link')}>{t('nav.contact')}</NavLink></li>
        </ul>
        <LanguageSwitcher />
        <a href={ZANDA_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn btn--rose btn--sm nav__book-desktop">{t('nav.bookNow')}</a>
        {banner && <a href={ZANDA_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn btn--rose nav__book-mobile">{t('nav.bookNow')}</a>}
        <button
          ref={hamburgerRef}
          className="nav__hamburger"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
          aria-expanded={menuOpen}
          aria-controls="nav-overlay-menu"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>
    </nav>
  )
}
