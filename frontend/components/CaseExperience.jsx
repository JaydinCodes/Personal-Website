import Image from 'next/image'
import { ArrowUpRight, ArrowRight, ArrowDownRight } from 'lucide-react'
import CasePipeline from './CasePipeline'
import { youtubeDays, youtubeObservationCount, youtubeRejectedCount, youtubeSource } from '@/data/case-evidence'

const format=(value)=>value.toLocaleString('en-GB')

function SourceLink({href,children}) {
  return <a href={href} className="case-source-link" target="_blank" rel="noreferrer">{children} <ArrowUpRight size={15} aria-hidden="true"/></a>
}

export function CaseDecisions({profile}) {
  return <section className="case-story" id="case-decisions" aria-labelledby="case-decisions-heading">
    <div className="case-editorial-heading">
      <p className="eyebrow case-kicker"><span/>01 / DESIGN DECISIONS</p>
      <h2 id="case-decisions-heading" data-reveal-text>{profile.story}</h2>
    </div>
    <div className="case-decisions">
      {profile.decisions.map(([title,description],index)=><article key={title} data-reveal>
        <span className="eyebrow">0{index+1} /</span>
        <div><h3>{title}</h3><p>{description}</p></div>
      </article>)}
    </div>
  </section>
}

export function CaseArchitecture({profile}) {
  return <section className="case-architecture" id="case-system" aria-labelledby="case-system-heading">
    <div className="case-editorial-heading">
      <p className="eyebrow case-kicker"><span/>02 / SYSTEM WALKTHROUGH</p>
      <h2 id="case-system-heading" data-reveal-text>{profile.pipelineTitle}</h2>
    </div>
    <CasePipeline stages={profile.stages}/>
  </section>
}

function MatchingEvidence({profile}) {
  return <>
    <p className="case-evidence-label eyebrow">DOCUMENTED EXAMPLE / NOT LIVE TRADES</p>
    <div className="case-order-example">
      <div><span>Resting sell</span><strong>5 × 100.50</strong><p>Order #1</p></div>
      <ArrowRight className="case-trade-arrow" aria-hidden="true"/>
      <div><span>Crossing buy</span><strong>3 × 101.00</strong><p>Order #2</p></div>
      <ArrowRight className="case-trade-arrow" aria-hidden="true"/>
      <div className="case-trade-result"><span>Executed</span><strong>3 × 100.50</strong><p>2 units remain resting</p></div>
    </div>
    <p className="case-caption">The repository’s example illustrates a crossing buy against a resting sell. Execution uses the resting price, not the incoming limit.</p>
    <SourceLink href={profile.exampleSource}>Read the documented matching example</SourceLink>
  </>
}

function RiskEvidence({profile}) {
  const models=[
    ['MVN','Normal Monte Carlo','A baseline using historical means and a covariance matrix.'],
    ['BOOT','Historical bootstrap','Resamples historical return days to retain empirical outcomes.'],
    ['STRESS','Stress bootstrap','Scales volatility around the historical mean.'],
  ]
  return <>
    <p className="case-evidence-label eyebrow">MODEL COMPARISON / METHODOLOGY</p>
    <div className="case-risk-models">
      {models.map(([code,title,description])=><article key={code}>
        <span className="eyebrow">{code}</span><h3>{title}</h3><p>{description}</p>
      </article>)}
    </div>
    <div className="case-risk-note"><ArrowDownRight size={31} strokeWidth={1.5} aria-hidden="true"/><div><h3>Tail severity matters.</h3><p>The repository’s example findings report broadly similar normal and bootstrap VaR, but more severe bootstrap CVaR and wider stressed losses. These are reported qualitative findings, not an independently reproduced performance result.</p></div></div>
    <p className="case-caption">The standalone app can explore saved outcomes or a clearly labelled synthetic sample. No return forecast or invented backtest score is presented here.</p>
    <SourceLink href={profile.exampleSource}>Read the original model assumptions and findings</SourceLink>
  </>
}

