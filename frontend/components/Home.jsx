import { ArrowDown, ArrowUp, ArrowUpRight, Cable, ChartNoAxesCombined, Crosshair, Globe2, PanelsTopLeft, Plus, Sparkles, Workflow } from 'lucide-react'
import { email, github, linkedin } from '@/data/case-studies'
import { enquiryConfig } from '@/data/enquiry.server'
import { services } from '@/data/site'
import HeroArtwork from './HeroArtwork'
import ArchitectureStudio from './ArchitectureStudio'
import { ProjectPlayground } from './ProjectPlayground'
import SiteNav from './layout/SiteNav'
import { Experience, MagneticLink } from './Experience'
import { FeaturedWork, ProjectGallery, StackTabs, TechnologyStrip } from './PortfolioControls'
import EnquiryForm from './EnquiryForm'
import ProjectBrief from './ProjectBrief'

const serviceIcons = [Globe2, PanelsTopLeft, Workflow, Sparkles, Cable, ChartNoAxesCombined]

function SectionMark({ number, children }) {
  return <p className="eyebrow section-mark"><span>{number} /</span> {children}</p>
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
    <div id="top" className="site-home experiment-home">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteNav />
      <Experience>
        <main id="main-content" tabIndex={-1}>
          <section className="hero studio-hero experiment-hero" aria-labelledby="hero-title">
            <div className="hero-grid" aria-hidden="true" />
            <div className="hero-orbits" aria-hidden="true"><span className="hero-orbit" /><span className="hero-orbit" /><span className="hero-orbit" /></div>
            <HeroArtwork />
            <div className="shell hero-inner">
              <div className="hero-copy">
                <p className="eyebrow hero-kicker" data-hero-enter><span className="status-beacon" /> AVAILABLE FOR FREELANCE <span className="hero-edition">/ SOFTWARE ENGINEERING</span></p>
                <h1 id="hero-title" aria-label="Jaydin Morrison.">
                  <span className="hero-line" aria-hidden="true"><span data-hero-letter>J</span><span data-hero-letter>A</span><span data-hero-letter>Y</span><span data-hero-letter>D</span><span data-hero-letter>I</span><span data-hero-letter>N</span></span>{' '}
                  <span className="hero-line hero-outline" aria-hidden="true"><span data-hero-letter>M</span><span data-hero-letter>O</span><span data-hero-letter>R</span><span data-hero-letter>R</span><span data-hero-letter>I</span><span data-hero-letter>S</span><span data-hero-letter>O</span><span data-hero-letter>N</span><span className="hero-dot" data-hero-letter>.</span></span>
                </h1>
                <p className="hero-role" data-hero-enter>Software engineer <span>&amp;</span> digital builder<span className="hero-role-period">.</span></p>
                <p className="hero-description" data-hero-enter>I build things you can use, test and explore. From computer vision and risk engines to digital products.</p>
                <div className="hero-actions" data-hero-enter>
                  <MagneticLink href="#projects" className="site-button primary-button">View projects <ArrowDown size={17} aria-hidden="true" /></MagneticLink>
                  <MagneticLink href="#contact" className="site-button outline-button">Let&apos;s collaborate <ArrowUpRight size={18} aria-hidden="true" /></MagneticLink>
                </div>
              </div>
              <div className="hero-index eyebrow" aria-hidden="true"><Crosshair size={16} /> <span>01 / SYSTEMS AS SCULPTURE</span></div>
              <div className="hero-bottom" data-hero-enter><SocialLinks /><a className="hero-lab-link eyebrow" href="#playground">TRY THE ENGINEERING LAB <ArrowUpRight size={15} aria-hidden="true" /></a><span className="hero-location eyebrow">CAPE TOWN / SOUTH AFRICA</span><a href="#about" className="hero-scroll" aria-label="Scroll to About" title="Scroll to About"><ArrowDown size={19} aria-hidden="true" /></a></div>
            </div>
          </section>

          <TechnologyStrip />

          <ProjectPlayground />

          <section className="shell site-section about-grid" id="about" aria-labelledby="about-heading">
            <div className="about-head">
              <SectionMark number="01">About</SectionMark>
              <h2 className="section-title" id="about-heading" data-reveal-text>Complex problems.<br /><em>Clear solutions.</em></h2>
            </div>
            <div className="about-body">
              <p data-reveal>I build interfaces, APIs, and workflows that replace manual work. I care about how systems fail, how we test them, and how easily the next person can change them.</p>
              <p data-reveal>I explore computer vision, distributed systems and quantitative computing — building practical software while learning how complex systems behave.</p>
              <div className="capability-grid" aria-label="Engineering focus areas">
                {[ [PanelsTopLeft, "Software engineering", "Applications & APIs"], [Crosshair, "Computer vision", "Intelligent systems"], [Cable, "Systems engineering", "Infrastructure & architecture"], [Workflow, "Automation", "Workflows & integrations"] ].map(([Icon, title, description]) => <div className="capability-card" key={title} data-reveal><Icon size={21} aria-hidden="true" /><strong>{title}</strong><span>{description}</span></div>)}
              </div>
              <a className="text-link" href="#projects">Explore the work <ArrowUpRight size={17} aria-hidden="true" /></a>
            </div>
          </section>

          <section className="work-section site-section" id="projects" aria-labelledby="projects-heading">
            <div className="shell section-heading work-editorial">
              <div><SectionMark number="02">Case studies</SectionMark><h2 className="section-title" id="projects-heading" data-reveal-text>Selected <em>work.</em></h2></div>
              <p data-reveal>Different problems. Different systems. Real work, with the engineering behind it.</p>
            </div>
            <FeaturedWork />
            <ProjectGallery />
          </section>

          <ArchitectureStudio />

          <section className="shell site-section services-section" id="services" aria-labelledby="services-heading">
            <div className="section-heading">
              <SectionMark number="03">Freelance services</SectionMark><h2 className="section-title" id="services-heading" data-reveal-text>What I can <em>build for you.</em></h2>
            </div>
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
          </section>

          <section className="stack-section site-section" id="stack" aria-labelledby="stack-heading">
            <div className="shell">
              <SectionMark number="04">Technology stack</SectionMark>
              <h2 className="section-title" id="stack-heading" data-reveal-text>Tools I <em>build with.</em></h2>
              <StackTabs />
            </div>
          </section>

          <section className="contact-section" id="contact" aria-labelledby="contact-heading">
            <div className="shell">
              <SectionMark number="05">Get in touch</SectionMark>
              <div className="contact-grid">
                <h2 className="contact-title" id="contact-heading" data-reveal-text>Have an idea?<br />Let&apos;s build it.</h2>
                <div className="contact-copy" data-reveal>
                  <MagneticLink href="#project-brief" className="site-button dark-button">Start an enquiry <ArrowUpRight size={18} aria-hidden="true" /></MagneticLink>
                  <a href={`mailto:${email}`} className="contact-email">{email}</a>
                </div>
              </div>
              <div className="contact-brief-frame" data-motion-panel><ProjectBrief /></div>
              {formSiteKey && <EnquiryForm siteKey={formSiteKey} />}
            </div>
          </section>
        </main>
        <footer className="site-footer"><div className="shell footer-inner"><span className="eyebrow">{new Date().getFullYear()} / JAYDIN MORRISON</span><SocialLinks /><a href="#top" className="back-top eyebrow">Back to top <ArrowUp size={16} aria-hidden="true" /></a></div></footer>
      </Experience>
    </div>
  )
}