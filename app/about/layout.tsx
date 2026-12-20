import type { Metadata } from "next"

export const metadata: Metadata = {
  title: 'About',
  description: 'Samson Otori is a UK cybersecurity professional who shares his projects, lab updates and cybersecurity news on 117 SecOps.',
  openGraph: {
    title: 'About | 117 SecOps',
    description: 'Samson Otori is a UK cybersecurity professional who shares his projects, lab updates and cybersecurity news on 117 SecOps.',
    url: 'https://www.117secops.com/about',
    type: 'profile',
  },
  alternates: {
    canonical: 'https://www.117secops.com/about',
  },
}

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

