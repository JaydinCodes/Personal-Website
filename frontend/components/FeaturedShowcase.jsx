import Image from 'next/image'
import { ArrowUpRight, ArrowRight } from 'lucide-react'
import { projects, projectRepo } from '@/data/case-studies'
import ProjectVisual from './ProjectVisual'
import { ProjectTransitionLink } from './RouteTransitions'

const selected = [
  { slug:'footballengineering', label:'COMPUTER VISION / SPORTS ANALYTICS', tone:'vision' },
  { slug:'order-matching-engine', label:'TRADING SYSTEMS / MARKET INFRASTRUCTURE', tone:'market' },
  { slug:'project-odysseus', label:'EDUCATION / BUSINESS PLATFORM', tone:'education' },
  { slug:'portfolio-simulation', label:'QUANTITATIVE FINANCE / RISK ANALYTICS', tone:'risk' },
  { slug:'youtube-trending-analysis', label:'DATA ENGINEERING / ANALYTICS', tone:'analytics' },
]

function ProjectArtwork({project}) {
  const capture=project.showcase || project.preview
  if(project.slug==='project-odysseus')return <div className="showcase-brand-art" role="img" aria-label="Project Odysseus brand illustration, not a website screenshot">
    <span className="brand-art-mark" aria-hidden="true">O<span>.</span></span>
    <div><p>PROJECT ODYSSEUS</p><strong>Academic support.<br/>Real progress.</strong><small>CAPS-ALIGNED TUTORING</small></div>
    <span className="showcase-art-caption">EDITORIAL PROJECT ART</span>
  </div>
  return <div className="showcase-device">
    <div className="showcase-screen">
      {capture ? <div className="showcase-capture"><Image src={capture.src} alt={capture.alt} fill sizes="(max-width: 760px) 88vw, 600px"/></div> : <ProjectVisual project={project}/>}
      <span className="showcase-art-caption">{project.showcase?.label || (project.preview ? 'Website screenshot' : 'Project illustration')}</span>
    </div>
    <div className="showcase-device-base" aria-hidden="true"/>
  </div>
}

export function FeaturedShowcase() {
  return <div className="shell">
    <div className="showcase-list">
      {selected.map((item,index)=>{
        const project=projects.find(value=>value.slug===item.slug)
        if(!project)return null
        const source=projectRepo(project)
        return <article className="showcase-row" data-showcase={item.tone} key={item.slug} aria-labelledby={'showcase-'+item.slug} data-spotlight-target>
          <span className="showcase-number" aria-hidden="true">0{index+1}</span><span className="showcase-motion-line" aria-hidden="true"/>
          <div className="showcase-copy">
            <h3 id={'showcase-'+item.slug}>{project.title}</h3>
            <p className="eyebrow showcase-category">{item.label}</p>
            {project.status && <p className="showcase-status">{project.status}</p>}
            <p className="showcase-description">{project.description}</p>
            <div className="showcase-actions">
              {project.demo ? <a className="site-button primary-button" data-magnetic href={project.demo} target="_blank" rel="noreferrer">Launch {project.category==='Websites'?'site':'app'} <ArrowUpRight size={16} aria-hidden="true"/></a> : source ? <a className="site-button primary-button" data-magnetic href={source} target="_blank" rel="noreferrer">View source <ArrowUpRight size={16} aria-hidden="true"/></a> : null}
              <ProjectTransitionLink className="site-button outline-button" data-magnetic href={'/projects/'+project.slug}>Case study <ArrowUpRight size={15} aria-hidden="true"/></ProjectTransitionLink>
              {project.demo && source && <a className="showcase-source" href={source} target="_blank" rel="noreferrer">Source <ArrowUpRight size={15} aria-hidden="true"/></a>}
            </div>
          </div>
          <div className="showcase-art"><div className="showcase-reveal" data-showcase-reveal><div className="showcase-depth" data-showcase-art><ProjectArtwork project={project}/></div></div></div>
        </article>
      })}
    </div>
    <div className="showcase-all"><ProjectTransitionLink href="/projects" className="text-link">View all projects <ArrowRight size={18} aria-hidden="true"/></ProjectTransitionLink></div>
  </div>
}