function FootballEvidence({project,profile}) {
  return <>
    <p className="case-evidence-label eyebrow">RECORDED MATCH / REPOSITORY OUTPUT</p>
    <figure className="creative-detail-output case-football-output">
      <Image src={project.showcase.src} alt={project.showcase.alt} width={1200} height={600} sizes="(max-width: 760px) 90vw, 1100px" style={{width:'100%',height:'auto'}}/>
      <figcaption>{project.showcase.label} · development evidence, not independently validated accuracy</figcaption>
    </figure>
    <div className="case-evidence-states">
      <div><span className="case-state-mark observed"/><strong>Observed</strong><p>Ball evidence available.</p></div>
      <div><span className="case-state-mark interpolated"/><strong>Interpolated</strong><p>Short gap, explicitly flagged.</p></div>
      <div><span className="case-state-mark lost"/><strong>Lost / unknown</strong><p>No fabricated certainty.</p></div>
    </div>
    <SourceLink href={profile.exampleSource}>Inspect the original possession chart</SourceLink>
  </>
}

function AnalyticsEvidence() {
  const max=Math.max(...youtubeDays.map(day=>day.views))
  return <>
    <p className="case-evidence-label eyebrow">14–20 NOVEMBER 2017 / UK TRENDING SNAPSHOTS</p>
    <div className="case-data-summary">
      <div><strong>{format(youtubeObservationCount)}</strong><span>Accepted observations in export</span></div>
      <div><strong>{youtubeDays.length}</strong><span>Trending-date batches</span></div>
      <div><strong>{format(youtubeRejectedCount)}</strong><span>Rejected records reported</span></div>
    </div>
    <figure className="case-data-chart">
      <figcaption><strong>Snapshot views, by trending date</strong><span>Sum of source counters · zero-based relative bars</span></figcaption>
      <ol aria-label="Daily sums of snapshot view counters">
        {youtubeDays.map(day=><li key={day.date} data-day={day.date} data-views={day.views}>
          <span>{day.date.slice(8)} Nov</span><div className="case-data-track" aria-hidden="true"><i style={{'--bar-width':(day.views/max*100).toFixed(3)+'%'}}/></div><strong>{format(day.views)}</strong>
        </li>)}
      </ol>
    </figure>
    <p className="case-caption">Computed from the seven saved category aggregates in the dashboard source. Repeated videos can occur on different dates. These sums are neither daily new views nor unique viewer counts.</p>
    <SourceLink href={youtubeSource}>Inspect the historical dashboard data</SourceLink>
  </>
}

function EducationEvidence() {
  return <div className="case-education-offer">
    <p className="case-evidence-label eyebrow">PUBLIC OFFER / CAPS-ALIGNED TUTORING</p>
    <div className="case-education-grid">
      <div className="case-grade"><strong>8–12</strong><span>Grade range</span></div>
      <div><h3>Focused academic support.</h3><p>Mathematics</p><p>Mathematical Literacy</p><p>Physical Sciences</p></div>
    </div>
    <p className="case-caption">The public website describes focused sessions, targeted practice and learner progress. This is service information, not a claim of measured academic improvement.</p>
    <SourceLink href="https://projectodysseus.live/">Explore the actual tutoring website</SourceLink>
  </div>
}

const evidenceTitles={
  market:'A matching rule in action.',
  risk:'Different models. Different assumptions.',
  vision:'Show the evidence, not just the ambition.',
  analytics:'A window into the actual dataset.',
  education:'A real service for real learners.',
}
export function CaseEvidence({project,profile}) {
  return <section className="case-evidence" id="case-evidence" aria-labelledby="case-evidence-heading">
    <div className="case-editorial-heading">
      <p className="eyebrow case-kicker"><span/>03 / EVIDENCE &amp; METHODOLOGY</p>
      <h2 id="case-evidence-heading" data-reveal-text>{evidenceTitles[profile.style]}</h2>
    </div>
    <div className="case-evidence-body" data-motion-panel>
      {profile.style==='market' && <MatchingEvidence profile={profile}/>}
      {profile.style==='risk' && <RiskEvidence profile={profile}/>}
      {profile.style==='vision' && <FootballEvidence project={project} profile={profile}/>}
      {profile.style==='analytics' && <AnalyticsEvidence/>}
      {profile.style==='education' && <EducationEvidence/>}
    </div>
  </section>
}

export function CaseScope({profile}) {
  return <aside className="case-scope" aria-label="Current scope and source">
    <div><p className="eyebrow case-kicker"><span/>PROJECT SCOPE</p><h2>What this does — and doesn&apos;t — claim.</h2></div>
    <div><p>{profile.scope}</p><SourceLink href={profile.source}>{profile.sourceLabel}</SourceLink></div>
  </aside>
}
