'use client'

import { useEffect, useRef } from 'react'
import { motion, useReducedMotion, useSpring } from 'framer-motion'

// These profiles animate the existing artwork, never substitute simulated app screenshots.
const showcaseMotion = {
  kit: { mask:'inset(0 100% 0 0 round 8px)', x:-20, y:0, depth:18, duration:.72 },
  coffee: { mask:'inset(100% 0 0 0 round 8px)', x:0, y:24, depth:16, duration:.68 },
  lacquer: { mask:'inset(0 0 100% 0 round 8px)', x:0, y:-18, depth:16, duration:.68 },
  vision: { mask:'inset(0 100% 0 0 round 8px)', x:-20, y:0, depth:18, duration:.72 },
  market: { mask:'inset(100% 0 0 0 round 8px)', x:0, y:26, depth:20, duration:.68 },
  education: { mask:'inset(0 0 100% 0 round 8px)', x:0, y:-16, depth:15, duration:.66 },
  risk: { mask:'inset(0 50% 0 50% round 8px)', x:0, y:16, depth:19, duration:.7 },
  analytics: { mask:'inset(0 0 0 100% round 8px)', x:22, y:0, depth:16, duration:.68 },
}
const fullMask = 'inset(0 0 0 0 round 8px)'

export function Experience({ children, lightweight = false }) {
  const root = useRef(null)

  useEffect(() => {
    const node = root.current
    let dispose
    let cancelled = false
    let started = false
    const preference = window.matchMedia('(prefers-reduced-motion: no-preference)')

    // The archive has no scroll-choreographed sections; it needs only a progress
    // indicator. Its own diagram visibility and filter animations are independent.
    if (lightweight) {
      const progress = node.querySelector('.reading-progress')
      let frame = 0
      const paint = () => {
        frame = 0
        const limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        const value = preference.matches ? Math.min(1, Math.max(0, window.scrollY / limit)) : 0
        if (progress) progress.style.transform = 'scaleX(' + value + ')'
      }
      const queue = () => { if (!frame) frame = requestAnimationFrame(paint) }
      const changePreference = () => {
        node.dataset.motionEngine = preference.matches ? 'native' : 'reduced'
        queue()
      }
      const observer = new ResizeObserver(queue)
      observer.observe(node)
      window.addEventListener('scroll', queue, {passive:true})
      window.addEventListener('resize', queue, {passive:true})
      preference.addEventListener('change',changePreference)
      changePreference()
      return () => {
        observer.disconnect()
        cancelAnimationFrame(frame)
        window.removeEventListener('scroll',queue)
        window.removeEventListener('resize',queue)
        preference.removeEventListener('change',changePreference)
      }
    }

    async function start() {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'), import('gsap/dist/ScrollTrigger'),
      ])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      const media = gsap.matchMedia()
      dispose = () => media.revert()

      // Native scrolling: animations observe scroll; no wheel interception or scroll proxy.
      media.add('(prefers-reduced-motion: no-preference)', (context) => {
        const progress = node.querySelector('.reading-progress')
        gsap.fromTo(progress, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2, invalidateOnRefresh: true } })
        const hero = node.querySelector('.hero')
        if (hero && window.innerWidth > 760) {
          // CSS owns the first-paint entrance, so a slow or failed JS chunk cannot hide it.
          // GSAP owns only the scroll-driven transforms on separate elements.
          gsap.to(hero.querySelector('.hero-stage'), { yPercent: 12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
        } else if (!hero && document.documentElement.dataset.routeMotion !== 'incoming') {
          gsap.fromTo(node.querySelectorAll('.detail-intro > *'), { opacity: 0.65, y: 20 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.09, ease: 'power3.out', clearProps: 'transform,opacity' })
        }

        gsap.utils.toArray('[data-reveal-text]', node).forEach((heading) => {
          gsap.fromTo(heading, { clipPath: 'inset(100% -4% -8% -4%)', y: 42 }, {
            clipPath: 'inset(-8% -4% -8% -4%)', y: 0,
            duration: 0.86, ease: 'power3.out', immediateRender: false,
            clearProps: 'clipPath,transform',
            scrollTrigger: { trigger: heading, start: 'top 91%', once: true },
          })
        })

        context.add('staggerIn', (items) => {
          gsap.from(items, { y: 28, opacity: 0.58, duration: 0.72, ease: 'power2.out', stagger: 0.075, clearProps: 'transform,opacity' })
        })
        ScrollTrigger.batch(gsap.utils.toArray('[data-reveal]', node), {
          start: 'top 94%', once: true, interval: 0.08, batchMax: 5, onEnter: context.staggerIn,
        })

        gsap.utils.toArray('[data-motion-panel]', node).forEach((panel) => {
          gsap.fromTo(panel, { y: 42, opacity: 0.72 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', immediateRender: false, clearProps: 'transform,opacity', scrollTrigger: { trigger: panel, start: 'top 95%', once: true } })
        })
        gsap.utils.toArray('[data-story-line]', node).forEach((line) => {
          gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: line.closest('section'), start: 'top 80%', end: 'bottom 45%', scrub: true } })
        })
        const laptops = gsap.utils.toArray('[data-laptop-frame]', node)
        laptops.forEach((frame) => {
          frame.dataset.gsapLid = 'true'
          const pose = frame.querySelector('[data-laptop-pose]')
          const lid = frame.querySelector('[data-laptop-lid]')
          const wake = frame.querySelector('[data-laptop-wake]')
          const opening = gsap.timeline({
            scrollTrigger: {
              trigger: frame,
              start: 'top 98%',
              end: 'top 34%',
              scrub: 0.85,
              invalidateOnRefresh: true,
            },
          })
          if (pose) {
            opening.fromTo(pose, {
              transformPerspective: 1350, y: 24, rotationX: 9, scale: .96,
            }, {
              y: 0, rotationX: 0, scale: 1, ease: 'none',
            }, 0)
          }
          if (lid) {
            opening.fromTo(lid, {
              transformPerspective: 1500, transformOrigin: '50% 100%', rotationX: -74,
            }, {
              rotationX: 0, ease: 'none',
            }, 0)
          }
          if (wake) {
            opening.fromTo(wake, { opacity: .78 }, {
              opacity: 0, ease: 'power1.out',
            }, 0)
          }
        })
        const showcases = gsap.utils.toArray('[data-showcase]', node)
        showcases.forEach((row) => {
          const profile = showcaseMotion[row.dataset.showcase]
          const mask = row.querySelector('[data-showcase-reveal]')
          const copy = row.querySelectorAll('.showcase-copy > :is(h3,p)')
          const rule = row.querySelector('.showcase-motion-line')
          if (!profile || !mask) return
          // No pre-hidden markup: a failed/disabled script leaves the work visible.
          // Mask, depth and hover each have a separate DOM layer.
          const timeline = gsap.timeline({
            scrollTrigger: { trigger: row, start: 'top 94%', once: true },
            onStart: () => { row.dataset.motionReveal = 'playing' },
            onComplete: () => { row.dataset.motionReveal = 'complete' },
          })
          timeline.fromTo(mask, { clipPath: profile.mask, x:profile.x, y:profile.y }, {
            clipPath: fullMask, x:0, y:0, duration:profile.duration, ease:'power3.inOut',
            immediateRender:false, clearProps:'clipPath,transform',
          }, 0)
          timeline.fromTo(copy, { y:20, opacity:.58 }, {
            y:0, opacity:1, duration:.72, stagger:.065, ease:'power3.out',
            immediateRender:false, clearProps:'transform,opacity',
          }, .12)
          if (rule) timeline.fromTo(rule, { scaleX:0 }, { scaleX:1, duration:.85, ease:'power3.out', immediateRender:false }, .1)
        })
        // Refresh positions when disclosure panels, images or responsive wrapping change layout.
        const layout = node.querySelector('main')
        let previousSize = layout ? [layout.offsetWidth,layout.offsetHeight] : [0,0]
        const layoutObserver = new ResizeObserver(() => {
          if (!layout) return
          const size = [layout.offsetWidth,layout.offsetHeight]
          if (size[0] === previousSize[0] && size[1] === previousSize[1]) return
          previousSize = size
          ScrollTrigger.refresh(true)
        })
        if (layout) layoutObserver.observe(layout)
        const toggle = () => ScrollTrigger.refresh(true)
        node.addEventListener('toggle', toggle, true)
        return () => {
          layoutObserver.disconnect()
          node.removeEventListener('toggle', toggle, true)
          showcases.forEach(row => delete row.dataset.motionReveal)
          laptops.forEach(frame => delete frame.dataset.gsapLid)
        }
      }, node)

      media.add('(min-width: 761px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('[data-showcase-art]', node).forEach((art) => {
          const row = art.closest('[data-showcase]')
          const profile = showcaseMotion[row?.dataset.showcase]
          if (!profile) return
          gsap.fromTo(art, { y:profile.depth }, {
            y:-profile.depth, ease:'none',
            scrollTrigger:{trigger:row,start:'top bottom',end:'bottom top',scrub:true,invalidateOnRefresh:true},
          })
          const phone = art.querySelector('[data-phone-frame]')
          if (phone) {
            gsap.fromTo(phone, { y: 22 }, {
              y: -18, ease: 'none',
              scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: 0.7, invalidateOnRefresh: true },
            })
          }
        })
        gsap.utils.toArray('[data-type-track]', node).forEach((line) => {
          const direction = line.dataset.typeTrack === 'left' ? -1 : 1
          gsap.fromTo(line, { x:direction * 28, y:14 }, {
            x:0, y:0, ease:'none',
            scrollTrigger:{trigger:line.closest('h2'),start:'top bottom',end:'top 55%',scrub:true},
          })
        })
      }, node)

      media.add('(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const cursor = node.querySelector('.portfolio-cursor')
        const moveX = gsap.quickTo(cursor, 'x', { duration: 0.23, ease: 'power3' })
        const moveY = gsap.quickTo(cursor, 'y', { duration: 0.23, ease: 'power3' })
        let frame = 0
        let sample
        let lit = null
        let magnetic = null
        const clearLight = () => {
          if (!lit) return
          delete lit.dataset.spotlight
          lit.style.removeProperty('--spot-x')
          lit.style.removeProperty('--spot-y')
          lit = null
        }
        const clearMagnet = () => {
          if (!magnetic) return
          magnetic.style.removeProperty('--magnet-x')
          magnetic.style.removeProperty('--magnet-y')
          delete magnetic.dataset.magnetActive
          magnetic = null
        }
        function paint() {
          frame = 0
          if (!sample || document.hidden) return
          const { clientX:x, clientY:y, target } = sample
          const element = target instanceof Element ? target : null
          const candidateLight = element?.closest('[data-spotlight-target]')
          const candidateButton = element?.closest('[data-magnetic]')
          const light = candidateLight && node.contains(candidateLight) ? candidateLight : null
          const button = candidateButton && node.contains(candidateButton) ? candidateButton : null
          if (light !== lit) { clearLight(); lit = light }
          if (button !== magnetic) { clearMagnet(); magnetic = button }
          if (lit && node.contains(lit)) {
            const bounds = lit.getBoundingClientRect()
            if (bounds.width && bounds.height) {
              lit.style.setProperty('--spot-x', Math.max(0,Math.min(100,(x-bounds.left)/bounds.width*100)).toFixed(2)+'%')
              lit.style.setProperty('--spot-y', Math.max(0,Math.min(100,(y-bounds.top)/bounds.height*100)).toFixed(2)+'%')
              lit.dataset.spotlight = 'active'
            }
          }
          if (magnetic && node.contains(magnetic)) {
            const bounds = magnetic.getBoundingClientRect()
            const clamp = (value,limit) => Math.max(-limit,Math.min(limit,value))
            magnetic.style.setProperty('--magnet-x', clamp((x-bounds.left-bounds.width/2)*.13,7).toFixed(2)+'px')
            magnetic.style.setProperty('--magnet-y', clamp((y-bounds.top-bounds.height/2)*.18,5).toFixed(2)+'px')
            magnetic.dataset.magnetActive = 'true'
          }
        }
        const move = (event) => {
          if (event.pointerType !== 'mouse') return
          moveX(event.clientX)
          moveY(event.clientY)
          cursor.dataset.visible = 'true'
          cursor.dataset.active = String(Boolean(event.target instanceof Element && event.target.closest('a, button, summary')))
          sample = event
          if (!frame) frame = requestAnimationFrame(paint)
        }
        const hide = () => {
          cursor.dataset.visible = 'false'
          cancelAnimationFrame(frame)
          frame = 0
          sample = null
          clearLight()
          clearMagnet()
        }
        const onScroll = () => { cancelAnimationFrame(frame); frame = 0; sample = null; clearLight(); clearMagnet() }
        const onFocus = () => { clearMagnet() }
        const onVisibility = () => { if (document.hidden) hide() }
        window.addEventListener('pointermove', move, { passive: true })
        window.addEventListener('blur', hide)
        window.addEventListener('scroll', onScroll, {passive:true})
        document.addEventListener('focusin', onFocus)
        document.addEventListener('visibilitychange', onVisibility)
        document.documentElement.addEventListener('pointerleave', hide)
        return () => {
          window.removeEventListener('pointermove', move)
          window.removeEventListener('blur', hide)
          window.removeEventListener('scroll', onScroll)
          document.removeEventListener('focusin', onFocus)
          document.removeEventListener('visibilitychange', onVisibility)
          document.documentElement.removeEventListener('pointerleave', hide)
          hide()
        }
      }, node)
      node.dataset.motionEngine = 'ready'
    }

    // Avoid downloading GSAP at all when reduced motion is already requested.
    // Once enabled, GSAP's own media context handles subsequent preference changes.
    function activate() {
      if (!preference.matches || started || cancelled) return
      started = true
      start().catch(() => { if (!cancelled) { dispose?.(); node.dataset.motionEngine = 'fallback' } })
    }
    if (!preference.matches) node.dataset.motionEngine = 'reduced'
    preference.addEventListener('change', activate)
    activate()
    return () => {
      cancelled = true
      preference.removeEventListener('change', activate)
      dispose?.()
    }
  }, [lightweight])

  return <div ref={root}><div className="reading-progress" aria-hidden="true" /><div className="intro-signal" aria-hidden="true" /><div className="portfolio-cursor" aria-hidden="true"><span /></div>{children}</div>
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
    horizontal.set(Math.max(-9,Math.min(9,(event.clientX - bounds.left - bounds.width / 2) * .14)))
    vertical.set(Math.max(-6,Math.min(6,(event.clientY - bounds.top - bounds.height / 2) * .19)))
  }

  function reset() {
    horizontal.set(0)
    vertical.set(0)
  }

  return <motion.a {...props} style={{ x: horizontal, y: vertical }} onPointerMove={handleMove} onPointerLeave={reset} onBlur={reset}>{children}</motion.a>
}
