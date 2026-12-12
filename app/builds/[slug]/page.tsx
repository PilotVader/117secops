import { redirect } from "next/navigation"
import buildsProjects from "@/public/data/builds-projects.json"

export function generateStaticParams() {
  return buildsProjects.map((build) => ({ slug: build.slug }))
}

export default function BuildRedirect() {
  redirect("/projects/?category=ai-builds")
}
