'use client'

import { useMemo, useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronRight, CircleDot, RotateCcw } from 'lucide-react'
import { ProjectTransitionLink } from './RouteTransitions'
import { initialBook, addLimitOrder, bookLevels, matchFrames, matchSummary, summarizeVideos, initialJobs, videoStages, advanceJobs } from '@/data/lab-engines.mjs'
import { demo as riskSample, metrics as riskMetrics, names as riskNames } from '@/data/lab-risk.mjs'

const experiments = [
  { slug:'order-matching-engine', number:'01', title:'Matching engine', type:'MARKET SYSTEMS', theme:'market', intro:'Send limit orders into a price-time-priority book and inspect the trades.' },
  { slug:'footballengineering', number:'02', title:'Football intelligence', type:'COMPUTER VISION', theme:'football', intro:'Step through a synthetic tracking sequence and see why unknown possession matters.' },
  { slug:'portfolio-simulation', number:'03', title:'Portfolio risk', type:'QUANTITATIVE SYSTEMS', theme:'risk', intro:'Compare simulated downside losses across three models and confidence levels.' },
  { slug:'youtube-trending-analysis', number:'04', title:'Data explorer', type:'DATA ENGINEERING', theme:'data', intro:'Explore the category and upload-time aggregations used by the ETL project.' },
  { slug:'video-platform', number:'05', title:'Video pipeline', type:'DISTRIBUTED SYSTEMS', theme:'pipeline', intro:'Move illustrative video jobs through a staged processing pipeline.' },
]
const money = (cents) => (cents/100).toFixed(2)
const percent = (value) => (100*value).toFixed(2)+'%'
const fmt = (number) => number.toLocaleString('en-US')
const players = [
  [13,49,'A'],[29,20,'A'],[33,75,'A'],[44,42,'A'],[37,58,'A'],
  [86,50,'B'],[70,20,'B'],[75,75,'B'],[59,41,'B'],[65,62,'B'],
]

function Reset({onClick}) {
  return <button type="button" className="lab-secondary" onClick={onClick}><RotateCcw size={15} aria-hidden="true" /> Reset demo</button>
}

