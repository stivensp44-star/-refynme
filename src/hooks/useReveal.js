import { useEffect } from 'react'

/* Section entrances for the Espresso Gold pages. Everything is visible
   without JavaScript: the "start hidden" styles only apply once data-js is
   set here, and anything already on screen is marked as shown first. A fast
   scroll can never leave a section hidden above the reader. */
export default function useReveal(ref, selector) {
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return undefined
    const sections = el.querySelectorAll(selector)
    sections.forEach((s) => {
      if (s.getBoundingClientRect().top < window.innerHeight * 0.92) s.setAttribute('data-in', '')
    })
    el.setAttribute('data-js', '')
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      const line = window.innerHeight * 0.9
      sections.forEach((s) => {
        if (s.hasAttribute('data-in') || s.getBoundingClientRect().top > line) return
        s.setAttribute('data-in', '')
        io.unobserve(s)
      })
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' })
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [ref, selector])
}
