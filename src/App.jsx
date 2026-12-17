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
      <a href={ZANDA_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="banner__cta">{t('home.banner.cta')}</a>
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
    // grow each shard 4% about its centre so neighbours overlap (no seams)
    const poly = tri.map(([px, py]) => `${(cx + (px - cx) * 1.04).toFixed(2)}% ${(cy + (py - cy) * 1.04).toFixed(2)}%`).join(',')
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

/* ── PARTICLE CAPTION (2026-12-10) ───────────────────────────────────
   "Board-Certified / Nurse Practitioner" under the R mark. The two lines
   are real DOM text (always there for screen readers). On load, once the
   R has assembled, gold/cream particles drift in from a loose scatter and
   settle into the exact shapes of the two lines (the rendered text is
   sampled on an offscreen canvas), then crossfade to the crisp DOM text.
   Desktop hover: the particles return, part gently around the cursor,
   reform, and crossfade back. One 2D canvas the size of the caption
   (aria-hidden, pointer-events none); the loop stops when settled and
   while the hero is off screen. Reduced motion: no particles at all.
   data-pc on the wrapper: wait → run → done (CSS does the crossfade). */
const PC_PAD = 48
const HERO_PARTICLES = false                    // set true to bring the particle caption back
function ParticleCaption({ title, sub, start, paused }) {
  const boxRef = useRef(null)
  const canvasRef = useRef(null)
  const api = useRef({ paused, begin: null, resume: null })

  useEffect(() => {
    const el = boxRef.current, canvas = canvasRef.current
    const done = () => { el.dataset.pc = 'done' }
    const ctx = canvas.getContext('2d')
    // 2026-12-12 (design review, owner-approved): the particle build-in is
    // switched off for a calmer hero — the caption shows as crisp text.
    if (!HERO_PARTICLES || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return }
    const A = api.current
    let parts = [], raf = 0, mode = 'idle', t = 0, last = 0, dead = false, pointer = null, calm = 0, dpr = 1

    // rebuild the particle targets from the text exactly as it is drawn now
    const sample = () => {
      const r = el.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.ceil(r.width + PC_PAD * 2), h = Math.ceil(r.height + PC_PAD * 2)
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      const off = document.createElement('canvas')
      off.width = canvas.width; off.height = canvas.height
      const o = off.getContext('2d', { willReadFrequently: true })
      if (!o) return false
      o.scale(dpr, dpr)
      const lines = [...el.querySelectorAll('span')].map((span) => {
        const cs = getComputedStyle(span), rg = document.createRange()
        rg.selectNodeContents(span)
        const tr = rg.getBoundingClientRect()
        const text = cs.textTransform === 'uppercase' ? span.textContent.toUpperCase() : span.textContent
        o.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
        o.textBaseline = 'alphabetic'
        const m = o.measureText(text), asc = m.fontBoundingBoxAscent ?? m.actualBoundingBoxAscent, desc = m.fontBoundingBoxDescent ?? m.actualBoundingBoxDescent
        const y = tr.top - r.top + PC_PAD + (tr.height - (asc + desc)) / 2 + asc
        let x = tr.left - r.left + PC_PAD
        const gap = parseFloat(cs.letterSpacing) || 0
        for (const ch of text) { o.fillText(ch, x, y); x += o.measureText(ch).width + gap }
        return { bottom: (tr.bottom - r.top + PC_PAD) * dpr, color: cs.getPropertyValue('--pc').trim() || cs.color }   // --pc: particle colour, when it differs from the text
      })
      const data = o.getImageData(0, 0, off.width, off.height).data, hits = []
      const step = Math.max(1, Math.round(dpr))
      for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) if (data[(y * off.width + x) * 4 + 3] > 120) hits.push(x, y)
      const max = window.innerWidth <= 900 ? 600 : 1500, n = Math.min(max, hits.length / 2)
      if (!n) return false
      parts = []
      for (let i = 0; i < n; i++) {
        const k = Math.floor((i * (hits.length / 2)) / n) * 2, tx = hits[k], ty = hits[k + 1]
        const ang = Math.random() * 6.283, far = (12 + Math.random() * 34) * dpr   // loose scatter, kept inside the canvas
        parts.push({ tx, ty, sx: tx + Math.cos(ang) * far, sy: ty + Math.sin(ang) * far, x: tx, y: ty, vx: 0, vy: 0,
          delay: Math.random() * 0.45, dur: 0.85 + Math.random() * 0.5, c: ty <= lines[0].bottom ? lines[0].color : lines[lines.length - 1].color })
      }
      return true
    }
    const paint = (alphaOf) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const sz = 1.5 * dpr
      for (const p of parts) { ctx.globalAlpha = alphaOf(p); ctx.fillStyle = p.c; ctx.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz) }
      ctx.globalAlpha = 1
    }
    const finish = () => { mode = 'idle'; raf = 0; done() }
    const frame = (now) => {
      raf = 0
      if (dead || mode === 'idle') return
      if (A.paused) { last = 0; return }               // off screen: hold; resume() restarts the loop
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016
      last = now; t += dt
      if (mode === 'in') {
        let settled = true
        for (const p of parts) {
          const u = Math.min(1, Math.max(0, (t - p.delay) / p.dur)), e = 1 - Math.pow(1 - u, 3)
          p.x = p.sx + (p.tx - p.sx) * e; p.y = p.sy + (p.ty - p.sy) * e; p.a = u
          if (u < 1) settled = false
        }
        paint((p) => Math.min(1, p.a * 1.6))
        if (settled && t > 1.5) return finish()        // ~1.3–1.8s in all; CSS crossfades to the DOM text
      } else {
        // hover: particles part around the cursor, then spring home
        let moving = false
        for (const p of parts) {
          if (pointer) { const dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy, R = 46 * dpr
            if (d2 < R * R) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) * 900 * dpr; p.vx += (dx / d) * f * dt; p.vy += (dy / d) * f * dt } }
          p.vx += (p.tx - p.x) * 26 * dt; p.vy += (p.ty - p.y) * 26 * dt
          p.vx *= 0.9; p.vy *= 0.9
          p.x += p.vx * dt * 8; p.y += p.vy * dt * 8
          if (Math.abs(p.x - p.tx) > 0.6 || Math.abs(p.y - p.ty) > 0.6) moving = true
        }
        paint(() => 1)
        calm = pointer || moving ? 0 : calm + dt
        if (calm > 0.35) return finish()
      }
      raf = requestAnimationFrame(frame)
    }
    const run = (m) => {
      if (dead || !sample()) return done()
      mode = m; t = 0; last = 0; calm = 0
      if (m === 'hover') for (const p of parts) { p.x = p.tx; p.y = p.ty }
      el.dataset.pc = 'run'
      if (!raf) raf = requestAnimationFrame(frame)
    }
    A.begin = () => { if (el.dataset.pc === 'wait') (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => run('in')) }
    A.resume = () => { if (mode !== 'idle' && !raf) raf = requestAnimationFrame(frame) }

    // desktop hover only
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const onMove = (e) => {
      if (el.dataset.pc === 'wait' || mode === 'in') return
      const r = canvas.getBoundingClientRect()
      pointer = { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr }
      if (mode === 'idle') run('hover')
    }
    const onLeave = () => { pointer = null }
    if (canHover) { el.addEventListener('pointermove', onMove); el.addEventListener('pointerleave', onLeave) }
    // if the caption's size changes mid-flight, just show the real text
    const ro = new ResizeObserver(() => { if (mode !== 'idle') { if (raf) cancelAnimationFrame(raf); finish() } })
    ro.observe(el)
    return () => {
      dead = true; A.begin = null; A.resume = null
      if (raf) cancelAnimationFrame(raf)
      ro.disconnect()
      el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  // start once the R mark has finished assembling (its shards' own timing)
  useEffect(() => {
    if (!start) return
    // each shard's own delay + duration (read from the DOM, not re-tuned here)
    const secs = (v) => Math.max(0, ...String(v).split(',').map((x) => (x.trim().endsWith('ms') ? parseFloat(x) / 1000 : parseFloat(x)) || 0))
    const shards = [...document.querySelectorAll('.hero__shard')]
    const wait = shards.reduce((mx, sh) => { const cs = getComputedStyle(sh); return Math.max(mx, secs(cs.animationDelay) + secs(cs.animationDuration)) }, 0)
    const id = setTimeout(() => api.current.begin && api.current.begin(), Math.max(wait, 0.2) * 1000 + 60)
    return () => clearTimeout(id)
  }, [start])

  useEffect(() => {
    api.current.paused = paused
    if (!paused && api.current.resume) api.current.resume()
  }, [paused])

  return (
    <div className="hero__monogram-cred hero__cap" ref={boxRef} data-pc="wait">
      <span className="hero__monogram-cred-title">{title}</span>
      <span className="hero__monogram-cred-sub">{sub}</span>
      <canvas ref={canvasRef} className="hero__cred-particles" aria-hidden="true" />
    </div>
  )
}

