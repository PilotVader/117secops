import { SiteCopyright } from "@/components/site-copyright"
import Link from "next/link"
import Image from "next/image"
import { Github, Linkedin } from "lucide-react"
import { BackToTop } from "@/components/back-to-top"

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/blog", label: "Blog" },
  { href: "/projects", label: "Projects" },
  { href: "/certifications", label: "Certifications" },
  { href: "/about", label: "About" },
]

export default function Footer() {
  return (
    <footer className="bg-background px-4 py-8 md:px-6">
      {/* Mobile footer: soft grey rounded panel in light mode, dark panel in dark mode. */}
      <div className="md:hidden rounded-2xl border border-zinc-200 bg-zinc-100 px-6 pb-6 pt-7 text-zinc-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
        <div className="text-xl font-bold text-zinc-900 dark:text-white">117Secops</div>
        <div className="mt-1.5 text-[14px] leading-6 text-zinc-600 dark:text-zinc-400">Security operations, projects and research.</div>

        <nav aria-label="Footer navigation" className="mt-4">
          <ul className="flex flex-wrap gap-x-5">
            {footerLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-[44px] items-center text-[15px] font-medium text-zinc-800 hover:text-purple-700 dark:text-zinc-200 dark:hover:text-purple-300">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-1 flex items-center gap-1 -ml-2.5">
          <a
            href="https://www.linkedin.com/in/otori-samson/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-zinc-700 transition-colors hover:text-purple-700 dark:text-zinc-300 dark:hover:text-purple-300"
          >
            <Linkedin className="h-5 w-5" aria-hidden="true" />
          </a>
          <a
            href="https://github.com/PilotVader"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-zinc-700 transition-colors hover:text-purple-700 dark:text-zinc-300 dark:hover:text-purple-300"
          >
            <Github className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-zinc-300 pt-4 dark:border-white/10">
          <div className="text-[14px] leading-5 text-zinc-600 dark:text-zinc-400"><SiteCopyright /></div>
          <BackToTop />
        </div>
      </div>

      {/* Desktop footer: same soft grey as the mobile panel in light mode; dark mode keeps the card colour. */}
      <div className="container mx-auto hidden md:block">
        <div className="rounded-xl border border-zinc-200 bg-zinc-100 px-6 py-8 shadow-sm dark:border-border dark:bg-card md:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <div className="relative hidden h-10 w-10 shrink-0 sm:block">
                  <Image
                    src="/images/117-corporation.png"
                    alt="117 SecOps logo"
                    fill
                    className="object-contain"
                  />
                </div>
                <p className="text-xl font-semibold text-foreground sm:text-lg">Samson&apos;s Portfolio</p>
              </div>
              <p className="mt-3 text-base leading-6 text-muted-foreground sm:mt-2 sm:text-sm">
                Cybersecurity professional building, breaking, and securing digital systems.
              </p>
            </div>

            <nav aria-label="Footer navigation" className="lg:pt-2">
              <ul className="flex flex-wrap items-center gap-x-6 gap-y-3 text-base sm:gap-x-7 sm:text-sm lg:justify-center">
              <li>
                <Link href="/" className="text-muted-foreground hover:text-primary">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-muted-foreground hover:text-primary">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/projects" className="text-muted-foreground hover:text-primary">
                  Projects
                </Link>
              </li>
              <li>
                <Link href="/certifications" className="text-muted-foreground hover:text-primary">
                  Certifications
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-primary">
                  About
                </Link>
              </li>
              </ul>
            </nav>

            <div className="flex items-center gap-4 lg:pt-1">
              <a
                href="https://www.linkedin.com/in/otori-samson/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                <Linkedin className="h-5 w-5" aria-hidden="true" />
              </a>
              <a
                href="https://github.com/PilotVader"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                <Github className="h-5 w-5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-10 border-t-0 pt-0 text-center md:border-t md:border-border md:pt-4 md:text-left">
            <p className="text-sm text-muted-foreground">
              <SiteCopyright />
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
