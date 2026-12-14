'use client'

import { useEffect, useRef, useState } from 'react'

// The exact globe art is isolated from the approved portfolio concept.
// CSS animation preserves this composition on every device, including without WebGL.
export default function HeroArtwork() {
  const stage = useRef(null)
  const [visible,setVisible] = useState(false)
  const [pageVisible,setPageVisible] = useState(true)
  const [motion,setMotion] = useState(null)
  const [enabled,setEnabled] = useState(true)
  const running = motion === true && enabled && visible && pageVisible
  const state = motion === null ? 'initial' : running ? 'running' : 'paused'
  useEffect(() => {
    const node=stage.current
    const hero=node.closest('.hero')
    const preference=window.matchMedia('(prefers-reduced-motion: no-preference)')
    let frame=0
    const syncPreference=()=>setMotion(preference.matches)
    const syncVisibility=()=>setPageVisible(!document.hidden)
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.05})
    observer.observe(node)
    syncPreference()
    syncVisibility()
    preference.addEventListener('change',syncPreference)
    document.addEventListener('visibilitychange',syncVisibility)
    function move(event) {
      if(event.pointerType!=='mouse'||node.dataset.motionState!=='running')return
      const bounds=hero.getBoundingClientRect()
      const x=Math.max(0,Math.min(1,(event.clientX-bounds.left)/Math.max(1,bounds.width)))
      const y=Math.max(0,Math.min(1,(event.clientY-bounds.top)/Math.max(1,bounds.height)))
      cancelAnimationFrame(frame)
      frame=requestAnimationFrame(()=>{
        node.style.setProperty('--scene-x',(x*100).toFixed(1)+'%')
        node.style.setProperty('--scene-y',(y*100).toFixed(1)+'%')
        node.style.setProperty('--art-shift-x',((x-.5)*18).toFixed(1)+'px')
        node.style.setProperty('--art-shift-y',((y-.5)*14).toFixed(1)+'px')
      })
    }
    function reset() {
      cancelAnimationFrame(frame)
      for(const key of ['--scene-x','--scene-y','--art-shift-x','--art-shift-y'])node.style.removeProperty(key)
    }
    hero.addEventListener('pointermove',move,{passive:true})
    hero.addEventListener('pointerleave',reset)
    return ()=>{
      observer.disconnect()
      cancelAnimationFrame(frame)
      preference.removeEventListener('change',syncPreference)
      document.removeEventListener('visibilitychange',syncVisibility)
      hero.removeEventListener('pointermove',move)
      hero.removeEventListener('pointerleave',reset)
    }
  },[])
  return <>
    <div ref={stage} className="hero-stage creative-stage" data-scene="still" data-motion-state={state} aria-hidden="true">
      <div className="hero-art-frame">
        <div className="hero-atmosphere"/>
        <div className="scene-object"><div className="sculpture-still"/></div>
        <div className="scene-rotor"><i/><i/><i/></div>
        <div className="creative-orbit-flare"/>
        <span className="art-cross cross-tl">+</span><span className="art-cross cross-br">+</span>
        <div className="creative-art-label eyebrow">COMPUTER VISION<br/>DATA SYSTEMS<br/>FULL-STACK<br/>PRODUCT ENGINEERING</div>
      </div>
    </div>
    {motion===true && <button type="button" className="hero-motion-control eyebrow" aria-label="Ambient motion" aria-pressed={enabled} onClick={()=>setEnabled(value=>!value)}><span className="motion-control-dot"/>Motion {enabled?'on':'off'}</button>}
  </>
}
