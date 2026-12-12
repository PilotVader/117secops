import Link from "next/link"
import Image from "next/image"
import { Github, Linkedin } from "lucide-react"

export default function Footer() {
  return (
    <footer className="bg-background px-4 py-8 md:px-6">
      <div className="container mx-auto">
        <div className="rounded-xl border border-border bg-card px-6 py-8 shadow-sm md:px-8">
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
              &copy; {new Date().getFullYear()} 117SecOps
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
