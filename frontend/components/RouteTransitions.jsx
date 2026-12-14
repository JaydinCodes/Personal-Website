'use client'

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

const TransitionContext = createContext(null)

export function RouteTransitions({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const pending = useRef(null)
  const busy = useRef(false)
  useLayoutEffect(() => { pending.current?.() }, [pathname])
  useEffect(() => () => pending.current?.(), [])

  const navigate = useCallback((href) => {
    if (typeof document.startViewTransition !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches || busy.current || href === pathname || href.includes('#')) return false
    busy.current = true
    let transition
    try {
      transition = document.startViewTransition(() => new Promise((resolve) => {
        const timer = window.setTimeout(finish, 1700)
        function finish() {
          window.clearTimeout(timer)
          pending.current = null
          resolve()
        }
        pending.current = finish
        try { router.push(href) } catch { finish(); window.location.assign(href) }
      }))
    } catch { busy.current = false; return false }
    transition.finished.catch(() => {}).finally(() => { busy.current = false })
    return true
  }, [pathname, router])

  return <TransitionContext.Provider value={navigate}>{children}</TransitionContext.Provider>
}

export function ProjectTransitionLink({ href, children, ...props }) {
  const navigate = useContext(TransitionContext)
  return <Link {...props} href={href} onNavigate={(event) => { if (navigate?.(href)) event.preventDefault() }}>{children}</Link>
}
