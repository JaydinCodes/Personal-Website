import { projects, siteUrl } from '@/data/case-studies'

export default function sitemap() {
  return [{ url: siteUrl }, ...projects.map(({ slug }) => ({ url: `${siteUrl}/projects/${slug}` }))]
}