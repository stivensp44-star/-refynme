/* eslint-disable react-refresh/only-export-components --
   appRoutes (a Route-element export, not a component) must live beside the
   page components per the approved 2026-10-16 router-conversion scope; the
   rule only guards dev-time Fast Refresh granularity, not production. */
import { useEffect } from 'react'
import { Route, Navigate } from 'react-router-dom'
import './App.css'
import Home from './home/Home'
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

/* The home page lives in src/home/ (Home.jsx + home.css, 2026-12-24).
   HOME_FAQ is re-exported for the build (scripts/prerender.mjs). */
export { HOME_FAQ } from './home/faq'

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
