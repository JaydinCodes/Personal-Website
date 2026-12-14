import { ArrowDown, ArrowUp, ArrowUpRight, Cable, ChartNoAxesCombined, Code2, Crosshair, Globe2, Layers, PanelsTopLeft, Plus, Sparkles, Workflow, Zap } from 'lucide-react'
import { email, github, linkedin } from '@/data/case-studies'
import { enquiryConfig } from '@/data/enquiry.server'
import { services } from '@/data/site'
import HeroArtwork from './HeroArtwork'
import SiteNav from './layout/SiteNav'
import { Experience, MagneticLink } from './Experience'
import { StackTabs } from './PortfolioControls'
import { FeaturedShowcase } from './FeaturedShowcase'
import EnquiryForm from './EnquiryForm'
import ProjectBrief from './ProjectBrief'

const serviceIcons = [Globe2, PanelsTopLeft, Workflow, Sparkles, Cable, ChartNoAxesCombined]
const capabilities = [
  [Code2, 'Software', 'Engineering'],
  [Layers, 'Data & AI', 'Systems'],
  [Crosshair, 'Computer', 'Vision'],
  [PanelsTopLeft, 'Product', 'Development'],
  [Zap, 'Automation', '& Tools'],
]

function SectionMark({ children }) {
  return <p className="eyebrow creative-mark"><span aria-hidden="true" />{children}</p>
}

