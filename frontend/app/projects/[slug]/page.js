import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowUpRight, Code2 } from 'lucide-react'
import ProjectVisual from '@/components/ProjectVisual'
import YoutubeDashboard from '@/components/YoutubeDashboard'
import SiteNav from '@/components/layout/SiteNav'
import { Experience } from '@/components/Experience'
import { ProjectTransitionLink } from '@/components/RouteTransitions'
import { projectRepo, projects } from '@/data/case-studies'
import { caseExperiences } from '@/data/case-experiences'
import { CaseArchitecture, CaseDecisions, CaseEvidence, CaseScope } from '@/components/CaseExperience'
import StructuredData from '@/components/StructuredData'
import { caseSchema, socialMetadata } from '@/data/seo'

function AnnotatedScreenshot({ capture, mobile = false }) {
  const number = mobile ? '02' : '01'
  const [left, top] = capture.note.point
  return <figure className={`walkthrough-figure${mobile ? ' walkthrough-mobile' : ''}`}>
    <p className="eyebrow walkthrough-device">{mobile ? 'Mobile' : 'Desktop'}</p>
    <div className="walkthrough-frame">
      <Image src={capture.src} alt={capture.alt} width={mobile ? 780 : 1120} height={mobile ? 1688 : 700} sizes={mobile ? '(max-width: 360px) 90vw, 280px' : '(max-width: 760px) 94vw, 850px'} />
      <span className="walkthrough-pin" style={{ left: `${left}%`, top: `${top}%` }} aria-hidden="true">{number}</span>
    </div>
    <figcaption><span className="eyebrow" aria-hidden="true">{number} /</span><div><strong>{capture.note.title}</strong><p>{capture.note.text}</p></div></figcaption>
  </figure>
}

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug)
  if (!project) return {}
  const url = `/projects/${project.slug}`
  return {
    title: project.title,
    description: project.description,
    ...socialMetadata({title:`${project.title} | Jaydin Morrison`,description:project.description,path:url,image:`/share/${project.slug}`,alt:`${project.title} — case study by Jaydin Morrison`}),
  }
}

