'use client'

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

const TransitionContext = createContext(null)

export function RouteTransitions({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const active = useRef(null)

  useLayoutEffect(() => {
    const transaction = active.current
    if (transaction && pathname !== transaction.from) transaction.finish?.()
  }, [pathname])

  useEffect(() => () => {
    const transaction = active.current
    transaction?.finish?.()
    transaction?.transition?.skipTransition()
    transaction?.cleanup?.()
  }, [])

  const navigate = useCallback((href, link) => {
    if (typeof href !== 'string' || !href.startsWith('/') || href.includes('#') || href === pathname ||
        typeof document.startViewTransition !== 'function' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    // A rapid subsequent navigation should never be blocked by a pending animation.
    if (active.current) {
      active.current.finish?.()
      active.current.transition?.skipTransition()
      active.current.cleanup?.()
      return false
    }

    const root = document.documentElement
    const isDetail = /^\/projects\/[^/?]+\/?$/.test(href)
    const source = isDetail ? (link?.closest('.showcase-row,.project-item')?.querySelector('h3') || link?.closest('.next-case')?.querySelector('strong')) : null
    const transaction = { from:pathname, transition:null, finish:null, cleanup:null }
    active.current = transaction
    root.dataset.routeMotion = 'outgoing'
    if (source) {
      source.dataset.transitionTitle = 'source'
      root.dataset.routeShared = 'title'
    }
    const cleanup = () => {
      if (active.current !== transaction) return
      delete root.dataset.routeMotion
      delete root.dataset.routeShared
      if (source) delete source.dataset.transitionTitle
      active.current = null
    }
    transaction.cleanup = cleanup

    try {
      const transition = document.startViewTransition(() => new Promise((resolve) => {
        let done = false
        const timer = window.setTimeout(finish, 1400)
        function finish() {
          if (done) return
          done = true
          window.clearTimeout(timer)
          resolve()
        }
        transaction.finish = finish
        if (active.current !== transaction) { finish(); return }
        root.dataset.routeMotion = 'incoming'
        try { router.push(href) } catch { finish(); window.location.assign(href) }
      }))
      transaction.transition = transition
      transition.ready.catch(() => {})
      transition.updateCallbackDone.catch(() => {})
      transition.finished.catch(() => {}).finally(cleanup)
    } catch {
      cleanup()
      return false
    }
    return true
  }, [pathname, router])

  return <TransitionContext.Provider value={navigate}>{children}</TransitionContext.Provider>
}

export function ProjectTransitionLink({ href, children, ...props }) {
  const navigate = useContext(TransitionContext)
  const link = useRef(null)
  return <Link {...props} ref={link} href={href} onNavigate={(event) => { if (navigate?.(href,link.current)) event.preventDefault() }}>{children}</Link>
}
