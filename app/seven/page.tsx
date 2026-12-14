import { notFound } from "next/navigation"
import { SevenGallery } from "@/components/modes/seven-gallery"

// Review page for the Seven pose set. Built only for the noindex preview; production builds return 404.
export const metadata = { title: "Seven pose set (preview)", robots: { index: false, follow: false } }

export default function SevenPosesPage() {
  if (process.env.NEXT_PUBLIC_SITE_ENV !== "preview") notFound()
  return <SevenGallery />
}
