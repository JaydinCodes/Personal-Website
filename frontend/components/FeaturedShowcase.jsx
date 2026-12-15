import { ArrowUpRight, ArrowRight } from 'lucide-react'
import { projects } from '@/data/case-studies'
import { projectCovers } from '@/data/project-previews'
import { LaptopPreview } from './LaptopFrame'
import { ProjectTransitionLink } from './RouteTransitions'

const webBuilds = [
  {
    slug: 'the-kit-locker',
    index: '01',
    tag: 'E-COMMERCE STOREFRONT',
    tone: 'kit',
    layout: 'flagship',
    paired: true,
  },
  {
    slug: 'cofffree',
    index: '02',
    tag: 'BRAND & WHATSAPP ORDERING',
    tone: 'coffee',
    layout: 'spread-wide',
    paired: true,
  },
  {
    slug: 'maison-lacquer',
    index: '03',
    tag: 'LUXURY STUDIO LANDING PAGE',
    tone: 'lacquer',
    layout: 'spread-tall',
    paired: true,
  },
  {
    slug: 'project-odysseus',
    index: '04',
    tag: 'CO-FOUNDED · EDUCATION PLATFORM',
    tone: 'education',
    layout: 'reversed',
    paired: false,
  },
]

const systemBuilds = [
  {
    slug: 'order-matching-engine',
    index: '05',
    tag: 'SYSTEMS ENGINEERING · LIVE APP',
    tone: 'market',
  },
  {
    slug: 'footballengineering',
    index: '06',
    tag: 'COMPUTER VISION · SPORTS ANALYTICS',
    tone: 'vision',
  },
]

function ShowcaseCard({ item, compact = false }) {
  const project = projects.find((value) => value.slug === item.slug)
  if (!project) return null
  return (
    <article
      className={`showcase-row${item.layout ? ` showcase-${item.layout}` : ''}${compact ? ' showcase-compact' : ''}`}
      data-showcase={item.tone}
      data-project-slug={item.slug}
      key={item.slug}
      aria-labelledby={'showcase-' + item.slug}
      data-spotlight-target
    >
      <span className="showcase-motion-line" aria-hidden="true" />
      <div className="showcase-copy">
        <div className="showcase-meta eyebrow">
          <span className="showcase-index">{item.index}</span>
          <span className="showcase-sep" aria-hidden="true">/</span>
          <span>{item.tag}</span>
        </div>
        <h3 id={'showcase-' + item.slug}>{project.title}</h3>
        {project.status && <p className="showcase-status eyebrow">{project.status}</p>}
        <p className="showcase-description">{project.description}</p>
        <div className="showcase-actions">
          {project.demo && (
            <a className="site-button primary-button" data-magnetic href={project.demo} target="_blank" rel="noreferrer">
              Launch {project.category === 'Websites' ? 'site' : 'app'} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
          <ProjectTransitionLink
            className={`site-button ${project.demo ? 'outline-button' : 'primary-button'}`}
            data-magnetic
            href={'/projects/' + project.slug}
          >
            Case study <ArrowUpRight size={15} aria-hidden="true" />
          </ProjectTransitionLink>
        </div>
      </div>
      <div className="showcase-art">
        <div className="showcase-reveal" data-showcase-reveal>
          <div className="showcase-depth" data-showcase-art>
            <LaptopPreview
              cover={projectCovers[item.slug]}
              paired={Boolean(item.paired)}
              sizes={compact ? '(max-width: 760px) 84vw, 480px' : '(max-width: 760px) 88vw, 660px'}
            />
          </div>
        </div>
      </div>
    </article>
  )
}

export function FeaturedShowcase() {
  return (
    <div className="shell">
      <div className="showcase-list">
        {webBuilds.map((item) => <ShowcaseCard key={item.slug} item={item} />)}
      </div>

      <div className="showcase-chapter-bar">
        <span className="eyebrow">SOFTWARE &amp; INTELLIGENT SYSTEMS</span>
        <span className="showcase-chapter-note">Beyond websites — interactive web apps, systems engineering &amp; computer vision.</span>
      </div>

      <div className="showcase-list showcase-systems-grid">
        {systemBuilds.map((item) => <ShowcaseCard key={item.slug} item={item} compact />)}
      </div>

      <div className="showcase-all">
        <ProjectTransitionLink href="/projects" className="showcase-archive-banner" data-spotlight-target>
          <div>
            <span className="eyebrow">{String(projects.length).padStart(2, '0')} SHIPPED BUILDS</span>
            <strong>View all projects</strong>
          </div>
          <span className="showcase-archive-arrow" aria-hidden="true"><ArrowRight size={22} /></span>
        </ProjectTransitionLink>
      </div>
    </div>
  )
}