export default async function ProjectPage({ params }) {
  const { slug } = await params
  const index = projects.findIndex((item) => item.slug === slug)
  if (index < 0) notFound()
  const project = projects[index]
  const source = projectRepo(project)
  const profile = caseExperiences[project.slug]
  const next = projects[(index + 1) % projects.length]
  const sections = [['The problem', project.problem], ['My contribution', project.contribution], ['Engineering challenge', project.challenge], ['Architecture', project.architecture]]

  return <>
    <StructuredData value={caseSchema(project)}/>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <SiteNav />
    <Experience><main id="main-content" className={`shell detail-page creative-detail${profile ? ' bespoke-detail' : ''}`} data-project={project.slug} data-case-style={profile?.style} tabIndex={-1}>
      <Link className="text-link detail-back" href="/projects"><ArrowLeft size={17} aria-hidden="true" /> All projects</Link>
      <div className={profile ? "case-opening" : "standard-case-opening"} data-spotlight-target={profile ? true : undefined}>
      <header className="detail-intro">
        <p className="eyebrow section-mark"><span>{project.number} /</span> {project.type}{project.status && <span className="detail-status"> / {project.status}</span>}</p>
        <h1>{project.slug === 'footballengineering' ? <><span className="case-title-word">Football</span><wbr/><span className="case-title-word">Engineering</span></> : project.title}</h1>
        {profile && <div className="case-thesis">{profile.thesis}</div>}
        <p>{project.description}</p>
        <div className="detail-actions">
          {project.demo && (project.preview || project.standaloneApp || profile?.style === 'education') && <a className="site-button primary-button" data-magnetic href={project.demo} target="_blank" rel="noreferrer">{project.standaloneApp ? 'Launch app' : 'Open live site'} <ArrowUpRight size={17} aria-hidden="true" /></a>}
          {source && <a className={`site-button ${project.preview || project.standaloneApp ? 'outline-button' : 'primary-button'}`} data-magnetic href={source} target="_blank" rel="noreferrer"><Code2 size={17} aria-hidden="true" /> View source <ArrowUpRight size={17} aria-hidden="true" /></a>}
          {project.demo && !project.preview && !project.standaloneApp && profile?.style !== 'education' && <a className="site-button outline-button" data-magnetic href={project.demo} target="_blank" rel="noreferrer">Open live preview <ArrowUpRight size={17} aria-hidden="true" /></a>}
          {project.slug === 'youtube-trending-analysis' && <a className="site-button outline-button" href="#youtube-demo">Explore dashboard <ArrowRight size={17} aria-hidden="true" /></a>}
        </div>
      </header>
      <div className={`detail-feature${project.tech.length ? '' : ' detail-feature-wide'}`} data-reveal>
        <ProjectVisual key={project.slug} project={project} />
        {project.tech.length > 0 && <aside className="detail-stack" aria-labelledby="detail-stack-heading">
          <h2 id="detail-stack-heading" className="eyebrow">Technology</h2>
          <ul>{project.tech.map((item) => <li key={item}>{item}</li>)}</ul>
        </aside>}
      {profile && <p className="case-visual-caption">Conceptual project illustration · not an application screenshot</p>}
      </div>
      {profile && <div className="case-opening-foot"><span className="eyebrow">{profile.eyebrow}</span><span>{profile.proof}</span></div>}
      </div>
      {profile && <nav className="case-chapter-nav" aria-label="Case study chapters"><a href="#case-decisions">01 / Decisions</a><a href="#case-system">02 / System</a><a href="#case-evidence">03 / Evidence</a></nav>}
      {profile && <><CaseDecisions profile={profile}/><CaseArchitecture profile={profile}/><CaseEvidence project={project} profile={profile}/></>}
      {project.showcase && !profile && <figure className="creative-detail-output" data-reveal><Image src={project.showcase.src} alt={project.showcase.alt} width={1200} height={600} sizes="(max-width: 760px) 94vw, 1100px" style={{width:"100%",height:"auto"}}/><figcaption>{project.showcase.label}</figcaption></figure>}
      {project.preview && <section className="detail-walkthrough" aria-labelledby="walkthrough-heading">
        <h2 id="walkthrough-heading" data-reveal-text>Interface walkthrough</h2>
        <div className="walkthrough-pair" data-reveal>
          <AnnotatedScreenshot capture={project.preview} />
          <AnnotatedScreenshot capture={project.preview.mobile} mobile />
        </div>
      </section>}
      {project.slug === 'youtube-trending-analysis' && <YoutubeDashboard />}
      {profile && <div className="case-editorial-heading case-technical-heading"><p className="eyebrow case-kicker"><span/>04 / TECHNICAL NOTES</p><h2 data-reveal-text>Behind the build.</h2></div>}
      <div className="detail-notes">{sections.map(([heading, text], sectionIndex) => <section key={heading}><span className="eyebrow">0{sectionIndex + 1} /</span><h2 data-reveal-text>{heading}</h2><p data-reveal>{text}</p></section>)}</div>
      {project.screenshot && <figure className="detail-screenshot" data-reveal>
        <Image src="/cipher-regression.png" width={1477} height={576} sizes="(max-width: 760px) 94vw, 980px" alt="TuringBot screenshot showing the fitted curve against noise samples" />
        <figcaption>Symbolic regression run from the <a href={project.screenshot} target="_blank" rel="noreferrer">project repository <ArrowUpRight size={14} aria-hidden="true" /></a></figcaption>
      </figure>}
      {profile && <CaseScope profile={profile}/>}
      <div className="detail-next">
        <Link href="/#project-brief" className="text-link">Discuss a project <ArrowUpRight size={17} aria-hidden="true" /></Link>
        <ProjectTransitionLink href={`/projects/${next.slug}`} className="next-case" data-magnetic><span className="eyebrow">Next case study / {next.number}</span><strong>{next.title}</strong><ArrowRight size={29} aria-hidden="true" /></ProjectTransitionLink>
      </div>
    </main></Experience>
  </>
}