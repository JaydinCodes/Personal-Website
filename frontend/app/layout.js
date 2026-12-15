import '@fontsource-variable/space-grotesk/wght.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import './atelier.css'
import './creative.css'
import './premium-motion.css'
import './case-experiences.css'
import './production.css'
import { RouteTransitions } from '@/components/RouteTransitions'
import { siteUrl } from '@/data/case-studies'
import { homeTitle, homeDescription, socialMetadata } from '@/data/seo'

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: homeTitle, template: '%s | Jaydin Morrison' },
  description: homeDescription,
  ...socialMetadata({title:homeTitle,description:homeDescription}),
}

export default function RootLayout({ children }) {
  return (
    <html lang="en-ZA">
      <body><RouteTransitions>{children}</RouteTransitions></body>
    </html>
  )
}
