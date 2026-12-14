import Home from '@/components/Home'
import StructuredData from '@/components/StructuredData'
import { homeTitle, homeDescription, socialMetadata, websiteSchema } from '@/data/seo'

export const metadata = socialMetadata({title:homeTitle,description:homeDescription})

export default function Page() {
  return <>
    <link rel="preload" as="image" href="/approved-globe.webp"/>
    <StructuredData value={websiteSchema()}/>
    <Home />
  </>
}
