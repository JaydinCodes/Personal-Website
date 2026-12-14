'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import * as Tabs from '@radix-ui/react-tabs'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Asterisk } from 'lucide-react'
import { projectRepo, projects } from '@/data/case-studies'
import { marquee, stack } from '@/data/site'
import ProjectVisual from './ProjectVisual'
import { ProjectTransitionLink } from './RouteTransitions'

const categories = ['All', 'Websites', ...new Set(projects.filter((project) => project.category !== 'Websites').map((project) => project.category))]

export function TechnologyStrip() {
  return <section className="tech-band" aria-label="Technologies I use">
    <div className="toolkit-label eyebrow"><Asterisk size={19} aria-hidden="true" /> TOOLKIT</div>
    <ul className="toolkit-list">{marquee.map((tech) => <li key={tech}>{tech}</li>)}</ul>
  </section>
}

const featured = ['footballengineering', 'order-matching-engine', 'old-school-business-development', 'video-platform'].map((slug) => projects.find((project) => project.slug === slug)).filter(Boolean)

export function FeaturedWork() {
  const track = useRef(null)
  const reduced = useReducedMotion()
  const [edges, setEdges] = useState({ start: true, end: false, index: 0 })

  useEffect(() => {
    const node = track.current
    function update() {
      const start = node.scrollLeft <= 2
      const end = node.scrollLeft + node.clientWidth >= node.scrollWidth - 2
      const card = node.querySelector('.feature-card')
      const stride = (card?.offsetWidth || node.clientWidth) + (parseFloat(getComputedStyle(node).columnGap) || 0)
      const index = end ? featured.length - 1 : Math.max(0, Math.min(featured.length - 1, Math.round(node.scrollLeft / Math.max(1, stride))))
      setEdges((current) => current.start === start && current.end === end && current.index === index ? current : { start, end, index })
    }
    const observer = new ResizeObserver(update)
    observer.observe(node)
    node.addEventListener('scroll', update, { passive: true })
    update()
    return () => { observer.disconnect(); node.removeEventListener('scroll', update) }
  }, [])

  function move(direction) {
    const node = track.current
    const card = node.querySelector('.feature-card')
    const gap = parseFloat(getComputedStyle(node).columnGap) || 0
    node.scrollBy({ left: direction * ((card?.offsetWidth || node.clientWidth) + gap), behavior: reduced ? 'instant' : 'smooth' })
  }

  return <section className="shell featured-work" aria-labelledby="featured-heading" data-motion-panel>
    <div className="featured-header">
      <div><p className="eyebrow feature-kicker">CURATED / 01—04</p><h3 id="featured-heading">Engineering in focus.</h3></div>
      <div className="featured-actions">
        <span className="feature-position eyebrow" aria-hidden="true">{String(edges.index + 1).padStart(2, "0")} / {String(featured.length).padStart(2, "0")}</span>
        <button type="button" className="icon-button" aria-label="Previous featured project" disabled={edges.start} onClick={() => move(-1)}><ArrowLeft size={20} aria-hidden="true" /></button>
        <button type="button" className="icon-button" aria-label="Next featured project" disabled={edges.end} onClick={() => move(1)}><ArrowRight size={20} aria-hidden="true" /></button>
      </div>
    </div>
    <div ref={track} className="featured-track" data-native-scroll>
      {featured.map((project, index) => <article className="feature-card" data-project={project.slug} key={project.slug}>
        <ProjectTransitionLink href={'/projects/' + project.slug} aria-label={'Explore featured project: ' + project.title}>
          <div className="feature-cover">
            {project.preview ? <div className="feature-site-preview">
              <Image src={project.preview.src} alt={project.preview.alt} fill sizes="(max-width: 760px) 85vw, 900px" />
              <span className="feature-cover-tag eyebrow">ACTUAL WEBSITE</span>
            </div> : <ProjectVisual project={project} />}
            <span className="feature-cover-index" aria-hidden="true">0{index + 1}</span>
          </div>
          <div className="feature-info">
            <div><p className="eyebrow feature-kicker">0{index + 1} / {project.status || project.category}</p><h4>{project.title}</h4><p>{project.description}</p><div className="feature-process">{project.flow.map((item,index) => <span key={item}>{index > 0 && <b aria-hidden="true">↗</b>}{item}</span>)}</div></div>
            <span className="feature-arrow"><ArrowUpRight size={26} aria-hidden="true" /></span>
          </div>
        </ProjectTransitionLink>
      </article>)}
    </div>
    <div className="feature-navigation"><div className="feature-indicator" aria-hidden="true">{featured.map((project, index) => <span key={project.slug} data-active={index === edges.index} />)}</div><p className="eyebrow feature-hint">SWIPE OR USE ARROWS <span aria-hidden="true">↔</span></p></div>
  </section>
}

