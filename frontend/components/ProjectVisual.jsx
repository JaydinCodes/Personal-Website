'use client'

import { useEffect, useRef } from 'react'

const bars = [36, 62, 49, 76, 54, 88, 66, 105, 81, 124, 102, 143, 112, 167]
const curves = [0, 1, 2, 3, 4, 5, 6, 7]

function SignalPath({ path, packets = false }) {
  return <>
    <path d={path} className="visual-guide" />
    <path d={path} className={`diagram-signal ${packets ? 'diagram-packets' : 'diagram-trace'}`} pathLength="100" stroke="currentColor" />
  </>
}

function WebsiteArt({ art }) {
  switch (art) {
    case 'kits':
      return <>
        <SignalPath path="M52 56h62l47 54h158l47-54h62M52 164h62l47-54m158 0 47 54h62" packets />
        <circle cx="240" cy="110" r="83" className="visual-guide" />
        <path d="m207 60 18-8q15 20 30 0l18 8 32 29-25 30-13-10v60h-54v-60l-13 10-25-30Z" fill="var(--diagram-bg)" stroke="currentColor" strokeWidth="2" />
        <path d="M229 78q11 10 22 0m-11 25v52m-9-32h18" fill="none" stroke="currentColor" opacity=".57" />
        {[52, 428].map((left) => [56, 164].map((top) => <rect key={`${left}-${top}`} className="diagram-node" x={left - 5} y={top - 5} width="10" height="10" fill="currentColor" />))}
      </>
    case 'coffee':
      return <>
        <SignalPath path="M49 142h98m191 0h93" packets />
        <ellipse cx="240" cy="172" rx="94" ry="17" className="visual-guide" />
        <path d="M177 104h116v16c0 29-21 49-44 49h-28c-24 0-44-20-44-49Zm116 9h13c25 0 24 34 0 34h-19" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M197 128h75c-3 17-14 27-31 27h-13c-15 0-26-10-31-27Z" fill="currentColor" opacity=".32" />
        {[213, 237, 261].map((left, index) => {
          const steam = `M${left} 88q-13-13 0-28t0-31`
          return <g key={left}><path d={steam} className="visual-guide" /><path d={steam} className="diagram-signal diagram-trace" style={{ '--diagram-delay': `${index * -720}ms` }} pathLength="100" stroke="currentColor" /></g>
        })}
        <circle cx="49" cy="142" r="6" fill="currentColor" /><circle cx="431" cy="142" r="6" fill="currentColor" />
      </>
    case 'academy':
      return <>
        <SignalPath path="M240 72v28H95v45m145-45v45m0-45h145v45" packets />
        <path d="m240 26 30 20-30 20-30-20Z" fill="var(--diagram-bg)" stroke="currentColor" strokeWidth="2" />
        <circle className="diagram-node" cx="240" cy="46" r="5" fill="currentColor" />
        {[95, 240, 385].map((left, index) => <g key={left}>
          <rect x={left - 38} y="146" width="76" height="42" rx="4" fill="currentColor" opacity=".14" />
          <rect x={left - 38} y="146" width="76" height="42" rx="4" fill="none" stroke="currentColor" />
          <circle className="diagram-node" style={{ '--diagram-delay': `${index * 400}ms` }} cx={left - 20} cy="167" r="4" fill="currentColor" />
          <path d={`M${left - 8} 162h26m-26 10h17`} stroke="currentColor" />
        </g>)}
      </>
    case 'lacquer':
      return <>
        <SignalPath path="M76 161C156 161 149 59 240 59s84 102 164 102" />
        {[112, 176, 240, 304, 368].map((left, index) => <g key={left} transform={`translate(${left} ${105 - (2 - Math.abs(index - 2)) * 12}) rotate(${(index - 2) * 8})`}>
          <path d="M-20 33v-48c0-29 40-29 40 0v48c0 9-40 9-40 0Z" fill="var(--diagram-bg)" stroke="currentColor" strokeWidth="1.5" />
          <path className="diagram-swatch" style={{ '--diagram-delay': `${index * -410}ms` }} d="M-15 25v-37c0-25 30-25 30 0v37c0 8-30 8-30 0Z" fill="currentColor" />
          <path d="M-7-20q7-9 14 0" stroke="var(--ink)" fill="none" opacity=".65" />
        </g>)}
      </>
    case 'scoreboard':
      return <>
        <SignalPath path="M47 75h55l24-23 24 23h180l24-23 24 23h55" />
        <path d="M60 181h360" className="visual-guide" />
        {[[128, 111], [211, 88], [294, 127]].map(([left, top], index) => <g key={left}>
          <rect x={left} y={top} width="58" height={181 - top} fill="currentColor" opacity=".17" />
          <rect className="diagram-bar" style={{ '--diagram-delay': `${index * -480}ms` }} x={left + 3} y={top + 3} width="52" height={178 - top} fill="currentColor" opacity={index === 1 ? '.75' : '.4'} />
          <path d={`M${left} ${top}h58v${181 - top}h-58Z`} stroke="currentColor" fill="none" />
        </g>)}
        <path className="diagram-node" d="m240 30 5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2Z" fill="currentColor" />
      </>
    default: return null
  }
}

