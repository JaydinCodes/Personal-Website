import { email } from '../../../data/case-studies.js'
import { enquiryConfig } from '../../../data/enquiry.server.js'

const maxBytes = 24000
const action = 'portfolio-enquiry'

function reply(message, status) {
  return Response.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } })
}

async function readEnquiry(request) {
  if (!request.body || Number(request.headers.get('content-length')) > maxBytes) return null
  const decoder = new TextDecoder()
  let bytes = 0
  let body = ''
  for await (const chunk of request.body) {
    bytes += chunk.byteLength
    if (bytes > maxBytes) return null
    body += decoder.decode(chunk, { stream: true })
  }
  const input = JSON.parse(body + decoder.decode())
  if (!input || typeof input !== 'object') return null
  const values = Object.fromEntries(['name', 'email', 'message', 'token'].map((key) => [key, typeof input[key] === 'string' ? input[key].trim() : '']))
  if (!values.name || values.name.length > 100 || values.email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(values.email) || values.message.length < 10 || values.message.length > 4000 || !values.token || values.token.length > 2048) return null
  return values
}

export async function POST(request) {
  const config = enquiryConfig()
  if (!config) return reply('The form is unavailable. Please email me directly.', 503)

  const contentType = request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()
  const origin = URL.parse(request.headers.get('origin') || '')
  if (!origin || !['http:', 'https:'].includes(origin.protocol) || origin.host !== request.headers.get('host')) return reply('This enquiry must be submitted from the portfolio.', 403)
  if (contentType !== 'application/json') return reply('Unsupported request format.', 415)

  const enquiry = await readEnquiry(request).catch(() => null)
  if (!enquiry) return reply('Please check your name, email address, and message, then try again.', 400)

  try {
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: config.secretKey, response: enquiry.token }),
      signal: AbortSignal.timeout(6500),
    })
    if (!verification.ok) return reply('Verification is unavailable. Please try again or send an email.', 502)
    const check = await verification.json()
    if (!check.success || check.action !== action || check.hostname !== origin.hostname) return reply('Verification expired or failed. Please try again.', 403)

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: config.from, to: [email], reply_to: enquiry.email, subject: 'New portfolio enquiry', text: `Name: ${enquiry.name}\nEmail: ${enquiry.email}\n\n${enquiry.message}` }),
      signal: AbortSignal.timeout(6500),
    })
    if (response.ok) return reply('Your message was sent. Thanks for getting in touch.', 200)
  } catch {}

  return reply('Delivery is unavailable right now. Please email me directly.', 502)
}