function OrderDemo() {
  const [book,setBook] = useState(initialBook)
  const [side,setSide] = useState('buy')
  const [price,setPrice] = useState('100.10')
  const [quantity,setQuantity] = useState('10')
  const bids = bookLevels(book.orders,'buy')
  const asks = bookLevels(book.orders,'sell')
  const max = Math.max(1,...bids.map(x=>x.quantity),...asks.map(x=>x.quantity))
  const last = book.trades.at(-1)
  function submit(event) {
    event.preventDefault()
    const numericPrice = Number(price)
    const parsedQuantity = Number(quantity)
    const cents = Math.round(numericPrice*100)
    setBook((state)=>addLimitOrder(state,side,Math.abs(numericPrice*100-cents)<1e-6 ? cents : NaN,parsedQuantity))
  }
  return <div className="lab-demo-content market-demo">
    <div className="lab-stats">
      <div><span>Best bid</span><strong>{bids.length ? money(bids[0].price) : '—'}</strong></div>
      <div><span>Best ask</span><strong>{asks.length ? money(asks[0].price) : '—'}</strong></div>
      <div><span>Last trade</span><strong>{last ? money(last.price) : '—'}</strong></div>
    </div>
    <div className="lab-two-col">
      <div className="order-book">
        <p className="lab-mini-title">LIMIT ORDER BOOK</p>
        <div className="book-columns">
          {[['Bids',bids],['Asks',asks]].map(([label,levels])=><div key={label} className={'book-side '+label.toLowerCase()}>
            <p>{label}<span>Qty</span></p>
            {levels.slice(0,6).map((level)=><div key={level.price} className="book-level"><i style={{width:(level.quantity/max*100)+'%'}}/><span>{money(level.price)}</span><span>{level.quantity}</span></div>)}
            {!levels.length && <p className="lab-muted">No resting orders</p>}
          </div>)}
        </div>
        <div className="lab-trades">
          <p className="lab-mini-title">RECENT FILLS</p>
          {book.trades.slice(-3).reverse().map((trade)=><p key={trade.id} data-trade-row>#{trade.id} · {trade.quantity} @ {money(trade.price)} <span>resting #{trade.restingId}</span></p>)}
          {!book.trades.length && <p className="lab-muted">No fills yet. Try the default buy order.</p>}
        </div>
      </div>
      <form className="lab-order-form" onSubmit={submit}>
        <p className="lab-mini-title">ORDER TICKET</p>
        <label>Side<select value={side} onChange={(event)=>setSide(event.target.value)}><option value="buy">Buy</option><option value="sell">Sell</option></select></label>
        <label>Limit price<input type="number" min=".01" max="1000000" step=".01" required value={price} onChange={(event)=>setPrice(event.target.value)}/></label>
        <label>Quantity<input type="number" min="1" max="10000" step="1" required value={quantity} onChange={(event)=>setQuantity(event.target.value)}/></label>
        <button className="lab-primary" type="submit">Submit limit order <ArrowRight size={16} aria-hidden="true"/></button>
      </form>
    </div>
    <div className="lab-footer"><p role="status" className="lab-message">{book.message}</p><Reset onClick={()=>{setBook(initialBook());setSide('buy');setPrice('100.10');setQuantity('10')}}/></div>
  </div>
}

function FootballDemo() {
  const [frame,setFrame] = useState(0)
  const observation = matchFrames[frame]
  const summary = matchSummary(frame)
  return <div className="lab-demo-content">
    <div className="lab-stats"><div><span>Team A possession</span><strong data-possession-a>{summary.a===null?'—':summary.a+'%'}</strong></div><div><span>Team B possession</span><strong>{summary.b===null?'—':summary.b+'%'}</strong></div><div><span>Attribution coverage</span><strong data-coverage>{summary.coverage}%</strong></div></div>
    <div className="lab-pitch">
      <svg viewBox="0 0 600 300" role="img" aria-label={'Synthetic match frame '+(frame+1)+': '+observation.state}>
        <rect x="15" y="15" width="570" height="270" rx="5" fill="#174c3b" stroke="#b7f5cb" strokeOpacity=".7"/>
        <path d="M300 15V285M15 88H95V212H15M585 88H505V212H585" stroke="#b7f5cb" strokeOpacity=".65" fill="none"/>
        <circle cx="300" cy="150" r="43" stroke="#b7f5cb" strokeOpacity=".65" fill="none"/>
        {players.map(([x,y,team],index)=>{
          const px=15+5.7*Math.max(5,Math.min(95,x+Math.sin(frame*.8+index)*4))
          const py=15+2.7*Math.max(5,Math.min(95,y+Math.cos(frame*.55+index)*4))
          return <g key={index}><rect x={px-10} y={py-12} width="20" height="24" rx="3" fill="none" stroke={team==='A'?'#cafa77':'#94b5ff'} strokeOpacity=".8"/><circle cx={px} cy={py} r="6" fill={team==='A'?'#cafa77':'#94b5ff'}/></g>
        })}
        {observation.ball && <circle data-ball cx={15+5.7*observation.ball[0]} cy={15+2.7*observation.ball[1]} r="5" fill="#fff" stroke="#12251d" strokeDasharray={observation.state==='Interpolated'?'2 2':undefined}/>}
      </svg>
    </div>
    <div className="lab-possession-track" aria-hidden="true"><span style={{width:(summary.a||0)+'%'}}/><span style={{width:(summary.b||0)+'%'}}/></div>
    <p className="lab-muted">Possession is calculated over attributed observations only. Unknown: {summary.unknown}. Coverage is not detection accuracy.</p>
    <div className="lab-footer"><p role="status" className="lab-message">Frame {frame+1}/{matchFrames.length} · {observation.state} — {observation.note}</p><div className="lab-actions"><button type="button" className="lab-primary" disabled={frame===matchFrames.length-1} onClick={()=>setFrame(n=>n+1)}>Next observation <ChevronRight size={17} aria-hidden="true"/></button><Reset onClick={()=>setFrame(0)}/></div></div>
  </div>
}

function RiskDemo() {
  const [sample] = useState(riskSample)
  const [model,setModel] = useState('bootstrap')
  const [confidence,setConfidence] = useState(.95)
  const result = useMemo(()=>riskMetrics(sample.simulations[model],confidence),[sample,model,confidence])
  const histogram = useMemo(()=>{
    const min=-.09,max=.09,n=24
    const counts=Array(n).fill(0)
    for(const loss of result.losses) counts[Math.max(0,Math.min(n-1,Math.floor((loss-min)/(max-min)*n)))]++
    const peak=Math.max(1,...counts)
    return counts.map((count,index)=>({ height:100*count/peak,tail:min+(max-min)*(index+.5)/n>=result.varLoss }))
  },[result])
  return <div className="lab-demo-content">
    <div className="lab-stats"><div><span>Value at Risk</span><strong data-var>{percent(result.varLoss)}</strong></div><div><span>Conditional VaR</span><strong>{percent(result.cvar)}</strong></div><div><span>Simulated outcomes</span><strong>{fmt(result.losses.length)}</strong></div></div>
    <div className="lab-inline-controls"><label>Simulation model<select value={model} onChange={event=>setModel(event.target.value)}>{Object.keys(sample.simulations).map(key=><option value={key} key={key}>{riskNames[key]}</option>)}</select></label><label>Confidence level<select value={confidence} onChange={event=>setConfidence(Number(event.target.value))}><option value="0.9">90%</option><option value="0.95">95%</option><option value="0.99">99%</option></select></label></div>
    <div className="lab-chart"><p className="lab-mini-title">LOSS DISTRIBUTION / SYNTHETIC SAMPLE</p><div className="risk-histogram" role="img" aria-label="Histogram of synthetic loss outcomes. Highlighted bins are near or above the VaR threshold.">{histogram.map((bar,index)=><i key={index} data-tail={bar.tail} style={{height:bar.height+'%'}}/>)}</div><div className="chart-axis"><span>−9% or less</span><span>0%</span><span>+9% or more</span></div></div>
    <div className="lab-footer"><p className="lab-muted">Uses the project's deterministic web sample and original loss metrics. No market feed, R execution, portfolio advice or fabricated backtest.</p><Reset onClick={()=>{setModel('bootstrap');setConfidence(.95)}}/></div>
  </div>
}

function DataDemo() {
  const [period,setPeriod]=useState('All day')
  const [metric,setMetric]=useState('videos')
  const data=summarizeVideos(period,metric)
  const top=Math.max(1,...data.groups.map(group=>group.value))
  const total=data.groups.reduce((sum,group)=>sum+group.value,0)
  return <div className="lab-demo-content">
    <div className="lab-stats"><div><span>Sample rows</span><strong data-row-count>{data.rows}</strong></div><div><span>Categories</span><strong>{data.groups.length}</strong></div><div><span>Selected total</span><strong>{fmt(total)}</strong></div></div>
    <div className="lab-inline-controls"><label>Upload time<select value={period} onChange={event=>setPeriod(event.target.value)}>{['All day','Morning','Afternoon','Evening'].map(value=><option key={value}>{value}</option>)}</select></label><label>Measure<select value={metric} onChange={event=>setMetric(event.target.value)}><option value="videos">Video count</option><option value="likes">Total likes</option><option value="comments">Total comments</option></select></label></div>
    <div className="lab-chart"><p className="lab-mini-title">CATEGORY AGGREGATES</p><div className="data-bars">{data.groups.map(group=><div className="data-bar-row" key={group.category}><span>{group.category}</span><div><i style={{width:(group.value/top*100)+'%'}}/></div><strong>{fmt(group.value)}</strong></div>)}</div></div>
    <div className="lab-footer"><p className="lab-muted">Twelve invented rows, grouped in the browser. Demonstrates category and time filters from the batch ETL project, not actual YouTube statistics.</p><Reset onClick={()=>{setPeriod('All day');setMetric('videos')}}/></div>
  </div>
}

function VideoDemo() {
  const [jobs,setJobs]=useState(initialJobs)
  const [ticks,setTicks]=useState(0)
  const complete=jobs.filter(job=>job.stage===videoStages.length-1).length
  return <div className="lab-demo-content">
    <div className="lab-stats"><div><span>Jobs</span><strong>{jobs.length}</strong></div><div><span>Completed</span><strong data-completed-jobs>{complete}</strong></div><div><span>Simulation ticks</span><strong>{ticks}</strong></div></div>
    <div className="pipeline-board">{videoStages.map((stage,index)=><div className="pipeline-lane" key={stage}><p>{stage} <span>{jobs.filter(job=>job.stage===index).length}</span></p>{jobs.filter(job=>job.stage===index).map(job=><span className="pipeline-job" key={job.id}>JOB {String(job.id).padStart(2,'0')}</span>)}</div>)}</div>
    <div className="lab-footer"><p className="lab-muted">Conceptual queue simulation: one job advances per stage each tick. No uploads, real workers or production throughput measurements.</p><div className="lab-actions"><button type="button" className="lab-primary" disabled={complete===jobs.length} onClick={()=>{setJobs(advanceJobs);setTicks(n=>n+1)}}>Advance pipeline <ChevronRight size={16} aria-hidden="true"/></button><button type="button" className="lab-secondary" disabled={jobs.length>=8} onClick={()=>setJobs(current=>[...current,{id:current.length+1,stage:0}])}>Add job</button><Reset onClick={()=>{setJobs(initialJobs());setTicks(0)}}/></div></div>
  </div>
}

const components = {
  'order-matching-engine':OrderDemo,
  'footballengineering':FootballDemo,
  'portfolio-simulation':RiskDemo,
  'youtube-trending-analysis':DataDemo,
  'video-platform':VideoDemo,
}

function ExperimentPanel({experiment,caseStudy=false}) {
  const Demo=components[experiment.slug]
  return <div className="lab-panel" data-lab-theme={experiment.theme}>
    <div className="lab-panel-head"><div><p className="lab-mini-title"><CircleDot size={13} aria-hidden="true"/> EXPERIMENT {experiment.number} / {experiment.type}</p><h3>{experiment.title}</h3><p>{experiment.intro}</p></div><span className="lab-demo-tag">SIMULATION</span></div>
    <Demo key={experiment.slug}/>
    {!caseStudy && <ProjectTransitionLink className="lab-case-link" href={'/projects/'+experiment.slug}>Read the full case study <ArrowUpRight size={17} aria-hidden="true"/></ProjectTransitionLink>}
  </div>
}

export function ProjectPlayground() {
  const [selection,setSelection]=useState(experiments[0].slug)
  const experiment=experiments.find(item=>item.slug===selection)
  return <section id="playground" className="experiment-lab" aria-labelledby="playground-heading">
    <div className="shell lab-shell">
      <div className="lab-heading">
        <div><p className="eyebrow lab-kicker">THE LAB / INTERACTIVE SOFTWARE</p><h2 id="playground-heading" className="section-title" data-reveal-text>Don&apos;t just look.<br/><em>Try it.</em></h2></div>
        <p>Five experiments from my engineering work. Change the inputs, inspect the results and explore how each system behaves.</p>
      </div>
      <div className="lab-layout">
        <div className="lab-selector" role="group" aria-label="Choose an engineering experiment">
          {experiments.map(item=><button type="button" className="lab-select-button" data-lab-theme={item.theme} key={item.slug} aria-pressed={selection===item.slug} onClick={()=>setSelection(item.slug)}><span className="lab-select-number">{item.number}</span><span><strong>{item.title}</strong><small>{item.type}</small></span><ArrowUpRight size={17} aria-hidden="true"/></button>)}
        </div>
        <ExperimentPanel key={selection} experiment={experiment}/>
      </div>
      <p className="lab-caption">Browser-side teaching demos. They do not connect to trading venues, run live AI inference or access production services.</p>
    </div>
  </section>
}

export function CaseStudyDemo({slug}) {
  const experiment=experiments.find(item=>item.slug===slug)
  if(!experiment) return null
  return <section className="case-experiment" aria-labelledby="case-experiment-heading">
    <h2 id="case-experiment-heading">Interactive experiment</h2>
    <ExperimentPanel experiment={experiment} caseStudy/>
  </section>
}