function SocialLinks() {
  return <div className="social-links">
    <a href={github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>
    <a href={linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={15} aria-hidden="true" /></a>
  </div>
}

export default function Home() {
  const formSiteKey = enquiryConfig()?.siteKey
  return (
    <div id="top" className="site-home creative-home">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteNav />
      <Experience>
        <main id="main-content" tabIndex={-1}>
          <section className="hero creative-hero" aria-labelledby="hero-title">
            <div className="creative-hero-grid" aria-hidden="true" />
            <HeroArtwork />
            <div className="creative-terrain" aria-hidden="true" />
            <div className="shell hero-inner">
              <div className="creative-index" aria-hidden="true"><span>01</span><i /><span>05</span></div>
              <div className="hero-copy">
                <p className="eyebrow hero-kicker" data-hero-enter>JAYDIN MORRISON <span>/</span> SOFTWARE ENGINEER</p>
                <h1 id="hero-title">
                  <span className="hero-line"><span data-hero-letter>Building digital</span></span>{' '}
                  <span className="hero-line"><span data-hero-letter>products, intelligent</span></span>{' '}
                  <span className="hero-line"><span data-hero-letter>systems &amp; modern</span></span>{' '}
                  <span className="hero-line"><span data-hero-letter>web <em>experiences.</em></span></span>
                </h1>
                <p className="hero-description" data-hero-enter>I design, build and ship software at the intersection of engineering, data and real-world impact.</p>
                <div className="hero-actions" data-hero-enter>
                  <MagneticLink href="#projects" className="site-button primary-button">View work <ArrowDown size={17} aria-hidden="true" /></MagneticLink>
                  <MagneticLink href="#about" className="site-button outline-button">About me <ArrowUpRight size={17} aria-hidden="true" /></MagneticLink>
                </div>
              </div>
              <div className="hero-bottom"><a href="#projects" className="creative-scroll-cue"><span aria-hidden="true"><i /></span> SCROLL TO EXPLORE</a><span className="hero-location eyebrow">CAPE TOWN / SOUTH AFRICA</span></div>
            </div>
          </section>

          <section className="creative-work" id="projects" aria-labelledby="projects-heading">
            <div className="shell creative-section-heading">
              <div><SectionMark>Featured work</SectionMark><h2 id="projects-heading" data-reveal-text><span className="kinetic-type-line" data-type-track="right">Selected projects.</span></h2></div>
              <p data-reveal>A collection of real-world projects — from computer vision and financial systems to business platforms and analytics.</p>
            </div>
            <FeaturedShowcase />
          </section>

          <section className="shell creative-capabilities" id="services" aria-labelledby="services-heading">
            <div className="creative-section-heading">
              <div><SectionMark>Capabilities</SectionMark><h2 id="services-heading" data-reveal-text>What I build.</h2></div>
              <p data-reveal>End-to-end software solutions, from data and AI systems to full-stack products and internal tools.</p>
            </div>
            <div className="creative-capability-list">
              {capabilities.map(([Icon,first,second]) => <div key={first} data-reveal><Icon size={34} strokeWidth={1.35} aria-hidden="true"/><strong>{first}<br/>{second}</strong></div>)}
            </div>
            <div className="creative-disclosures">
              <details className="creative-disclosure" id="freelance-services">
                <summary>Explore freelance services <Plus size={21} aria-hidden="true"/></summary>
                <div className="service-list" data-motion-panel>
              {services.map((service, index) => {
                const Icon = serviceIcons[index]
                return <details key={service.id} className="service-item" data-reveal>
                  <summary><span className="eyebrow service-number">0{index + 1}</span><Icon size={23} aria-hidden="true" /><h3>{service.name}</h3><Plus size={22} className="service-toggle" aria-hidden="true" /></summary>
                  <div className="service-body">
                    <p>{service.summary}</p>
                    <ul>{service.deliverables.map((item) => <li key={item}>{item}</li>)}</ul>
                    <a className="text-link" href={`/?service=${encodeURIComponent(service.id)}#project-brief`}>Discuss this service <ArrowUpRight size={17} aria-hidden="true" /></a>
                  </div>
                </details>
              })}
            </div>
              </details>
              <details className="creative-disclosure" id="stack">
                <summary>Explore the technology stack <Plus size={21} aria-hidden="true"/></summary>
                <h3 className="creative-subheading">Tools I build with.</h3>
                <StackTabs />
              </details>
            </div>
          </section>

          <section className="creative-about" id="about" aria-labelledby="about-heading">
            <div className="shell creative-about-grid">
              <div className="creative-about-art" data-spotlight-target aria-hidden="true"><div className="about-orbit"/><div className="about-monogram">JM<span>/</span></div><p>ENGINEERING / WITH INTENT</p></div>
              <div className="creative-about-copy">
                <SectionMark>About</SectionMark>
                <h2 id="about-heading" data-reveal-text>Engineer. Problem solver.<br/><em>Product builder.</em></h2>
                <p data-reveal>I’m Jaydin Morrison, a software engineer who enjoys turning complex problems into practical, high-impact digital solutions.</p>
                <p data-reveal>My work spans software, data, computer vision and product development, with a focus on building systems that work in the real world.</p>
                <a href="#contact" className="site-button outline-button">Let&apos;s collaborate <ArrowUpRight size={17} aria-hidden="true"/></a>
              </div>
            </div>
          </section>

          <section className="creative-contact" id="contact" aria-labelledby="contact-heading" data-spotlight-target>
            <div className="creative-contact-terrain" aria-hidden="true"/>
            <div className="shell">
              <SectionMark>Get in touch</SectionMark>
              <h2 id="contact-heading" data-reveal-text><span className="kinetic-type-line" data-type-track="right">Let&apos;s build</span><br/> <span className="kinetic-type-line" data-type-track="left">something <em>meaningful.</em></span></h2>
              <div className="creative-contact-actions" data-reveal>
                <MagneticLink href="#project-brief" className="site-button primary-button">Start an enquiry <ArrowUpRight size={18} aria-hidden="true"/></MagneticLink>
                <SocialLinks />
                <a href={'mailto:'+email} className="contact-email">{email}</a>
              </div>
              <div className="creative-brief">
                <ProjectBrief />
                {formSiteKey && <EnquiryForm siteKey={formSiteKey}/>}
              </div>
            </div>
          </section>
        </main>
        <footer className="site-footer creative-footer"><div className="shell footer-inner"><span className="eyebrow">{new Date().getFullYear()} / JAYDIN MORRISON</span><SocialLinks/><a href="#top" className="back-top eyebrow">Back to top <ArrowUp size={16} aria-hidden="true"/></a></div></footer>
      </Experience>
    </div>
  )
}