export function ProjectGallery() {
  const reduced = useReducedMotion()
  const [category, setCategory] = useState('All')
  const [ready, setReady] = useState(false)
  const items = category === 'All' ? projects : projects.filter((project) => project.category === category)

  useEffect(() => setReady(true), [])

  return <>
    <div className="shell work-controls"><p className="eyebrow gallery-label">PROJECT INDEX / EXPLORE ALL</p>
      <div className="project-filters" role="group" aria-label="Filter projects">{categories.map((item) => <button key={item} type="button" aria-pressed={category === item} disabled={!ready} onClick={() => setCategory(item)}>{item}</button>)}</div>
      <div className="rail-actions">
        <span className="eyebrow rail-count" aria-live="polite">{String(items.length).padStart(2, '0')} PROJECTS</span>
      </div>
    </div>
    <div className="shell project-gallery" data-native-scroll data-featured={category === 'All'}>
      {items.map((project) => <motion.article key={project.slug} className="project-item" data-project={project.slug} layout={ready && !reduced ? "position" : false} initial={ready && !reduced && category !== "All" ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}>
        <ProjectTransitionLink href={`/projects/${project.slug}`} className="project-link" aria-label={`Read ${project.title.startsWith('The ') ? '' : 'the '}${project.title} case study`}>
          <ProjectVisual project={project} />
          <div className="project-info">
            <p className="eyebrow">{project.type}</p>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <span className="project-arrow" aria-hidden="true"><ArrowUpRight size={23} /></span>
          </div>
        </ProjectTransitionLink>
        <a className="project-external" href={project.demo || projectRepo(project)} target="_blank" rel="noreferrer" aria-label={`${project.demo ? 'Open live site' : 'View source'}: ${project.title}`}>
          {project.demo ? 'Live site' : 'Source code'} <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </motion.article>)}
    </div>
  </>
}

const networkNodes = [
  { id: 'frontend', label: 'UI', x: 160, y: 23 },
  { id: 'backend', label: 'API', x: 262, y: 70 },
  { id: 'database', label: 'DB', x: 262, y: 153 },
  { id: 'cloud', label: 'OPS', x: 160, y: 200 },
  { id: 'analytics', label: 'DATA', x: 58, y: 153 },
  { id: 'tools', label: 'DEV', x: 58, y: 70 },
]

function StackNetwork({ active }) {
  const reduced = useReducedMotion()
  return <svg className="stack-network" viewBox="0 0 320 224" aria-hidden="true">
    <circle cx="160" cy="112" r="82" className="network-orbit" />
    <circle cx="160" cy="112" r="47" className="network-orbit network-orbit-inner" />
    {networkNodes.map(({ id, label, x, y }) => <g key={id} className={active === id ? 'network-active' : undefined}>
      <path className="network-edge" d={'M160 112 L' + x + ' ' + y} />
      {active === id && <motion.path className="network-signal" d={'M160 112 L' + x + ' ' + y} initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0 : 0.55, ease: 'easeOut' }} />}
      <circle className="network-node" cx={x} cy={y} r={19} />
      <text x={x} y={y + 4} textAnchor="middle">{label}</text>
    </g>)}
    <circle cx="160" cy="112" r="27" className="network-core" />
    <text x="160" y="116" textAnchor="middle" className="network-core-text">JM.</text>
  </svg>
}

export function StackTabs() {
  const reduced = useReducedMotion()
  const [selection, setSelection] = useState({ id: stack[0].id, changed: false })
  return <Tabs.Root value={selection.id} onValueChange={(id) => setSelection({ id, changed: true })} className="stack-tabs" orientation="vertical" data-reveal>
    <Tabs.List className="stack-options" aria-label="Technology categories">
      {stack.map((group, index) => <Tabs.Trigger value={group.id} key={group.id}><span className="eyebrow">0{index + 1}</span>{group.label}<ArrowRight size={17} aria-hidden="true" /></Tabs.Trigger>)}
    </Tabs.List>
    {stack.map((group) => <Tabs.Content value={group.id} key={group.id} className="stack-panel">
      <motion.div className="stack-content" initial={!selection.changed || reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.22 }}>
        <div className="stack-content-copy"><p className="eyebrow stack-group"><Asterisk size={18} aria-hidden="true" />{group.label}</p>
        <p>{group.description}</p>
        <ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
        <Link className="text-link" href={`/projects/${group.project}`}>See it in a project <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
        <StackNetwork active={selection.id} />
      </motion.div>
    </Tabs.Content>)}
  </Tabs.Root>
}