import './gold-lines.css'

/* Decorative gold threads. Lines only, no text; hidden from screen readers. */
export function Thread({ flip }) {
  return (
    <svg className={`wl-thread${flip ? ' wl-thread--flip' : ''}`} viewBox="0 0 280 44" fill="none" aria-hidden="true" focusable="false">
      <path pathLength="1" d="M2 26 C 58 4, 112 40, 170 22 S 246 10, 278 20" />
      <path pathLength="1" d="M18 32 C 70 14, 118 42, 176 28 S 240 18, 270 26" />
    </svg>
  )
}
export function Sweep({ flip }) {
  return (
    <svg className={`wl-sweep${flip ? ' wl-sweep--flip' : ''}`} viewBox="0 0 600 300" fill="none" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
        <path key={k} pathLength="1" style={{ '--i': k }} d={`M-4 ${96 + k * 26} C 190 ${112 + k * 24}, 400 ${262 + k * 5}, 604 ${297 - k * 0.6}`} />
      ))}
    </svg>
  )
}
