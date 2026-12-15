import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import "../styles/prism-tailwind.css"
import { CyberHeader } from "@/components/cyber-header"
import Footer from "@/components/footer"
import { SocWorkspaceShell, WorkspaceProvider } from "@/components/modes/soc-shell"
import { TerminalWorkspaceShell } from "@/components/modes/terminal-shell"
import { getWorkspaceIndex } from "@/lib/workspace-index"
import { ThemeProvider } from "@/components/theme-provider"
import { ModeProvider } from "@/components/modes/mode-context"

const inter = Inter({ subsets: ["latin"] })

// Preview builds (preview.117secops.com, built from redesign/modes by
// .github/workflows/deploy-preview.yml) set NEXT_PUBLIC_SITE_ENV=preview so
// every page tells search engines not to index or follow it. Production builds
// leave the variable unset and keep the normal indexable robots settings.
const isPreview = process.env.NEXT_PUBLIC_SITE_ENV === 'preview'

const robots: Metadata['robots'] = isPreview
  ? {
      index: false,
      follow: false,
      nocache: true,
      googleBot: { index: false, follow: false, noimageindex: true },
    }
  : {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    }

export const metadata: Metadata = {
  metadataBase: new URL('https://www.117secops.com'),
  title: {
    template: '%s | 117 SecOps',
    default: '117 SecOps | Security Operations, Projects and Research'
  },
  description: "117 SecOps documents hands-on security operations, detection engineering, threat hunting, incident response, vulnerability management, and practical lab work.",
  keywords: ['cybersecurity', 'SOC analyst', 'DFIR', 'threat hunting', 'SIEM', 'Wazuh', 'Elastic', 'homelab', 'malware analysis', 'security infrastructure', 'EDR', 'incident response'],
  authors: [{ name: 'Samson Otori' }],
  creator: 'Samson Otori',
  publisher: '117 SecOps',
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    url: 'https://www.117secops.com',
    siteName: '117 SecOps',
    title: '117 SecOps | Security Operations, Projects and Research',
    description: '117 SecOps documents hands-on security operations, detection engineering, threat hunting, incident response, vulnerability management, and practical lab work.',
    images: [
      {
        url: '/images/117-corporation.png',
        width: 1200,
        height: 630,
        alt: '117 SecOps Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '117 SecOps | Security Operations, Projects and Research',
    description: '117 SecOps security operations, projects and research.',
        images: ['/images/117-corporation.png'],
  },
  robots,
  icons: {
    icon: [
      {
        url: "/images/117-corporation.png",
        href: "/images/117-corporation.png",
      },
    ],
  },
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Phase 6E: real content summary for the SOC Console workspace (quick jump, counts, status).
  const workspaceIndex = await getWorkspaceIndex()
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => { try { const q = new URLSearchParams(location.search).get('mode'); const saved = localStorage.getItem('117secops-mode'); const allowed = ['soc-console','studio','terminal','reader','classic']; const mode = allowed.includes(q) ? q : (allowed.includes(saved) ? saved : 'soc-console'); document.documentElement.dataset.mode = mode; } catch (_) {} })()`,
          }}
        />
        {/* Umami Analytics Script */}
        <script defer src="https://cloud.umami.is/script.js" data-website-id="1c0f224c-1fe0-4093-a4e2-c43cb8c84bfa"></script>
        {/* Structured Data - Organization */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: '117 SecOps',
              url: 'https://www.117secops.com',
              logo: '/images/117-corporation.png',
              sameAs: [
                'https://github.com/PilotVader',
                'https://www.linkedin.com/in/otori-samson/',
              ],
              description: 'Cybersecurity portfolio showcasing hands-on SOC analyst, DFIR, and threat hunting projects.',
            }),
          }}
        />
        {/* End Umami Analytics Script */}
      </head>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light" disableTransitionOnChange>
          <ModeProvider>
            <WorkspaceProvider index={workspaceIndex}>
              <div className="flex min-h-screen flex-col">
                <div className="shell-default"><CyberHeader /></div>
                {/* Phase 6E: SOC Console workspace (left rail, top bar, drawer, quick jump); no portfolio footer in SOC Console. */}
                <div className="shell-soc"><SocWorkspaceShell /></div>
                <TerminalWorkspaceShell>
                  <main className="site-main flex-1 pt-28">{children}</main>
                </TerminalWorkspaceShell>
                <div className="shell-default"><Footer /></div>
              </div>
            </WorkspaceProvider>
          </ModeProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
