'use client'

import { useState } from 'react'
import { youtubeDays } from '@/data/youtube-dashboard'
import styles from './YoutubeDashboard.module.css'

const names = {1:'Film & animation',2:'Autos & vehicles',10:'Music',15:'Pets & animals',17:'Sports',20:'Gaming',22:'People & blogs',23:'Comedy',24:'Entertainment',25:'News & politics',26:'How-to & style',27:'Education',28:'Science & technology'}
const metrics = ['Category','Observations','Views','Likes','Comments']
const compact = new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1})
const full = new Intl.NumberFormat('en-US')
const sum = (groups,index) => groups.reduce((total,g)=>total+g[index],0)

export default function YoutubeDashboard(){
  const [category,setCategory]=useState('all')
  const [period,setPeriod]=useState('all')
  const [metric,setMetric]=useState('2')
  const index=Number(metric)
  const days=youtubeDays.filter(d=>period==='all'||d.date===period)
  const filtered=days.map(d=>({...d,groups:d.groups.filter(g=>category==='all'||String(g[0])===category)}))
  const groups=filtered.flatMap(d=>d.groups)
  const daily=filtered.map(d=>({date:d.date,value:sum(d.groups,index)}))
  const peak=Math.max(1,...daily.map(d=>d.value))
  const categories=Object.entries(names).map(([id,name])=>({id,name,value:sum(groups.filter(g=>String(g[0])===id),index)})).filter(c=>c.value>0).sort((a,b)=>b.value-a.value)
  const hours=[5,6,7,8].map((i)=>sum(groups,i))
  const hourPeak=Math.max(1,...hours)
  return <section id="youtube-demo" className={styles.dashboard} aria-labelledby="youtube-demo-title">
    <header className={styles.header}>
      <div><p className={styles.kicker}>Interactive demo / Batch ETL</p><h2 id="youtube-demo-title">Trending intelligence.</h2><p>Explore historical YouTube engagement by category and trending date.</p></div>
      <span className={styles.tag}>14–20 NOV 2017</span>
    </header>
    <div className={styles.filters}>
      <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">All categories</option>{Object.entries(names).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>
      <label>Trending date<select value={period} onChange={e=>setPeriod(e.target.value)}><option value="all">All seven days</option>{youtubeDays.map(d=><option key={d.date} value={d.date}>{d.date}</option>)}</select></label>
      <label>Chart metric<select value={metric} onChange={e=>setMetric(e.target.value)}>{metrics.slice(1).map((m,i)=><option value={i+1} key={m}>{m}</option>)}</select></label>
      <button type="button" onClick={()=>{setCategory('all');setPeriod('all');setMetric('2')}}>Reset filters</button>
    </div>
    <div className={styles.kpis} aria-live="polite">{metrics.slice(1).map((m,i)=><div key={m}><span>{m}</span><strong title={full.format(sum(groups,i+1))}>{compact.format(sum(groups,i+1))}</strong></div>)}</div>
    <div className={styles.panels}>
      <section className={styles.panel}><h3>{metrics[index]} by trending date</h3><p>Daily snapshot totals</p><div className={styles.chart}>{daily.map(d=><div key={d.date} className={styles.day}><span>{compact.format(d.value)}</span><div className={styles.track}><div style={{height:(d.value/peak*100)+'%'}} /></div><span>{d.date.slice(8)} Nov</span></div>)}</div></section>
      <section className={styles.panel}><h3>Category rankings</h3><p>Top six categories by {metrics[index].toLowerCase()}</p><div className={styles.ranks}>{categories.slice(0,6).map(c=><div key={c.id}><div><span>{c.name}</span><strong>{compact.format(c.value)}</strong></div><div className={styles.rail}><i style={{width:(c.value/Math.max(1,categories[0].value)*100)+'%'}} /></div></div>)}{!categories.length&&<p>No observations for this selection.</p>}</div></section>
      <section className={styles.panel}><h3>Publication time</h3><p>Observation counts by source timestamp, six-hour bins</p><div className={styles.ranks}>{hours.map((v,i)=><div key={i}><div><span>{['00:00–05:59','06:00–11:59','12:00–17:59','18:00–23:59'][i]}</span><strong>{full.format(v)}</strong></div><div className={styles.rail}><i style={{width:(v/hourPeak*100)+'%'}} /></div></div>)}</div></section>
      <section className={styles.panel}><h3>From raw data to insight</h3><p>Project architecture</p><ol className={styles.pipeline}>{['Stage raw CSV','Extract daily batches','Normalize category fields','Aggregate for dashboard'].map((s,i)=><li key={s}><span>0{i+1}</span>{s}</li>)}</ol></section>
    </div>
    <footer className={styles.footer}>Source: <a href="https://github.com/JaydinCodes/Youtube-Trending-Video-Analysis/tree/main/transform" target="_blank" rel="noreferrer">transformed CSV batches</a>. Historical sample: 1,398 valid observations; 15 malformed rows excluded. Repeated videos can appear on multiple dates; view, like and comment totals are snapshot sums, not unique-video totals or new activity. No live API is used.</footer>
  </section>
}
