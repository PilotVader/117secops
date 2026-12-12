import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"

export default function Footer() {
  return (
    <footer className="bg-background py-5 border-t border-border">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="flex items-center">
              <div className="relative w-[3.6rem] h-[3.6rem]">
                <Image
                  src="/images/117-corporation.png"
                  alt="117 SECOPS Logo"
                  fill
                  className="object-contain"
                />
              </div>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs">
              Cybersecurity professional specializing in protecting digital assets from evolving threats.
            </p>
                         <div className="pt-0">
              <Button size="sm" className="cyber-border bg-transparent text-foreground hover:bg-purple-600 hover:text-white" asChild>
                <a href="https://www.linkedin.com/in/otori-samson/" target="_blank" rel="noopener noreferrer">
                  Contact Me
                </a>
              </Button>
            </div>
          </div>
          <div>
            <h3 className="font-medium text-sm mb-2 text-foreground">Quick Links</h3>
            <ul className="space-y-0.5">
              <li>
                <Link href="/" className="text-sm text-muted-foreground hover:text-primary">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-sm text-muted-foreground hover:text-primary">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/projects" className="text-sm text-muted-foreground hover:text-primary">
                  Projects
                </Link>
              </li>
              <li>
                <Link href="/certifications" className="text-sm text-muted-foreground hover:text-primary">
                  Certifications
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-sm text-muted-foreground hover:text-primary">
                  About
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-sm mb-2 text-foreground">117 SecOps Focus</h3>
            <ul className="space-y-0.5">
              <li className="text-sm text-muted-foreground">SOC operations</li>
              <li className="text-sm text-muted-foreground">Detection engineering</li>
              <li className="text-sm text-muted-foreground">Incident response</li>
              <li className="text-sm text-muted-foreground">Threat hunting</li>
              <li className="text-sm text-muted-foreground">Vulnerability management</li>
              <li className="text-sm text-muted-foreground">Cyber Essentials</li>
              <li className="text-sm text-muted-foreground">Offensive security</li>
              <li className="text-sm text-muted-foreground">AI and agent security</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border mt-5 pt-3 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} 117 SecOps. Security work, documented clearly.
          </p>
        </div>
      </div>
    </footer>
  )
}
