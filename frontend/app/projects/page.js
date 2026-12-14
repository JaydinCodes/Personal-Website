import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import SiteNav from '@/components/layout/SiteNav'
import { Experience } from '@/components/Experience'
import { ProjectGallery } from '@/components/PortfolioControls'

export const metadata = {
  title: 'All projects',
  description: 'Explore Jaydin Morrison’s software engineering projects, websites and case studies.',
  alternates: { canonical: '/projects' },
}

export default function ProjectsPage() {
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <SiteNav/>
    <Experience>
      <main className="creative-archive" id="main-content" tabIndex={-1}>
        <header className="shell creative-archive-intro">
          <Link href="/#projects" className="text-link"><ArrowLeft size={17} aria-hidden="true"/> Featured work</Link>
          <p className="eyebrow creative-mark"><span/>THE COMPLETE COLLECTION</p>
          <h1>All projects<span>.</span></h1>
          <p>Explore the products, experiments and systems behind the selected work.</p>
        </header>
        <ProjectGallery/>
      </main>
    </Experience>
  </>
}
