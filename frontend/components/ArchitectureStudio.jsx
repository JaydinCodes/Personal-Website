'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { ProjectTransitionLink } from './RouteTransitions'

const stages = [
  { name: 'Ingest', title: 'Capture the signal.', description: 'Raw footage, application events or records enter a system through a well-defined boundary.', label: 'INPUT / COLLECTION' },
  { name: 'Process', title: 'Make sense of it.', description: 'Validation, transformation, inference and business rules turn raw information into useful state.', label: 'ENGINE / LOGIC' },
  { name: 'Deliver', title: 'Put it to work.', description: 'APIs and interfaces make the result useful to people. Feedback and observability help improve the system.', label: 'OUTPUT / EXPERIENCE' },
]

export default function ArchitectureStudio() {
  const root = useRef(null)
  const [active, setActive] = useState(0)
  const [angle, setAngle] = useState(-32)

  useEffect(() => {
    const media = window.matchMedia('(min-width: 981px) and (prefers-reduced-motion: no-preference)')
    let observer
    function connect() {
      observer?.disconnect()
      if (!media.matches) return
      observer = new IntersectionObserver((entries) => {
        const entry = entries.find((item) => item.isIntersecting)
        if (entry) setActive(Number(entry.target.dataset.storyStep))
      }, { rootMargin: '-28% 0px -48% 0px', threshold: 0 })
      root.current.querySelectorAll('[data-story-step]').forEach((step) => observer.observe(step))
    }
    connect()
    media.addEventListener('change', connect)
    return () => { media.removeEventListener('change', connect); observer?.disconnect() }
  }, [])

  return <section ref={root} className="architecture-section" aria-labelledby="architecture-heading">
    <div className="shell architecture-heading">
      <p className="eyebrow section-mark"><span>STUDY / 01</span> SYSTEMS THINKING</p>
      <h2 id="architecture-heading" className="section-title" data-reveal-text>From signal<br /><em>to system.</em></h2>
      <p>Explore a conceptual software pipeline, layer by layer.</p>
      <div className="architecture-rule" data-story-line aria-hidden="true" />
    </div>
    <div className="shell architecture-layout">
      <div className="architecture-stage">
        <div className="architecture-scene" data-active-layer={active}>
          <div className="architecture-model" aria-hidden="true" style={{ '--model-angle': angle + 'deg' }}>
            {[0,1,2].map((index) => <div key={index} className="architecture-layer" data-selected={active === index} style={{ '--layer': index }}>
              <div className="architecture-plane"><div className="architecture-plane-grid" /><div className="architecture-plane-chip" /><i /><i /><i /><i /></div>
              <div className="architecture-thickness" />
            </div>)}
          </div>
          <span className="architecture-scene-caption eyebrow">EXPLODED VIEW / 0{active + 1}</span>
          <span className="architecture-active-label eyebrow">{stages[active].label}</span>
        </div>
        <div className="architecture-controls">
          <div role="group" aria-label="Architecture layer" className="architecture-buttons">
            {stages.map((stage,index) => <button type="button" key={stage.name} aria-pressed={active === index} onClick={() => setActive(index)}>{stage.name}</button>)}
          </div>
          <label className="architecture-angle eyebrow">Rotate view <input type="range" min="-80" max="40" step="2" value={angle} onChange={(event) => setAngle(Number(event.target.value))} /></label>
        </div>
      </div>
      <div className="architecture-story">
        {stages.map((stage,index) => <article key={stage.name} data-story-step={index} data-active={active === index} className="architecture-chapter">
          <span className="architecture-number" aria-hidden="true">0{index + 1}</span>
          <div><p className="eyebrow">{stage.label}</p><h3>{stage.title}</h3><p>{stage.description}</p></div>
        </article>)}
        <ProjectTransitionLink href="/projects/footballengineering" className="text-link">Explore the computer vision project <ArrowUpRight size={17} aria-hidden="true" /></ProjectTransitionLink>
      </div>
    </div>
  </section>
}
