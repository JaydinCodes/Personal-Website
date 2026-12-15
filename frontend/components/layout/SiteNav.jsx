'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'

const links = [['projects', 'Work'], ['about', 'About'], ['services', 'Capabilities']]

export default function SiteNav() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(null)
  const pathname = usePathname()
  const button = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (pathname !== '/') return
    let frame = 0
    const update = () => {
      frame = 0
      const sections = [...links, ['contact', 'Contact']].map(([id]) => document.getElementById(id)).filter(Boolean).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top)
      const current = sections.filter((section) => section.getBoundingClientRect().top <= Math.min(260, window.innerHeight * 0.35)).at(-1)
      setActive(current?.id || null)
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue, { passive: true })
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue) }
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia('(min-width: 761px)')
    const close = () => setOpen(false)
    function handleKey(event) {
      if (event.key !== 'Escape') return
      close()
      button.current?.focus()
    }
    window.addEventListener('keydown', handleKey)
    desktop.addEventListener('change', close)
    return () => {
      window.removeEventListener('keydown', handleKey)
      desktop.removeEventListener('change', close)
    }
  }, [open])

  return <header className="site-header">
    <div className="shell nav-inner">
      <a href="/#top" className="wordmark" aria-label="JM/ — Jaydin Morrison home"><span>JM<span>/</span></span></a>
      <nav className="desktop-nav" aria-label="Main navigation">{[...links, ['contact', 'Contact']].map(([id, label]) => <a href={`/#${id}`} key={id} aria-current={pathname === "/" && active === id ? "location" : undefined}>{label}</a>)}</nav>
      <a className="header-contact" href="/#contact" aria-current={pathname === "/" && active === "contact" ? "location" : undefined}>Let&apos;s build <ArrowUpRight size={16} aria-hidden="true" /></a>
      <button ref={button} className="nav-toggle icon-button" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls={open ? "mobile-navigation" : undefined} onClick={() => setOpen(!open)}>
        <span>{open ? 'Close' : 'Menu'}</span>
        {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
      </button>
    </div>
    <AnimatePresence>
      {open && <motion.nav id="mobile-navigation" aria-label="Mobile navigation" className="mobile-nav" initial={reduced ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? { opacity: 1 } : { opacity: 0, y: -8 }} transition={{ duration: reduced ? 0 : 0.2 }}>
        {([...links, ['contact', 'Contact']]).map(([id, label]) => <a key={id} href={`/#${id}`} onClick={() => setOpen(false)}>{label}<ArrowUpRight size={18} aria-hidden="true" /></a>)}
      </motion.nav>}
    </AnimatePresence>
  </header>
}
