import { useEffect } from 'react'

/** Global scroll-reveal: har bir [data-reveal] elementni ko'rinishga chiqqanda faollashtiradi. */
export function useReveal() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'))
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )

    // Bo'limlar statik — bir marta kuzatamiz (MutationObserver kerak emas)
    document
      .querySelectorAll('[data-reveal]:not(.is-visible)')
      .forEach((el) => io.observe(el))

    return () => io.disconnect()
  }, [])
}

export function usePrefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
