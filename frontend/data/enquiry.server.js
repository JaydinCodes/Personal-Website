export function enquiryConfig() {
  const siteKey = process.env.TURNSTILE_SITE_KEY?.trim()
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim()
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const from = process.env.ENQUIRY_FROM_EMAIL?.trim()
  return siteKey && secretKey && apiKey && from ? { siteKey, secretKey, apiKey, from } : null
}