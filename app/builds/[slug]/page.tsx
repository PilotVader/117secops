import { LegacyRedirect } from "@/components/legacy-redirect"
import buildsProjects from "@/public/data/builds-projects.json"

export function generateStaticParams() {
  return buildsProjects.map((build) => ({ slug: build.slug }))
}

export default function BuildRedirect() {
  return <LegacyRedirect destination="/projects/" label="Projects" />
}
