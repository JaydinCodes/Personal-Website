'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import * as Tabs from '@radix-ui/react-tabs'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Asterisk } from 'lucide-react'
import { projectRepo, projects } from '@/data/case-studies'
import { marquee, stack } from '@/data/site'
import ProjectVisual from './ProjectVisual'

const categories = ['All', 'Websites', ...new Set(projects.filter((project) => project.category !== 'Websites').map((project) => project.category))]

export function TechnologyStrip() {
  return <section className="tech-band" aria-label="Technologies I use">
    <div className="toolkit-label eyebrow"><Asterisk size={19} aria-hidden="true" /> TOOLKIT</div>
    <ul className="toolkit-list">{marquee.map((tech) => <li key={tech}>{tech}</li>)}</ul>
  </section>
}

export function ProjectGallery() {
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
    <div className="shell project-gallery" data-featured={category === 'All'}>
      {items.map((project) => <article key={project.slug} className="project-item">
        <Link href={`/projects/${project.slug}`} className="project-link" aria-label={`Read ${project.title.startsWith('The ') ? '' : 'the '}${project.title} case study`}>
          <ProjectVisual project={project} />
          <div className="project-info">
            <p className="eyebrow">{project.type}</p>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <span className="project-arrow" aria-hidden="true"><ArrowUpRight size={23} /></span>
          </div>
        </Link>
        <a className="project-external" href={project.demo || projectRepo(project)} target="_blank" rel="noreferrer" aria-label={`${project.demo ? 'Open live site' : 'View source'}: ${project.title}`}>
          {project.demo ? 'Live site' : 'Source code'} <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </article>)}
    </div>
  </>
}

export function StackTabs() {
  const reduced = useReducedMotion()
  const [selection, setSelection] = useState({ id: stack[0].id, changed: false })
  return <Tabs.Root value={selection.id} onValueChange={(id) => setSelection({ id, changed: true })} className="stack-tabs" orientation="vertical" data-reveal>
    <Tabs.List className="stack-options" aria-label="Technology categories">
      {stack.map((group, index) => <Tabs.Trigger value={group.id} key={group.id}><span className="eyebrow">0{index + 1}</span>{group.label}<ArrowRight size={17} aria-hidden="true" /></Tabs.Trigger>)}
    </Tabs.List>
    {stack.map((group) => <Tabs.Content value={group.id} key={group.id} className="stack-panel">
      <motion.div initial={!selection.changed || reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.22 }}>
        <p className="eyebrow stack-group"><Asterisk size={18} aria-hidden="true" />{group.label}</p>
        <p>{group.description}</p>
        <ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
        <Link className="text-link" href={`/projects/${group.project}`}>See it in a project <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </motion.div>
    </Tabs.Content>)}
  </Tabs.Root>
}