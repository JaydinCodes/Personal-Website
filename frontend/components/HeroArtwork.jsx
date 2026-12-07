'use client'

import dynamic from 'next/dynamic'
import { Component, useEffect, useRef, useState } from 'react'

const Sculpture = dynamic(() => import('./Sculpture'), { ssr: false })
const sceneQuery = '(min-width: 840px) and (prefers-reduced-motion: no-preference)'

class SceneBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onFailure()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function HeroArtwork() {
  const stage = useRef(null)
  const pointer = useRef({ horizontal: 0, vertical: 0 })
  const [supported, setSupported] = useState(false)
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)
  const [moving, setMoving] = useState(false)
  const pointerIdle = useRef(null)

  useEffect(() => {
    const media = window.matchMedia(sceneQuery)
    let capable
    function check() {
      if (!media.matches || navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)) {
        setSupported(false)
        setReady(false)
        return
      }
      if (capable === undefined) {
        try {
          const context = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
          capable = Boolean(context)
          context?.getExtension('WEBGL_lose_context')?.loseContext()
        } catch {
          capable = false
        }
      }
      setSupported(capable)
    }
    const idle = window.requestIdleCallback ? window.requestIdleCallback(check, { timeout: 900 }) : window.setTimeout(check, 180)
    media.addEventListener('change', check)
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
      media.removeEventListener('change', check)
    }
  }, [])

  useEffect(() => {
    if (!visible || !ready) return
    setMoving(true)
    const timer = window.setTimeout(() => setMoving(false), 4200)
    return () => window.clearTimeout(timer)
  }, [ready, visible])

  useEffect(() => {
    const node = stage.current
    const parent = node.closest('.hero')
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(node)
    function move(event) {
      if (event.pointerType !== 'mouse') return
      const bounds = parent.getBoundingClientRect()
      pointer.current.horizontal = (event.clientX - bounds.left) / bounds.width * 2 - 1
      pointer.current.vertical = (event.clientY - bounds.top) / bounds.height * 2 - 1
      setMoving(true)
      window.clearTimeout(pointerIdle.current)
      pointerIdle.current = window.setTimeout(() => setMoving(false), 900)
    }
    function reset() {
      pointer.current.horizontal = 0
      pointer.current.vertical = 0
    }
    const lose = (event) => { event.preventDefault(); setReady(false); setSupported(false) }
    parent.addEventListener('pointermove', move, { passive: true })
    parent.addEventListener('pointerleave', reset)
    node.addEventListener('webglcontextlost', lose, true)
    return () => {
      observer.disconnect()
      window.clearTimeout(pointerIdle.current)
      parent.removeEventListener('pointermove', move)
      parent.removeEventListener('pointerleave', reset)
      node.removeEventListener('webglcontextlost', lose, true)
    }
  }, [])

  return <div className="hero-stage" data-scene={ready ? 'live' : 'still'} ref={stage} aria-hidden="true">
    <div className="hero-atmosphere" />
    <div className="sculpture-still" />
    {supported && <div className="sculpture-live"><SceneBoundary onFailure={() => { setReady(false); setSupported(false) }}>
      <Sculpture pointer={pointer} active={visible && moving} onReady={setReady} />
    </SceneBoundary></div>}
  </div>
}