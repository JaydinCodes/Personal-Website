import Image from 'next/image'
import { ArrowDown, ArrowUp, ArrowUpRight, Cable, ChartNoAxesCombined, Globe2, PanelsTopLeft, Sparkles, Workflow } from 'lucide-react'
import { email, github, linkedin, projects } from '@/data/case-studies'
import { enquiryConfig } from '@/data/enquiry.server'
import { services } from '@/data/site'
import HeroArtwork from './HeroArtwork'
import SiteNav from './layout/SiteNav'
import { Experience, MagneticLink } from './Experience'
import { StackTabs } from './PortfolioControls'
import { FeaturedShowcase } from './FeaturedShowcase'
import EnquiryForm from './EnquiryForm'
import ProjectBrief from './ProjectBrief'
import StudioClock from './StudioClock'

const serviceIcons = [Globe2, PanelsTopLeft, Workflow, Sparkles, Cable, ChartNoAxesCombined]

const disciplines = [
  'Custom Websites',
  'E-Commerce Storefronts',
  'Brand Experiences',
  'Full-Stack Applications',
  'Business Automation',
  'AI & Data Systems',
]

const processSteps = [
  ['01', 'Scope & Direction', 'Clarify the business goal, audience, and sharpest conversion path before designing a single screen.'],
  ['02', 'Design & Prototype', 'Craft distinctive art direction, responsive layouts, and interactive flows you can click through early.'],
  ['03', 'Engineer & Polish', 'Build fast, accessible production code with fluid motion, real data pipelines, and cross-device QA.'],
  ['04', 'Launch & Handover', 'Deploy, verify speed and SEO, and hand over a system your team can run with confidence.'],
]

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
      <div className="studio-grain" aria-hidden="true" />
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteNav />
      <Experience>
        <main id="main-content" tabIndex={-1}>
          <section className="hero creative-hero" aria-labelledby="hero-title">
            <div className="creative-hero-grid" aria-hidden="true" />
            <HeroArtwork />
            <div className="creative-terrain" aria-hidden="true" />
            <div className="shell hero-inner">
              <div className="hero-copy">
                <p className="eyebrow hero-kicker" data-hero-enter>JAYDIN MORRISON <span>/</span> CREATIVE ENGINEER &amp; WEB DEVELOPER</p>
                <h1 id="hero-title">
                  <span className="hero-line"><span data-hero-letter>I build digital</span></span>{' '}
                  <span className="hero-line"><span data-hero-letter>products and</span></span>{' '}
                  <span className="hero-line"><span data-hero-letter><em>intelligent systems.</em></span></span>
                </h1>
                <p className="hero-lead" data-hero-enter>
                  Distinctive websites, storefronts, and custom software — designed to earn trust and engineered to perform.
                </p>
                <div className="hero-actions" data-hero-enter>
                  <MagneticLink href="#projects" className="site-button primary-button">View work <ArrowDown size={17} aria-hidden="true" /></MagneticLink>
                  <MagneticLink href="#about" className="site-button outline-button">About me <ArrowUpRight size={17} aria-hidden="true" /></MagneticLink>
                </div>
              </div>
            </div>
            <div className="hero-studio-bar">
              <div className="shell hero-studio-bar-inner">
                <span className="studio-availability eyebrow"><i aria-hidden="true" />Available for select projects</span>
                <StudioClock />
                <a href="#projects" className="studio-scroll-cue eyebrow">Scroll to explore <ArrowDown size={13} aria-hidden="true" /></a>
              </div>
            </div>
          </section>

          <div className="studio-discipline-band" aria-hidden="true">
            <div className="studio-discipline-track">
              {[0, 1].map((pass) => (
                <ul key={pass} className="studio-discipline-list">
                  {disciplines.map((item) => <li key={`${pass}-${item}`} className="eyebrow"><span>/</span>{item}</li>)}
                </ul>
              ))}
            </div>
          </div>

          <section className="creative-work" id="projects" aria-labelledby="projects-heading">
            <div className="shell creative-section-heading creative-work-header">
              <div>
                <p className="eyebrow studio-kicker"><span>01 /</span> SELECTED WORK</p>
                <h2 id="projects-heading" data-reveal-text><span className="kinetic-type-line" data-type-track="right">Selected <em>projects.</em></span></h2>
              </div>
              <p className="studio-section-lead">Live client websites, storefronts, and custom software — shown on desktop and mobile so you can judge the craft firsthand.</p>
            </div>
            <FeaturedShowcase />
          </section>

          <section className="shell creative-capabilities" id="services" aria-labelledby="services-heading">
            <div className="creative-section-heading studio-services-header">
              <div>
                <p className="eyebrow studio-kicker"><span>02 /</span> SERVICES &amp; PROCESS</p>
                <h2 id="services-heading" data-reveal-text>What I <em>build.</em></h2>
              </div>
              <p className="studio-section-lead">One studio partner from art direction to production deployment — no agency handoffs or bloated retainers.</p>
            </div>

            <div className="studio-services-grid" data-motion-panel>
              {services.map((service, index) => {
                const Icon = serviceIcons[index]
                return (
                  <article key={service.id} className="studio-service-card" data-reveal data-spotlight-target>
                    <div className="studio-service-top">
                      <span className="eyebrow studio-service-num">0{index + 1}</span>
                      <span className="studio-service-icon" aria-hidden="true"><Icon size={21} strokeWidth={1.5} /></span>
                    </div>
                    <h3>{service.name}</h3>
                    <p>{service.summary}</p>
                    <ul className="studio-service-deliverables">
                      {service.deliverables.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                    <a className="text-link studio-service-cta" href={`/?service=${encodeURIComponent(service.id)}#project-brief`}>
                      Discuss this service <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  </article>
                )
              })}
            </div>

            <div className="studio-process" aria-labelledby="process-heading">
              <div className="studio-subhead">
                <p id="process-heading" className="eyebrow studio-kicker"><span>/</span> HOW WE WORK TOGETHER</p>
              </div>
              <ol className="studio-process-list">
                {processSteps.map(([step, title, detail]) => (
                  <li key={step} data-reveal>
                    <span className="eyebrow studio-process-step">{step}</span>
                    <h3>{title}</h3>
                    <p>{detail}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="studio-stack-block" id="stack" aria-labelledby="stack-heading">
              <div className="studio-subhead">
                <p id="stack-heading" className="eyebrow studio-kicker"><span>/</span> TECHNOLOGY STACK</p>
                <p className="studio-subhead-note">Modern web frameworks, backend services, and data tooling chosen for speed and longevity.</p>
              </div>
              <StackTabs />
            </div>
          </section>

          <section className="creative-about" id="about" aria-labelledby="about-heading">
            <div className="shell creative-about-grid">
              <div className="creative-about-art" data-spotlight-target>
                <div className="about-orbit" aria-hidden="true" />
                <Image
                  src="/jaydin-portrait.webp"
                  alt="Jaydin Morrison in profile"
                  fill
                  sizes="(max-width: 760px) 90vw, 480px"
                  className="about-portrait"
                />
                <div className="about-orbit about-orbit-front" aria-hidden="true" />
              </div>
              <div className="creative-about-copy">
                <p className="eyebrow studio-kicker"><span>03 /</span> CAPE TOWN · DESIGN &amp; ENGINEERING</p>
                <h2 id="about-heading" data-reveal-text>About <em>me.</em></h2>
                <p data-reveal>I’m Jaydin Morrison, a Cape Town software engineer and web designer. I help businesses turn ideas into standout websites, digital products, and practical automation.</p>
                <p className="about-secondary" data-reveal>Most teams split visual design and software engineering across separate people. I handle both — pairing editorial craft with reliable backend, data, and AI systems so what launches actually works in the real world.</p>
                <dl className="studio-proof-stats" data-reveal>
                  <div><dt>Shipped builds</dt><dd>{projects.length}+</dd></div>
                  <div><dt>Ownership</dt><dd>Design + Code</dd></div>
                  <div><dt>Studio base</dt><dd>Cape Town</dd></div>
                </dl>
                <MagneticLink href="#contact" className="site-button outline-button">Let&apos;s collaborate <ArrowUpRight size={17} aria-hidden="true" /></MagneticLink>
              </div>
            </div>
          </section>

          <section className="creative-contact" id="contact" aria-labelledby="contact-heading" data-spotlight-target>
            <div className="creative-contact-banner">
              <div className="creative-contact-terrain" aria-hidden="true" />
              <div className="shell">
                <p className="eyebrow studio-kicker"><span>04 /</span> START A CONVERSATION</p>
                <h2 id="contact-heading" data-reveal-text><span className="kinetic-type-line" data-type-track="right">Have a project</span><br /> <span className="kinetic-type-line" data-type-track="left">in <em>mind?</em></span></h2>
                <div className="creative-contact-actions" data-reveal>
                  <MagneticLink href="#project-brief" className="site-button primary-button">Start an enquiry <ArrowUpRight size={18} aria-hidden="true" /></MagneticLink>
                  <SocialLinks />
                  <a href={'mailto:' + email} className="contact-email">{email}</a>
                </div>
              </div>
            </div>
            <div className="shell">
              <div className="creative-contact-intake">
                <aside className="studio-intake-aside">
                  <span className="studio-availability eyebrow"><i aria-hidden="true" />Taking on new projects</span>
                  <h3>Tell me what you&apos;re building.</h3>
                  <p>Whether you need a flagship website, an online store, or a custom internal tool, share the goal and timeline and I&apos;ll reply with a clear next step.</p>
                  <ul className="studio-intake-points">
                    <li>Direct collaboration — no account managers or handoffs</li>
                    <li>Clear scope, timeline, and transparent deliverables</li>
                    <li>Based in Cape Town, working with clients worldwide</li>
                  </ul>
                </aside>
                <div className="creative-brief">
                  <ProjectBrief />
                  {formSiteKey && <EnquiryForm siteKey={formSiteKey} />}
                </div>
              </div>
            </div>
          </section>
        </main>
        <footer className="site-footer creative-footer">
          <div className="shell footer-inner">
            <span className="eyebrow">{new Date().getFullYear()} / JAYDIN MORRISON · CAPE TOWN</span>
            <a href="#top" className="back-top eyebrow">Back to top <ArrowUp size={16} aria-hidden="true" /></a>
          </div>
        </footer>
      </Experience>
    </div>
  )
}
