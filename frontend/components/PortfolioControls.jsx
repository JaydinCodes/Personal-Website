'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import * as Tabs from '@radix-ui/react-tabs'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Asterisk } from 'lucide-react'
import { projects } from '@/data/case-studies'
import { projectCovers } from '@/data/project-previews'
import { stack } from '@/data/site'
import ProjectVisual from './ProjectVisual'
import { LaptopFrame } from './LaptopFrame'
import { ProjectTransitionLink } from './RouteTransitions'

const categories = ['All', 'Websites', ...new Set(projects.filter((project) => project.category !== 'Websites').map((project) => project.category))]

export function ProjectGallery() {
  const reduced = useReducedMotion()
  const [category, setCategory] = useState('All')
  const [ready, setReady] = useState(false)
  const items = category === 'All' ? projects : projects.filter((project) => project.category === category)

  useEffect(() => setReady(true), [])

  return <>
    <div className="shell work-controls">
      <div className="project-filters" role="group" aria-label="Filter projects">{categories.map((item) => <button key={item} type="button" aria-pressed={category === item} disabled={!ready} onClick={() => setCategory(item)}>{item}</button>)}</div>
      <div className="rail-actions">
        <span className="eyebrow rail-count" aria-live="polite">{String(items.length).padStart(2, '0')} PROJECTS</span>
      </div>
    </div>
    <h2 className="visually-hidden">Project collection</h2>
    <div className="shell project-gallery" data-native-scroll data-featured={category === 'All'}>
      {items.map((project) => <motion.article key={project.slug} className="project-item" data-project={project.slug} layout={ready && !reduced ? "position" : false} initial={ready && !reduced && category !== "All" ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}>
        <div className="project-card-body">
          <div className="project-card-art">
            <LaptopFrame>
              {project.category === 'Websites' && projectCovers[project.slug]
                ? <div className="archive-site-capture" data-crop-top={projectCovers[project.slug].cropTop || undefined} data-align-left={projectCovers[project.slug].alignLeft || undefined}>
                    <Image src={projectCovers[project.slug].src} alt={projectCovers[project.slug].alt} fill sizes="(max-width: 620px) 88vw, (max-width: 1000px) 44vw, 32vw" />
                  </div>
                : <ProjectVisual project={project} />}
            </LaptopFrame>
          </div>
          <div className="project-info">
            <p className="eyebrow">{project.type}<span className="project-arrow" aria-hidden="true"><ArrowUpRight size={23} /></span></p>
            <h3><ProjectTransitionLink href={`/projects/${project.slug}`} className="project-link" aria-label={`Read ${project.title.startsWith('The ') ? '' : 'the '}${project.title} case study`}>{project.title}</ProjectTransitionLink></h3>
            <p>{project.description}</p>
          </div>
        </div>
        {project.demo && <a className="project-external" href={project.demo} target="_blank" rel="noreferrer" aria-label={`${project.standaloneApp ? 'Launch app' : 'Open live site'}: ${project.title}`}>
          {project.standaloneApp ? 'Launch app' : 'Live site'} <ArrowUpRight size={15} aria-hidden="true" />
        </a>}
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
      {active === id && <motion.path className="network-signal" d={'M160 112 L' + x + ' ' + y} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0 : 0.55, ease: 'easeOut' }} />}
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
