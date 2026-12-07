import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { POST } from '../app/api/enquiry/route.js'
import { projectBriefHref } from '../data/project-brief.js'

test('the project brief creates an encoded draft for the selected service', () => {
  const draft = new URL(projectBriefHref({ serviceId: 'apis', goal: 'Connect quotes & orders\nKeep the £ amounts intact.', timeline: 'Q2', budget: 'R15,000' }))
  assert.equal(draft.protocol, 'mailto:')
  assert.equal(draft.pathname, 'jaydenmorrison2017@gmail.com')
  assert.equal(draft.searchParams.get('subject'), 'Project enquiry: API development & integrations')
  assert.match(draft.searchParams.get('body'), /quotes & orders\nKeep the £ amounts intact\./u)
  assert.match(draft.searchParams.get('body'), /Timeline: Q2\r\nBudget: R15,000/u)

  const unsized = new URL(projectBriefHref({ serviceId: 'invalid', goal: 'A site', timeline: '', budget: '' }))
  assert.match(unsized.searchParams.get('body'), /Service: Not sure yet[\s\S]*Timeline: Flexible \/ not set\r\nBudget: To discuss/u)
})

const origin = 'https://portfolio.example'
const configuration = { TURNSTILE_SITE_KEY: 'test-site-key', TURNSTILE_SECRET_KEY: 'test-secret', RESEND_API_KEY: 'test-resend', ENQUIRY_FROM_EMAIL: 'Portfolio <enquiry@portfolio.example>' }
const enquiry = { name: 'Avery', email: 'avery@example.com', message: 'I am looking for help automating our monthly reports.', token: 'test-challenge' }
const previous = Object.fromEntries(Object.keys(configuration).map((key) => [key, process.env[key]]))

function request({ data = enquiry, from = origin, type = 'application/json' } = {}) {
  return new Request(`${origin}/api/enquiry`, { method: 'POST', headers: { origin: from, host: 'portfolio.example', 'content-type': type }, body: JSON.stringify(data) })
}

afterEach(() => {
  mock.restoreAll()
  for (const [key, value] of Object.entries(previous)) {
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
})

test('unconfigured form does not contact a provider', async () => {
  delete process.env.TURNSTILE_SITE_KEY
  const provider = mock.method(globalThis, 'fetch')
  assert.equal((await POST(request())).status, 503)
  assert.equal(provider.mock.callCount(), 0)
})

test('validation rejects cross-origin, unsupported and oversized requests', async () => {
  Object.assign(process.env, configuration)
  const provider = mock.method(globalThis, 'fetch')
  assert.equal((await POST(request({ from: 'https://another.example' }))).status, 403)
  assert.equal((await POST(request({ type: 'text/plain' }))).status, 415)
  assert.equal((await POST(request({ data: { ...enquiry, email: 'invalid' } }))).status, 400)
  assert.equal((await POST(request({ data: { ...enquiry, message: 'x'.repeat(25000) } }))).status, 400)
  assert.equal(provider.mock.callCount(), 0)
})

test('a token for another Turnstile hostname cannot send an email', async () => {
  Object.assign(process.env, configuration)
  const provider = mock.method(globalThis, 'fetch', async () => Response.json({ success: true, action: 'portfolio-enquiry', hostname: 'another.example' }))
  assert.equal((await POST(request())).status, 403)
  assert.equal(provider.mock.callCount(), 1)
})

test('verified enquiries use the fixed inbox and report delivery failures', async () => {
  Object.assign(process.env, configuration)
  let accepted = true
  const provider = mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.includes('siteverify')) return Response.json({ success: true, action: 'portfolio-enquiry', hostname: 'portfolio.example' })
    const payload = JSON.parse(options.body)
    assert.deepEqual(payload.to, ['jaydenmorrison2017@gmail.com'])
    assert.equal(payload.reply_to, enquiry.email)
    assert.equal(payload.from, configuration.ENQUIRY_FROM_EMAIL)
    assert.match(payload.text, /monthly reports/)
    return Response.json({}, { status: accepted ? 200 : 500 })
  })
  assert.equal((await POST(request())).status, 200)
  accepted = false
  assert.equal((await POST(request())).status, 502)
  assert.equal(provider.mock.callCount(), 4)
})