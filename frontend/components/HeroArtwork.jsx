'use client'

import dynamic from 'next/dynamic'
import { Component, useEffect, useRef, useState } from 'react'

const Sculpture = dynamic(() => import('./Sculpture'), { ssr: false })
const sceneQuery = '(min-width: 840px) and (prefers-reduced-motion: no-preference)'

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFailure() }
  render() { return this.state.failed ? null : this.props.children }
}

export default function HeroArtwork() {
  const stage = useRef(null)
  const pointer = useRef({ horizontal: 0, vertical: 0 })
  const [supported, setSupported] = useState(false)
  const [visible, setVisible] = useState(false)
  const [pageVisible, setPageVisible] = useState(true)
  const [prefersMotion, setPrefersMotion] = useState(null)
  const [enabled, setEnabled] = useState(true)
  const [ready, setReady] = useState(false)
  const running = prefersMotion === true && enabled && visible && pageVisible
  const motionState = prefersMotion === null ? 'initial' : running ? 'running' : 'paused'

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const media = window.matchMedia(sceneQuery)
    let capable
    function check() {
      setPrefersMotion(preference.matches)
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
        } catch { capable = false }
      }
      setSupported(capable)
    }
    // The HTML/CSS artwork animates immediately; only the optional GPU scene is deferred.
    const idle = window.requestIdleCallback ? window.requestIdleCallback(check, { timeout: 900 }) : window.setTimeout(check, 180)
    preference.addEventListener('change', check)
    media.addEventListener('change', check)
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
      preference.removeEventListener('change', check)
      media.removeEventListener('change', check)
    }
  }, [])

  useEffect(() => {
    const node = stage.current
    const parent = node.closest('.hero')
    let frame = 0
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 })
    observer.observe(node)
    const syncVisibility = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', syncVisibility)
    syncVisibility()

    function move(event) {
      if (event.pointerType !== 'mouse' || node.dataset.motionState !== 'running') return
      const bounds = node.getBoundingClientRect()
      const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width))
      const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height))
      pointer.current.horizontal = x * 2 - 1
      pointer.current.vertical = y * 2 - 1
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        node.style.setProperty('--scene-x', (x * 100).toFixed(1) + '%')
        node.style.setProperty('--scene-y', (y * 100).toFixed(1) + '%')
      })
    }
    function reset() {
      cancelAnimationFrame(frame)
      pointer.current.horizontal = 0
      pointer.current.vertical = 0
      node.style.removeProperty('--scene-x')
      node.style.removeProperty('--scene-y')
    }
    const lose = (event) => { event.preventDefault(); setReady(false); setSupported(false) }
    parent.addEventListener('pointermove', move, { passive: true })
    parent.addEventListener('pointerleave', reset)
    node.addEventListener('webglcontextlost', lose, true)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', syncVisibility)
      parent.removeEventListener('pointermove', move)
      parent.removeEventListener('pointerleave', reset)
      node.removeEventListener('webglcontextlost', lose, true)
    }
  }, [])

  return <>
    <div className="hero-stage" data-scene={ready ? 'live' : 'still'} data-motion-state={motionState} ref={stage} aria-hidden="true">
      <div className="hero-art-frame">
        <div className="hero-atmosphere" />
        <div className="scene-grid" />
        <div className="scene-crosshair scene-crosshair-x" />
        <div className="scene-crosshair scene-crosshair-y" />
        <div className="scene-rotor"><i /><i /><i /></div>
        <div className="scene-ring" />
        <div className="scene-object">
          <div className="sculpture-still" />
          {supported && <div className="sculpture-live"><SceneBoundary onFailure={() => { setReady(false); setSupported(false) }}>
            <Sculpture pointer={pointer} active={running} onReady={setReady} />
          </SceneBoundary></div>}
        </div>
        <div className="scene-scan" />
        <div className="scene-corner scene-corner-tl" /><div className="scene-corner scene-corner-br" />
        <div className="scene-label eyebrow"><span /> FORM / 001<br />SYSTEMS IN MOTION</div>
        <div className="scene-readout eyebrow">INTERACTIVE STUDY<br /><span>01 / GEOMETRY</span></div>
      </div>
    </div>
    {prefersMotion === true && <button type="button" className="hero-motion-control eyebrow" aria-label="Ambient motion" aria-pressed={enabled} onClick={() => setEnabled((value) => !value)}><span className="motion-control-dot" /> Motion {enabled ? 'on' : 'off'}</button>}
  </>
}
