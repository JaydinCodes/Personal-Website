'use client'

import Script from 'next/script'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'

export default function EnquiryForm({ siteKey }) {
  const holder = useRef(null)
  const widget = useRef(null)
  const [scriptReady, setScriptReady] = useState(false)
  const [opened, setOpened] = useState(false)
  const [token, setToken] = useState('')
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    const turnstile = window.turnstile
    if (!scriptReady || !turnstile || !holder.current) return
    widget.current = turnstile.render(holder.current, {
      sitekey: siteKey,
      action: 'portfolio-enquiry',
      size: 'flexible',
      callback: setToken,
      'expired-callback': () => setToken(''),
      'error-callback': () => { setToken(''); setFeedback('Verification is unavailable. Please email me directly.') },
    })
    return () => turnstile.remove(widget.current)
  }, [scriptReady, siteKey])

  async function submit(event) {
    event.preventDefault()
    if (!token || pending) return
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    setPending(true)
    setFeedback('Sending your message...')
    try {
      const response = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: fields.name, email: fields.email, message: fields.message, token }) })
      const result = await response.json()
      setFeedback(result.message)
      if (response.ok) form.reset()
    } catch {
      setFeedback('Delivery is unavailable right now. Please email me directly.')
    } finally {
      setToken('')
      setPending(false)
      if (widget.current !== null) window.turnstile?.reset(widget.current)
    }
  }

  return <details className="enquiry-details" onToggle={(event) => { if (event.currentTarget.open) setOpened(true) }}>
    <summary>Send a message here <ArrowUpRight size={16} aria-hidden="true" /></summary>
    {opened && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={() => setScriptReady(true)} onError={() => setFeedback('Verification is unavailable. Please email me directly.')} />}
    <form className="enquiry-form" onSubmit={submit} aria-busy={pending}>
      <label>Your name <input name="name" autoComplete="name" maxLength={100} required /></label>
      <label>Your email <input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      <label className="enquiry-wide">What are you building? <textarea name="message" rows={4} minLength={10} maxLength={4000} required /></label>
      <div ref={holder} className="enquiry-wide" />
      <button type="submit" className="site-button dark-button" disabled={!token || pending}>Send enquiry <ArrowUpRight size={17} aria-hidden="true" /></button>
      <p className="enquiry-wide" role="status">{feedback}</p>
    </form>
  </details>
}