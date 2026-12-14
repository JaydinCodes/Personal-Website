'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'

export default function CasePipeline({stages}) {
  const section=useRef(null)
  const id=useId()
  const [selected,setSelected]=useState(0)
  useEffect(()=>{
    const node=section.current
    if(!node || !('IntersectionObserver' in window)) return
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting && entry.intersectionRatio>=.12){
        node.dataset.flowVisible='true'
        observer.disconnect()
      }
    },{threshold:[0,.12]})
    observer.observe(node)
    return ()=>observer.disconnect()
  },[])
  return <div className="case-pipeline" ref={section} data-active-stage={selected}>
    <div className="case-pipeline-track" aria-hidden="true"><span/></div>
    <ol className="case-pipeline-stages">
      {stages.map(([number,title,description],index)=><li key={number} data-selected={selected===index}>
        <button type="button" aria-pressed={selected===index} aria-controls={id} onClick={()=>setSelected(index)}>
          <span className="case-stage-number">{number}</span><strong>{title}</strong><ArrowRight size={17} aria-hidden="true"/>
        </button>
        <p>{description}</p>
      </li>)}
    </ol>
    <p className="case-pipeline-focus" id={id} aria-live="polite"><span className="eyebrow">SELECTED STAGE</span> <strong>{stages[selected][1]}</strong> — {stages[selected][2]}</p>
    <p className="case-caption">Conceptual system walkthrough. Selecting a stage highlights the explanation; it does not execute the application.</p>
  </div>
}