export default function ProjectVisual({ project }) {
  const visual = useRef(null)

  useEffect(() => {
    const figure = visual.current
    if (!figure) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.25) figure.dataset.visualActive = 'true'
      else if (!entry.isIntersecting) delete figure.dataset.visualActive
    }, { threshold: [0, 0.25] })
    observer.observe(figure)
    return () => observer.disconnect()
  }, [project.slug])

  return (
    <figure ref={visual} className={`project-visual theme-${project.theme}`} aria-label={`${project.title}: ${project.flow.join(' to ')}`}>
      <div className="visual-top" aria-hidden="true"><span>FIG. {project.number}</span><span>PROJECT DIAGRAM</span></div>
      <svg className="visual-graphic" viewBox="0 0 480 220" aria-hidden="true">
        {(project.preview || project.art === 'academy') && <g className="diagram-web-art"><WebsiteArt art={project.art} /></g>}
        {project.art === 'book' && <>
          <path d="M30 110H450M240 22V198" className="visual-guide" />
          {curves.map((step) => <g key={step} style={{ '--diagram-delay': `${step * -180}ms` }}>
            <rect className="diagram-bid" x={224 - (step + 1) * 24} y={28 + step * 22} width={(step + 1) * 24} height="12" fill="currentColor" opacity={0.23 + step * 0.09} />
            <rect className="diagram-ask" x="256" y={28 + step * 22} width={(8 - step) * 24} height="12" fill="#a493ed" opacity={0.85 - step * 0.08} />
          </g>)}
        </>}
        {project.art === 'risk' && <>
          <path d="M30 176H450M240 25V176" className="visual-guide" />
          {curves.map((step) => <path key={step} d={`M30 175 C120 172 146 ${160 - step * 11} 207 ${78 - step * 7} S285 ${75 + step * 7} 313 117 S370 168 450 175`} fill="none" stroke="currentColor" opacity={0.26 + step * 0.09} />)}
          <path d="M105 43V176" stroke="#d9ff43" strokeDasharray="4 5" />
          <circle cx="105" cy="43" r="4" fill="#d9ff43" />
          <path className="diagram-signal diagram-trace" pathLength="100" d="M30 175 C120 172 146 105 207 43 S285 110 313 117 S370 168 450 175" stroke="currentColor" />
        </>}
        {project.art === 'trajectory' && <>
          <path d="M32 186H448M32 135H448M32 84H448M32 33H448" className="visual-guide" />
          <path d="m32 175 78-28 71 8 80-62 67 10 104-72" stroke="currentColor" strokeWidth="2" fill="none" />
          <path className="diagram-signal diagram-trace" pathLength="100" d="m32 175 78-28 71 8 80-62 67 10 104-72" stroke="currentColor" />
          <path d="m32 175 78-28 71 8 80-62 67 10 104-72v155H32Z" fill="currentColor" opacity=".10" />
          {[[110, 147], [181, 155], [261, 93], [328, 103], [432, 31]].map(([left, top], index) => <circle className="diagram-node" style={{ '--diagram-delay': `${index * 390}ms` }} key={left} cx={left} cy={top} r="6" fill="currentColor" />)}
        </>}
        {project.art === 'football' && <>
          <rect x="45" y="22" width="390" height="176" rx="3" fill="none" stroke="currentColor" opacity=".6" />
          <path d="M240 22V198M45 65h65v90H45m390-90h-65v90h65" stroke="currentColor" fill="none" opacity=".55" />
          <circle cx="240" cy="110" r="31" stroke="currentColor" fill="none" opacity=".55" />
          <path className="visual-guide" d="M100 58 194 91 267 130 371 78" />
          <path className="diagram-signal diagram-trace" pathLength="100" d="M100 58 194 91 267 130 371 78" stroke="currentColor" />
          {[[100,58],[150,143],[194,91],[267,130],[371,78],[325,166]].map(([x,y],index) => <g key={x}>
            <rect x={x-11} y={y-16} width="22" height="32" fill="none" stroke="currentColor" opacity={index % 2 ? ".5" : ".9"} />
            <circle className="diagram-node" cx={x} cy={y} r="4" fill="currentColor" style={{ '--diagram-delay': index * 290 + 'ms' }} />
          </g>)}
          <circle cx="233" cy="105" r="4" fill="#f1f0ec" />
        </>}
        {project.art === 'flow' && <>
          <path d="M113 110H367M240 110V40m0 70v70" stroke="currentColor" strokeDasharray="4 6" fill="none" />
          <path className="diagram-signal diagram-packets" pathLength="100" d="M108 110H372M240 110V40M240 110v70" stroke="currentColor" />
          {[108, 240, 372].map((position, index) => <g key={position}><rect x={position - 34} y="76" width="68" height="68" rx="4" fill="#141715" stroke="currentColor" /><path d={`M${position - 13} ${101 + index * 7}h26m-26 10h17`} stroke="currentColor" strokeWidth="2" /></g>)}
          <circle cx="240" cy="40" r="6" fill="currentColor" /><circle cx="240" cy="180" r="6" fill="currentColor" />
        </>}
        {project.art === 'video' && <>
          <path d="M70 110H410M244 110 325 50m-81 60 81 60" stroke="currentColor" strokeDasharray="4 6" fill="none" />
          <path className="diagram-signal diagram-packets" pathLength="100" d="M70 110H351M224 110 350 50M224 110l126 60" stroke="currentColor" />
          <rect x="47" y="88" width="62" height="44" rx="4" fill="#171322" stroke="currentColor" /><path d="m72 99 17 11-17 11z" fill="currentColor" />
          {[50, 110, 170].map((top, index) => <g key={top}><rect x="318" y={top - 14} width="66" height="28" fill="#171322" stroke="currentColor" /><circle className="diagram-node" style={{ '--diagram-delay': `${index * 460}ms` }} cx="333" cy={top} r="3" fill="currentColor" /><path d={`M343 ${top}h30`} stroke="currentColor" /></g>)}
          <path d="m224 90 20 20-20 20-20-20z" fill="currentColor" />
        </>}
        {project.art === 'bars' && <>
          <path d="M25 188H455M25 138H455M25 88H455M25 38H455" className="visual-guide" />
          {bars.map((height, index) => <rect className="diagram-bar" style={{ '--diagram-delay': `${index * -120}ms` }} key={index} x={30 + index * 30} y={188 - height} width="16" height={height} fill="currentColor" opacity={index % 3 === 0 ? 0.9 : 0.4} />)}
        </>}
        {project.art === 'cipher' && curves.map((step) => {
          const wave = `M30 ${51 + step * 17} Q85 ${5 + step * 24} 139 ${73 + step * 8} T242 ${104 - step * 6} T344 ${55 + step * 14} T450 ${90 + step * 12}`
          return <g key={step}>
            <path d={wave} stroke="currentColor" fill="none" opacity={0.24 + step * 0.1} />
            {step % 2 === 0 && <path className="diagram-signal diagram-trace" style={{ '--diagram-delay': `${step * -430}ms` }} pathLength="100" d={wave} stroke="currentColor" />}
          </g>
        })}
      </svg>
      <figcaption className="visual-bottom">{project.flow.map((item) => <span key={item}>{item}</span>)}</figcaption>
    </figure>
  )
}