/* ── HERO STAGE (2026-12-10) ─────────────────────────────────────────
   The waterfall is a full-bleed layer behind the hero's right side. Its
   left boundary is a soft organic diagonal measured from the copy: it
   starts level with the first headline line just past the text column,
   passes right of the paragraph and below both buttons, and runs down to
   the hero floor. The edge is drawn as a blurred SVG path used as the CSS
   mask of .hero__stage-photo, so the still photo AND the WebGL canvas are
   shaped by the same mask (WebGL on / off / reduced motion all match).
   Re-laid out on resize, font load and copy changes (ResizeObserver). */
const PHOTO_W = 3840, PHOTO_H = 2323           // waterfall-v2 aspect (the full original; same in HeroFalls.jsx)
const FALL_TOP = 0.04                           // photo v shown at the stage top (keeps the lip in)
/* The main water column, measured in the photo itself (u = centre of the
   bright water at each height v). The R mark is placed and sized from
   these, through the same crop numbers that position the photo — so the
   mark cannot drift off the water when the crop changes. */
const FALL_LINE = [[0.1, 0.8], [0.2, 0.775], [0.3, 0.757], [0.33, 0.743], [0.45, 0.7275], [0.6, 0.7085], [0.74, 0.694], [0.8, 0.665]]
const FALL_LIP = 0.085, FALL_SPLASH = 0.76      // the drop: top lip → where it breaks into spray
const LOGO_OF_DROP = 0.5                        // desktop: R mark height as a share of the drop (steps down to fit its gap)
const FALLS_AT = 0.72                           // desktop: where the falls sit across the visible photo (0 = diagonal edge, 1 = right edge)
const LOGO_OF_DROP_STACKED = 0.37               // phones: the mark sits on the falls, so it stays smaller
const FALL_HALF = (v) => 0.04 + Math.max(0, v - 0.66) * 0.35   // half-width of the water (photo u), wider toward the splash
const ORBIT_HALF = 174                          // px at scale 1: orbit radius 160 (+ perspective) + half a letter
const RIDGE_V = (u) => 0.07 + (0.82 - u) * 0.89 // the cliff-top line left of the fall: sky is above it (smaller v)
const fallU = (v) => {
  const L = FALL_LINE
  if (v <= L[0][0]) return L[0][1]
  for (let i = 1; i < L.length; i++) if (v <= L[i][0]) return L[i - 1][1] + ((v - L[i - 1][0]) / (L[i][0] - L[i - 1][0])) * (L[i][1] - L[i - 1][1])
  return L[L.length - 1][1]
}
const FOG_WALL = 200                           // px, width of the vertical fog wall (.hero__fog-wall)
const EDGE_BLUR = 18                            // px, mask softness (σ); text clearance is 3σ

