'use client'

import { useEffect, useRef } from 'react'
import { motion, useReducedMotion, useSpring } from 'framer-motion'

export function Experience({ children }) {
  const root = useRef(null)

  useEffect(() => {
    const node = root.current
    let dispose
    let cancelled = false

    async function start() {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'), import('gsap/dist/ScrollTrigger'),
      ])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      const media = gsap.matchMedia()

      media.add('(prefers-reduced-motion: no-preference)', (context) => {
        const hero = node.querySelector('.hero')
        if (hero) {
          const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })
          intro.fromTo('.intro-signal', { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.42 }, 0)
            .to('.intro-signal', { autoAlpha: 0, duration: 0.18 }, 0.42)
            .from('[data-hero-letter]', { yPercent: 88, opacity: 0, duration: 0.63, stagger: 0.021, clearProps: 'transform,opacity' }, 0.03)
            .from('[data-hero-enter]', { y: 12, opacity: 0, duration: 0.45, stagger: 0.075, clearProps: 'transform,opacity' }, 0.18)

          gsap.to('.hero-atmosphere', { y: 86, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
        }

        gsap.utils.toArray('[data-reveal-text]', node).forEach((heading) => {
          gsap.fromTo(heading, { clipPath: 'inset(100% -4% -8% -4%)', y: 17 }, {
            clipPath: 'inset(-8% -4% -8% -4%)', y: 0,
            duration: 0.68, ease: 'power3.out', immediateRender: false,
            clearProps: 'clipPath,transform',
            scrollTrigger: { trigger: heading, start: 'top 91%', once: true },
          })
        })

        context.add('staggerIn', (items) => {
          gsap.from(items, { y: 14, opacity: 0.58, duration: 0.56, ease: 'power2.out', stagger: 0.075, clearProps: 'transform,opacity' })
        })
        ScrollTrigger.batch(gsap.utils.toArray('[data-reveal]', node), {
          start: 'top 94%', once: true, interval: 0.08, batchMax: 5, onEnter: context.staggerIn,
        })

        const gallery = node.querySelector('.project-gallery')
        if (!gallery) return
        let galleryHeight = gallery.offsetHeight
        const observer = new ResizeObserver(() => {
          const height = gallery.offsetHeight
          if (height === galleryHeight) return
          galleryHeight = height
          ScrollTrigger.refresh(true)
        })
        observer.observe(gallery)
        return () => observer.disconnect()
      }, node)

      media.add('(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const cursor = node.querySelector('.portfolio-cursor')
        const moveX = gsap.quickTo(cursor, 'x', { duration: 0.23, ease: 'power3' })
        const moveY = gsap.quickTo(cursor, 'y', { duration: 0.23, ease: 'power3' })
        const move = (event) => {
          if (event.pointerType !== 'mouse') return
          moveX(event.clientX)
          moveY(event.clientY)
          cursor.dataset.visible = 'true'
          cursor.dataset.active = String(Boolean(event.target instanceof Element && event.target.closest('a, button, summary')))
        }
        const hide = () => { cursor.dataset.visible = 'false' }
        window.addEventListener('pointermove', move, { passive: true })
        window.addEventListener('blur', hide)
        document.documentElement.addEventListener('pointerleave', hide)
        return () => {
          window.removeEventListener('pointermove', move)
          window.removeEventListener('blur', hide)
          document.documentElement.removeEventListener('pointerleave', hide)
          hide()
        }
      }, node)
      dispose = () => media.revert()
    }

    start().catch(() => {})
    return () => {
      cancelled = true
      dispose?.()
    }
  }, [])

  return <div ref={root}><div className="intro-signal" aria-hidden="true" /><div className="portfolio-cursor" aria-hidden="true"><span /></div>{children}</div>
}

export function MagneticLink({ children, ...props }) {
  const reduced = useReducedMotion()
  const horizontal = useSpring(0, { stiffness: 230, damping: 18 })
  const vertical = useSpring(0, { stiffness: 230, damping: 18 })

  useEffect(() => {
    if (!reduced) return
    horizontal.jump(0)
    vertical.jump(0)
  }, [horizontal, reduced, vertical])

  function handleMove(event) {
    if (reduced || event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    horizontal.set((event.clientX - bounds.left - bounds.width / 2) * 0.1)
    vertical.set((event.clientY - bounds.top - bounds.height / 2) * 0.16)
  }

  function reset() {
    horizontal.set(0)
    vertical.set(0)
  }

  return <motion.a {...props} style={{ x: horizontal, y: vertical }} onPointerMove={handleMove} onPointerLeave={reset} onBlur={reset}>{children}</motion.a>
}