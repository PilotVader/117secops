import { redirect } from "next/navigation"

export default function BuildsRedirect() {
  redirect("/projects/?category=ai-builds")
}
