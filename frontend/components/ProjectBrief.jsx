'use client'

import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { projectBriefHref } from '@/data/project-brief'
import { services } from '@/data/site'

export default function ProjectBrief() {
  const [service, setService] = useState('')
  const [ready, setReady] = useState(false)
  const [draftOpened, setDraftOpened] = useState(false)

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('service')
    if (services.some(({ id }) => id === requested)) setService(requested)
    setReady(true)
  }, [])

  function openDraft(event) {
    event.preventDefault()
    const form = event.currentTarget
    const goal = form.elements.namedItem('goal')
    if (!goal.value.trim()) {
      goal.setCustomValidity('Enter a short project goal.')
      goal.reportValidity()
      return
    }

    const data = new FormData(form)
    const href = projectBriefHref({ serviceId: data.get('service'), goal: data.get('goal'), timeline: data.get('timeline'), budget: data.get('budget') })
    setDraftOpened(true)
    window.location.href = href
  }

  return <section id="project-brief" className="project-brief" aria-labelledby="brief-title">
    <h3 id="brief-title">Project brief</h3>
    <form onSubmit={openDraft}>
      <label className="brief-wide">Service
        <select name="service" value={service} onChange={(event) => setService(event.target.value)}>
          <option value="">Not sure yet</option>
          {services.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      <label className="brief-wide">What are you building?
        <textarea name="goal" rows={3} maxLength={400} required onInput={(event) => event.currentTarget.setCustomValidity('')} />
      </label>
      <label>Timeline <span>(optional)</span><input name="timeline" maxLength={65} /></label>
      <label>Budget <span>(optional)</span><input name="budget" maxLength={65} /></label>
      <div className="brief-wide brief-actions">
        <button className="site-button dark-button" type="submit" disabled={!ready}>Open email draft <ArrowUpRight size={17} aria-hidden="true" /></button>
        <p role="status">{draftOpened ? 'Continue in your email app. Nothing has been sent yet.' : ''}</p>
      </div>
    </form>
  </section>
}