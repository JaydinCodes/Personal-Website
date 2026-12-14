import '@fontsource-variable/space-grotesk/wght.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './atelier.css'
import './creative.css'
import './premium-motion.css'
import './case-experiences.css'
import { RouteTransitions } from '@/components/RouteTransitions'
import { siteUrl } from '@/data/case-studies'

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Jaydin Morrison | Software Engineer & Freelance Developer', template: '%s | Jaydin Morrison' },
  description:
    'Jaydin Morrison is a software engineer and freelance developer building digital products, intelligent systems, backend services and workflow automation.',
  openGraph: { type: 'website', siteName: 'Jaydin Morrison', locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><RouteTransitions>{children}</RouteTransitions></body>
    </html>
  )
}
