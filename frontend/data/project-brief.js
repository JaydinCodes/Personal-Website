import { email } from './case-studies.js'
import { services } from './site.js'

export function projectBriefHref({ serviceId, goal, timeline, budget }) {
  const service = services.find((item) => item.id === serviceId)?.name ?? 'Not sure yet'
  const subject = `Project enquiry: ${service}`
  const body = [
    'Hi Jaydin,',
    '',
    `Service: ${service}`,
    `Goal: ${goal.trim()}`,
    `Timeline: ${timeline.trim() || 'Flexible / not set'}`,
    `Budget: ${budget.trim() || 'To discuss'}`,
    '',
    'Thanks!',
  ].join('\r\n')

  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.toWellFormed())}`
}