/* smooth closed path through pts, with a small deterministic wobble on
   each side so no stretch of the edge reads as a straight line */
function organicPath(pts) {
  const out = []
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length]
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1
    out.push(a)
    if (a.wobble === false || b.wobble === false) return
    const n = Math.max(1, Math.round(len / 140))
    for (let k = 1; k <= n; k++) {
      const t = k / (n + 1), amp = 9 * Math.sin(i * 2.1 + k * 1.7)
      out.push({ x: a.x + dx * t - (dy / len) * amp, y: a.y + dy * t + (dx / len) * amp })
    }
  })
  const P = (i) => out[(i + out.length) % out.length]
  let d = `M${P(0).x.toFixed(1)} ${P(0).y.toFixed(1)}`
  for (let i = 0; i < out.length; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2)
    d += `C${(p1.x + (p2.x - p0.x) / 6).toFixed(1)} ${(p1.y + (p2.y - p0.y) / 6).toFixed(1)} ${(p2.x - (p3.x - p1.x) / 6).toFixed(1)} ${(p2.y - (p3.y - p1.y) / 6).toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return d + 'Z'
}

function layoutHeroStage(stage) {
  const S = stage.getBoundingClientRect()
  const W = S.width, H = S.height
  if (!W || !H) return
  const wrap = stage.parentElement
  const rel = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - S.left, y: r.top - S.top, r: r.right - S.left, b: r.bottom - S.top } }
  const left = rel(wrap.querySelector('.hero__left')), right = rel(wrap.querySelector('.hero__right'))
  const photo = stage.querySelector('.hero__stage-photo'), still = stage.querySelector('.hero__falls-img')
  const frame = stage.querySelector('.hero__monogram')
  const BAND = 120                              // the hero's cream band (.hero-wrapper::after) — exactly as on main
  const heroEl = wrap.querySelector('.hero')
  const C3 = EDGE_BLUR * 3, far = C3 * 2
  const stacked = right.y > left.b - 2          // single-column layout (≤900px)
  let box, poly, fog = null

  if (!stacked) {
    const head = rel(wrap.querySelector('.hero__heading'))
    const sub = rel(wrap.querySelector('.hero__sub'))
    const btns = [...wrap.querySelectorAll('.hero__btns .btn')].map(rel)
    // service line (top) and the location note (under the buttons) count
    // as copy too: the wall stays clear of them and the fog stops under them
    const svc = rel(wrap.querySelector('.hero__services'))
    const note = rel(wrap.querySelector('.hero__note'))
    const bR = Math.max(...btns.map((b) => b.r), note.r), bB = Math.max(...btns.map((b) => b.b), note.b)
    // Short windows leave only the hero's 96px bottom padding under the
    // buttons — less than the 120px band. The band is never touched: the
    // hero gets extra bottom space instead (126px), only when needed.
    const padded = heroEl.dataset.pad === '1'
    const needPad = H - bB - (padded ? 30 : 0) < BAND + 6
    if (needPad !== padded) {
      heroEl.dataset.pad = needPad ? '1' : ''
      heroEl.style.paddingBottom = needPad ? `${BAND + 6}px` : ''
    }
    // fog bank (on top of the band): where it may rise, in wrapper terms —
    // full height only right of the buttons; left of that it stops under them
    wrap.style.setProperty('--bank-x', `${(bR + 30).toFixed(0)}px`)
    wrap.style.setProperty('--bank-h', `${Math.max(60, H - bB - 4).toFixed(0)}px`)
    // Fog wall (2026-12-12, owner request): the photo's left edge is a
    // STRAIGHT vertical line at X, hidden under a straight cream fog wall
    // (.hero__fog-wall, same fade as the cream band at the floor). X sits
    // one half-wall clear of the widest line of copy, so the wall never
    // runs behind text or buttons.
    const X = Math.max(head.r, sub.r, bR, svc.r) + FOG_WALL / 2 + 16
    const topR = C3 + 4
    const A = { x: X, y: topR, wobble: false }                          // top of the wall
    const B = { x: X, y: sub.b, wobble: false }
    const C = { x: X, y: bB + C3 + 8, wobble: false }
    const bx = Math.max(0, X - 220)
    box = { x: bx, y: 0, w: W - bx, h: H }
    const D = { x: X, y: H + C3, wobble: false }                        // down to the hero floor
    stage.style.setProperty('--wall-x', `${X.toFixed(0)}px`)
    // corners sit far off screen so the smoothing can't bow the edge back
    // into view (a bowed corner would cut a straight line at the nav)
    poly = [A, { x: (A.x + W) / 2, y: topR, wobble: false }, { x: W + far, y: topR, wobble: false },
      { x: W + 4 * far, y: topR, wobble: false }, { x: W + 4 * far, y: H + 4 * far, wobble: false },
      { x: D.x, y: H + 4 * far, wobble: false }, D, C, B]
    fog = { bx: B.x, by: B.y, cx: C.x, cy: C.y }
  } else {
    const y0 = Math.max(0, right.y - 60)
    box = { x: 0, y: y0, w: W, h: H - y0 }
    const top = y0 + C3 + 30
    stage.style.setProperty('--top-cut', `${(top + 8 - y0).toFixed(0)}px`)
    // Phones (owner 2026-12-12): the photo's top edge is a STRAIGHT line
    // (was a gentle wave), cut crisp by the clip-path in App.css.
    const ty = top + 8
    poly = [{ x: -4 * far, y: ty, wobble: false }, { x: -far, y: ty, wobble: false }, { x: W * 0.3, y: ty, wobble: false },
      { x: W * 0.7, y: ty, wobble: false }, { x: W + far, y: ty, wobble: false }, { x: W + 4 * far, y: ty, wobble: false },
      { x: W + 4 * far, y: H + 4 * far, wobble: false }, { x: -4 * far, y: H + 4 * far, wobble: false }]
  }

  // object-fit: cover — show the fall's lip at the top, then centre the
  // fall horizontally in the visible area as far as the crop allows
  const s = Math.max(box.w / PHOTO_W, box.h / PHOTO_H), dw = PHOTO_W * s, dh = PHOTO_H * s
  const visX0 = stacked ? 0 : (poly[0].x + poly[poly.length - 1].x) / 2
  const offY = Math.min(0, Math.max(box.h - dh, (stacked ? (poly[2].y - box.y) : 0) - FALL_TOP * dh))
  const band = H - BAND
  if (stacked) {
    if (heroEl.dataset.pad === '1') { heroEl.dataset.pad = ''; heroEl.style.paddingBottom = '' }
    wrap.style.removeProperty('--bank-x'); wrap.style.removeProperty('--bank-h')
    stage.style.removeProperty('--wall-x')
  }
  // The falls' drop on screen (lip → splash, inside the photo and above the
  // cream band). The photo crop is still centred on it, as before.
  const yOf = (v) => box.y + offY + v * dh
  const vOf = (y) => (y - box.y - offY) / dh
  const dropTop = Math.max(yOf(FALL_LIP), box.y), dropBot = Math.max(dropTop + 1, Math.min(yOf(FALL_SPLASH), band))
  const dropMid = (dropTop + dropBot) / 2
  // desktop: the falls sit right of centre (FALLS_AT across the visible area)
  // so the meadow to their left is open for the mark; phones: centred
  const want = visX0 + (W - visX0) * (stacked ? 0.5 : FALLS_AT) - box.x - fallU(vOf(dropMid)) * dw
  const offX = Math.min(0, Math.max(box.w - dw, want))
  const xOf = (u) => box.x + offX + u * dw
  const mark = frame.querySelector('.hero__shatter')
  const markH = mark.offsetHeight || 1
  const cred = wrap.querySelector('.hero__cap')
  const markW = mark.offsetWidth || 1
  const title = cred.querySelector('.hero__monogram-cred-title')
  const groupHalf = Math.max(ORBIT_HALF, frame.offsetWidth * 0.39)   // widest point of the group at scale 1 (orbit / ring)
  const drop = dropBot - dropTop
  let rScale, Rx, Ry, capK = 1
  if (!stacked) {
    // Desktop: the mark group sits LEFT of the falls, over the open
    // meadow/sky between the soft diagonal edge and the water — nothing
    // covers the water column. Both limits come from the same numbers that
    // place the photo (mask polygon + crop), so it cannot drift. The solid
    // R and the caption must fit that gap (10px spare each side); the
    // orbiting letters and the faint ring may run over the edge of the
    // water, but never back over the copy. Starts at LOGO_OF_DROP of the
    // drop and steps down only if the R itself would not fit.
    const side = [poly[0], poly[poly.length - 1], poly[poly.length - 2], poly[poly.length - 3]]   // the diagonal edge, top → bottom
    const edgeX = (y) => {
      if (y <= side[0].y) return side[0].x
      for (let i = 1; i < side.length; i++) if (y <= side[i].y) return side[i - 1].x + ((y - side[i - 1].y) / (side[i].y - side[i - 1].y)) * (side[i].x - side[i - 1].x)
      return side[side.length - 1].x
    }
    const capH = cred.offsetHeight / (parseFloat(cred.dataset.k) || 1)   // caption height at full size
    rScale = (drop * LOGO_OF_DROP) / markH
    for (let pass = 0; pass < 4; pass++) {
      const blockH = markH * rScale + 14 + capH * capK
      const yT = dropMid - blockH / 2, yB = dropMid + blockH / 2
      let xL = 0, xR = W
      for (let k = 0; k <= 8; k++) {
        const y = yT + ((yB - yT) * k) / 8
        xL = Math.max(xL, edgeX(y) + FOG_WALL / 2 + 12)                 // clear of the fog wall
        xR = Math.min(xR, xOf(fallU(vOf(y)) - FALL_HALF(vOf(y))))       // clear of the water
      }
      rScale = Math.min((drop * LOGO_OF_DROP) / markH, Math.max(0.3, (xR - xL - 20) / markW),
        ((xL + xR) / 2 - (xL - 2 * C3 + 20)) / groupHalf)   // …and the orbit stays 20px off the copy
      capK = Math.max(0.55, Math.min(1, (xR - xL - 8) / ((title.offsetWidth || 1) / (parseFloat(cred.dataset.k) || 1))))
      Rx = (xL + xR) / 2
      Ry = yT + (markH * rScale) / 2
    }
  } else {
    // Phones/tablets (stacked): no room beside the falls — the group stays
    // centred on the drop, and must fit on screen with 16px to spare.
    Ry = dropMid
    Rx = xOf(fallU(vOf(dropMid)))
    rScale = Math.min((drop * LOGO_OF_DROP_STACKED) / markH, (Math.min(Rx, W - Rx) - 16) / groupHalf)
  }
  // Caption (its own layer above the fog, in wrapper terms = stage + its
  // top offset). Desktop: directly under the mark. Phones: off the water,
  // on the cream band at the hero floor, centred.
  cred.dataset.k = capK.toFixed(3)
  cred.style.setProperty('--cap-k', capK.toFixed(3))
  const stageTop = stage.offsetTop
  const capTop = stacked ? H - 14 - cred.offsetHeight : Ry + (markH / 2) * rScale + 14
  cred.style.left = `${(stacked ? W / 2 : Rx).toFixed(1)}px`
  cred.style.top = `${(capTop + stageTop).toFixed(1)}px`
  frame.style.setProperty('--r-scale', rScale.toFixed(4))
  const pct = (off, span) => (span ? (off / span) * 100 : 50).toFixed(2)

  const path = organicPath(poly.map((p) => ({ ...p, x: p.x - box.x, y: p.y - box.y })))
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(box.w)}" height="${Math.round(box.h)}" viewBox="0 0 ${box.w.toFixed(1)} ${box.h.toFixed(1)}"><filter id="f" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="${EDGE_BLUR}"/></filter><path d="${path}" fill="white" filter="url(#f)"/></svg>`
  const mask = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
  Object.assign(photo.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px`, webkitMaskImage: mask, maskImage: mask })
  still.style.objectPosition = `${pct(offX, box.w - dw)}% ${pct(offY, box.h - dh)}%`
  // srcset: tell the browser how wide the photo is really drawn (cover
  // makes it wider than its box), so it picks a file that is never
  // stretched. Screens count as at most 2x, to keep the download sensible;
  // phones are also capped at the 1920 file by the <picture> media sources.
  const dpr = window.devicePixelRatio || 1
  const sizes = `${Math.ceil((dw * Math.min(dpr, 2)) / dpr)}px`
  if (still.sizes !== sizes) {
    still.parentElement.querySelectorAll('source').forEach((source) => { source.sizes = sizes })
    still.sizes = sizes
  }
  frame.style.left = `${Rx}px`
  frame.style.top = `${Ry}px`

  // Birds: two lanes across the SKY of the photo, set in photo terms and
  // sent through the same crop, so they stay in the sky at every width —
  // above the cliff line, below the soft top edge, right of the copy, and
  // well clear of the R mark (which sits lower, on the fall).
  const edge = stacked ? poly.slice(1, 5) : poly.slice(0, 3)   // the soft top edge, left → right
  const topEdgeY = (x) => {
    if (x <= edge[0].x) return edge[0].y
    for (let i = 1; i < edge.length; i++) if (x <= edge[i].x) return edge[i - 1].y + ((x - edge[i - 1].x) / (edge[i].x - edge[i - 1].x)) * (edge[i].y - edge[i - 1].y)
    return edge[edge.length - 1].y
  }
  const skyV = (u) => (topEdgeY(xOf(u)) + (stacked ? 1 : 2) * EDGE_BLUR - box.y - offY) / dh   // highest visible sky at u
  const lane = (u, vWant) => (RIDGE_V(u) - skyV(u) >= 0.035 ? { x: xOf(u), y: yOf(Math.min(Math.max(vWant, skyV(u)), RIDGE_V(u) - 0.03)) } : null)
  const rightEnd = (u, vWant) => { for (; u > 0.55; u -= 0.01) { const p = lane(u, vWant); if (p) return p } return null }
  const uLeft = Math.max(0.47, ((stacked ? 0 : poly[0].x) + 30 - box.x - offX) / dw)
  const lanes = [
    [lane(uLeft, RIDGE_V(uLeft) - 0.1), rightEnd(0.7, 0.115)],                       // bird 1: left → right, climbing
    [rightEnd(0.68, 0.127), lane(uLeft + 0.02, RIDGE_V(uLeft + 0.02) - 0.15)],       // bird 2: right → left, a higher lane
  ]
  // …and never across the mark group: a lane that would is lifted to the top
  // of the visible sky; if it still would, that bird sits this width out
  // (the group here = the solid R with its caption below, and the band the
  // orbiting letters travel in; the faint ring line is not counted)
  const rX = (markW / 2) * rScale + 14, rUp = (markH / 2) * rScale + 14, oX = groupHalf * rScale + 14, oY = 70 * rScale
  const crosses = (p, q) => { for (let k = 0; k <= 20; k++) { const x = p.x + ((q.x - p.x) * k) / 20, y = p.y + ((q.y - p.y) * k) / 20
    if ((Math.abs(x - Rx) < rX && y > Ry - rUp) || (Math.abs(x - Rx) < oX && Math.abs(y - Ry) < oY)) return true } return false }
  const lift = (p) => (p ? { x: p.x, y: topEdgeY(p.x) + 1.1 * EDGE_BLUR + 4 } : p)   // just under the soft top edge
  lanes.forEach((ln, i) => {
    if (!ln[0] || !ln[1] || !crosses(ln[0], ln[1])) return
    const up = [lift(ln[0]), lift(ln[1])]
    lanes[i] = crosses(up[0], up[1]) ? [null, null] : up
  })
  stage.querySelectorAll('.hero__bird').forEach((bird, i) => {
    const [from, to] = lanes[i] || []
    const ok = from && to && Math.abs(to.x - from.x) > 50
    bird.style.display = ok ? '' : 'none'
    if (!ok) return
    bird.style.setProperty('--bx0', `${from.x.toFixed(1)}px`); bird.style.setProperty('--by0', `${from.y.toFixed(1)}px`)
    bird.style.setProperty('--bx1', `${to.x.toFixed(1)}px`); bird.style.setProperty('--by1', `${to.y.toFixed(1)}px`)
  })
  if (fog) {
    stage.style.setProperty('--fog-bx', `${fog.bx}px`); stage.style.setProperty('--fog-by', `${fog.by}px`)
    stage.style.setProperty('--fog-cx', `${fog.cx}px`); stage.style.setProperty('--fog-cy', `${fog.cy}px`)
  }
  stage.dataset.laid = stacked ? 'stacked' : 'split'
}

function Hero() {
  const { t } = useTranslation()
  const shatterRef = useRef(null)
  const stageRef = useRef(null)
  const [heroInView, setHeroInView] = useState(true)
  const [markIn, setMarkIn] = useState(false)   // the R mark has started assembling

  /* Off-screen pause: ONE observer for the whole hero. Out of view, the fog
     animations pause (data-paused → animation-play-state) and the WebGL
     loop stops (HeroFalls paused prop). */
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const io = new IntersectionObserver(([en]) => setHeroInView(en.isIntersecting), { rootMargin: '120px' })
    io.observe(stage)
    return () => io.disconnect()
  }, [])

  /* Lays out the full-bleed waterfall stage around the copy (see
     layoutHeroStage). Layout only — runs with or without motion/WebGL. */
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    let raf = 0
    const run = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; layoutHeroStage(stage) }) }
    layoutHeroStage(stage)
    const ro = new ResizeObserver(run)
    ro.observe(stage)
    const copy = stage.parentElement.querySelector('.hero__left')
    ro.observe(copy)
    // the copy fades up 32px on load (fadeUp) — measure again once each
    // piece has settled, so the edge is fitted to the final positions
    copy.addEventListener('animationend', run)
    if (document.fonts) document.fonts.ready.then(run)
    return () => { ro.disconnect(); copy.removeEventListener('animationend', run); if (raf) cancelAnimationFrame(raf) }
  }, [])

  /* Writes ONE CSS variable, --ex (0 → 1), from the mark's scroll position. Skipped
     under prefers-reduced-motion (the mark then simply stays assembled). */
  useEffect(() => {
    const el = shatterRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    /* Assemble when the mark first comes into view (on phones it sits
       below the fold), then explode as it travels up the screen. */
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { el.classList.add('is-in'); setMarkIn(true); io.disconnect() }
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
    <div className="hero-wrapper">
      <section className="hero">
        {/* LEFT — headline / sub / CTAs (original two-column layout) */}
        <div className="hero__left">
          <p className="hero__location hero__services">
            <span className="hero__location-line" aria-hidden="true" />
            <span>
              {t('home.hero.services').split(' · ').map((item, i, all) => (
                <Fragment key={item}>
                  <span className="hero__services-item">{item}{i < all.length - 1 ? ' ·' : ''}</span>{' '}
                </Fragment>
              ))}
            </span>
          </p>
          {/* ONE h1 (owner ruling 2026-12-16): the three lines are block spans
              with the same classes and delays; the {' '} keeps words apart in
              the page text crawlers and screen readers read. */}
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
            <a href={ZANDA_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn btn--rose">{t('home.hero.ctaPrimary')}</a>
            <Link to="/services" viewTransition className="btn btn--outline-cream">{t('home.hero.ctaSecondary')}</Link>
          </div>
          <div className="hero__note" style={{ animationDelay: '0.8s' }}>
            <p className="hero__led">
              {t('home.hero.ledBy')}{' '}
              {/* provider name is never translated (never-extract rule) */}
              <Link to="/about" viewTransition className="hero__led-name">Mydwine Pierre Louis, NP</Link>
            </p>
            <p>{t('home.hero.note')}</p>
          </div>
        </div>

        {/* RIGHT — kept as the grid's right column; the waterfall itself is
            the full-bleed stage below (2026-12-10) */}
        <div className="hero__right" aria-hidden="true" />
      </section>

      {/* Waterfall stage (2026-12-10): full-bleed right side of the hero, behind
          the copy — photo + WebGL (masked by an organic diagonal), fog, and
          the exploded R mark centred on the fall. Laid out by layoutHeroStage. */}
      <div className="hero__stage" ref={stageRef} data-paused={heroInView ? undefined : ''}>
        <div className="hero__stage-photo" aria-hidden="true">
          <HeroFalls paused={!heroInView} />
        </div>
        {/* Fog wall (2026-12-12): the floor fog bank stood on end — a straight
            column of the same billowing cream puffs between the copy and the
            waterfall, top to floor. */}
        <div className="hero__fog-wall" aria-hidden="true">
          {['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'].map((n) => (
            <span key={n} className={`hero__fog-blob hero__wall-puff hero__wall-puff--${n}`} />
          ))}
        </div>
        <div className="hero__fog-top" aria-hidden="true" />
        <div className="hero__fog" aria-hidden="true">
          <span className="hero__fog-blob hero__fog-blob--f1" />
          <span className="hero__fog-blob hero__fog-blob--f2" />
          <span className="hero__fog-blob hero__fog-blob--f3" />
          <span className="hero__fog-blob hero__fog-blob--f4" />
          <span className="hero__fog-blob hero__fog-blob--f5" />
          <span className="hero__fog-blob hero__fog-blob--f6" />
        </div>
        <div className="hero__monogram" role="img" aria-label="RefynMe monogram">
          <div className="hero__monogram-ring" aria-hidden="true" />
          {/* Exploded view (2026-12-08): the R mark is drawn as SHARD_COUNT clipped
              copies of the SAME untouched SVG file. They fly in and assemble on
              load, and separate in 3D as the visitor scrolls (--ex). */}
          <div className="hero__shatter" ref={shatterRef} aria-hidden="true">
            {HERO_SHARDS.map((sh, i) => (
              <img key={i} src="/images/refynme-r-mark-v2.svg" alt="" className="hero__shard" style={sh} />
            ))}
          </div>
        </div>
      </div>

      {/* Fog bank (2026-12-10): dense fog rising out of the cream band, drawn ON
          TOP of it — heaviest under the waterfall, thinning to the left, and
          stopping under the buttons (--bank-x / --bank-h from layoutHeroStage). */}
      <div className="hero__bank" aria-hidden="true" data-paused={heroInView ? undefined : ''}>
        {['k1', 'k2', 'k3', 'k4', 'l1', 'l2'].map((n) => (
          <span key={n} className={`hero__fog-blob hero__bank-blob hero__bank-blob--${n}`} />
        ))}
      </div>

      {/* Caption (2026-12-11): its own layer above the band and the fog, so on
          phones it can sit ON the cream band. Placed by layoutHeroStage. */}
      <ParticleCaption title={t('home.hero.badgeTitle')} sub={t('home.hero.badgeSub')} start={markIn} paused={!heroInView} />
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
