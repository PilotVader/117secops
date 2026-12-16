"use client"
import { Credentials, Desk } from "@/components/modes/soc-investigation"
import { useSiteMode } from "@/components/modes/mode-context"

import { SocConsoleStrip } from "@/components/modes/soc-console-strip"
import { StudioCredentials, StudioNotice } from "@/components/modes/studio"
import { SherlockCredentials, SherlockNotice } from "@/components/modes/sherlock"
import { TerminalPrompt } from "@/components/modes/terminal-prompt"
import { ReaderHeading } from "@/components/modes/reader-heading"

import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Image from "next/image"
import PageTransition from "@/components/page-transition"
import { motion } from "framer-motion"
import { fadeIn, staggerContainer } from "@/lib/animations"
import Background3D from "@/components/3d-background"
import { Card } from "@/components/ui/card"
import { useMemo, useState, useEffect } from "react"
import { X } from "lucide-react"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { profile, sortCertifications } from "@/lib/profile"

export function CertificationsPage() {
  const [selectedCertificate, setSelectedCertificate] = useState<null | { name: string; image: string }>(null)

  const sortedCertifications = useMemo(() => sortCertifications(certifications), [])

  const { mode } = useSiteMode()
  if (mode === "reader") return <SherlockCredentials/>
  if (mode === "studio") return <StudioCredentials/>
  if (mode === "soc-console") return <Credentials/>
  return (
    <PageTransition>
      <Background3D />
      <SocConsoleStrip queue="credentials" title="Certifications" status="verified" className="relative pt-8" />
      <TerminalPrompt path="~/certs" command="ls certifications/" output="credentials  learning-path" className="relative pt-8" />
      <ReaderHeading section="Credentials" title="Certifications and the learning path behind them." className="relative pt-8" />
      <div className="px-4 pt-8">
        <div className="max-w-7xl mx-auto px-6">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Certifications" }]} />
        </div>
      </div>
      <div className="container mx-auto px-4 md:px-6 py-8">
        <motion.div
          className="flex flex-col items-center text-center space-y-4 mb-12"
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          <motion.h1 className="text-3xl md:text-5xl font-bold tracking-tighter text-gradient" variants={fadeIn}>
            Certifications
          </motion.h1>
          <motion.p className="text-xl text-muted-foreground max-w-3xl" variants={fadeIn}>
            Professional certifications and training across security, IT, and governance.
          </motion.p>
        </motion.div>

        <Tabs defaultValue="certifications" className="w-full mb-12">
          <motion.div
            className="flex justify-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <TabsList className="border border-primary/20">
              <TabsTrigger value="certifications">Certifications</TabsTrigger>
            </TabsList>
          </motion.div>

          <TabsContent value="certifications" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
              {sortedCertifications.map((cert, index) => (
                <CertificationCard
                  key={index}
                  certification={cert}
                  index={index}
                  setSelectedCertificate={setSelectedCertificate}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
              {achievements.map((achievement, index) => (
                <AchievementCard key={index} achievement={achievement} index={index} />
              ))}
            </div>
          </TabsContent>
        </Tabs>

      </div>

      {/* Certificate Lightbox */}
      {selectedCertificate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          onClick={() => setSelectedCertificate(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-auto">
            <button
              className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full"
              onClick={() => setSelectedCertificate(null)}
            >
              <X className="h-6 w-6" />
            </button>
            <Image
              src={selectedCertificate.image || "/placeholder.svg"}
              alt={selectedCertificate.name}
              width={1200}
              height={800}
              className="object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </PageTransition>
  )
}

interface Certification {
  name: string
  organization: string
  image: string
  year: string
  description: string
  certificateUrl?: string
}

function CertificationCard({
  certification,
  index,
  setSelectedCertificate,
}: {
  certification: Certification
  index: number
  setSelectedCertificate: (certificate: { name: string; image: string }) => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="h-full flex"
    >
      <Card className="h-full w-full flex flex-col cyber-border bg-card/50 backdrop-blur-sm">
        <div
          className="h-40 relative bg-muted flex items-center justify-center p-6 overflow-hidden cursor-pointer flex-shrink-0"
          onClick={() => setSelectedCertificate({ name: certification.name, image: certification.image })}
        >
          <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-all duration-400" />
          <Image
            src={certification.image || "/placeholder.svg"}
            alt={certification.name}
            width={150}
            height={150}
            className="object-contain max-h-full relative z-10 transition-transform duration-400 group-hover:scale-105"
          />
        </div>
        <CardHeader className="flex-shrink-0">
          <CardTitle className="text-xl group-hover:text-primary transition-colors duration-400">
            {certification.name}
          </CardTitle>
          <CardDescription className="text-primary/80">
            {certification.organization} • {certification.year}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <p className="text-muted-foreground text-sm flex-1 line-clamp-4">{certification.description}</p>
          {certification.certificateUrl && (
            <a
              href={certification.certificateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-sm text-primary hover:text-primary/80 transition-colors duration-200 mt-2 flex-shrink-0"
            >
              🔗 View Certificate
            </a>
                     )}
         </CardContent>
       </Card>
     </motion.div>
   )
 }

interface Achievement {
  title: string
  date: string
  description: string
  image: string
}

function AchievementCard({ achievement, index }: { achievement: Achievement; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="h-full flex"
    >
      <Card className="h-full w-full flex flex-col cyber-border bg-card/50 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row h-full">
          <div className="md:w-1/3 relative overflow-hidden flex-shrink-0">
            <Image
              src={achievement.image || "/placeholder.svg"}
              alt={achievement.title}
              width={300}
              height={200}
              className="object-cover h-full transition-transform duration-400 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-all duration-400" />
          </div>
          <div className="md:w-2/3 flex flex-col flex-1">
            <CardHeader className="flex-shrink-0">
              <CardTitle className="text-xl group-hover:text-primary transition-colors duration-400">
                {achievement.title}
              </CardTitle>
              <CardDescription className="text-primary/80">{achievement.date}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <p className="text-muted-foreground flex-1 line-clamp-4">{achievement.description}</p>
            </CardContent>
                     </div>
         </div>
       </Card>
     </motion.div>
   )
 }

interface Award {
  title: string
  organization: string
  year: string
  description: string
  image: string
}

function AwardCard({ award, index }: { award: Award; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="h-full flex"
    >
      <Card className="h-full w-full flex flex-col cyber-border bg-card/50 backdrop-blur-sm">
        <div className="h-40 relative bg-muted flex items-center justify-center p-6 overflow-hidden flex-shrink-0">
          <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-all duration-400" />
          <Image
            src={award.image || "/placeholder.svg"}
            alt={award.title}
            width={150}
            height={150}
            className="object-contain max-h-full relative z-10 transition-transform duration-400 group-hover:scale-105"
          />
        </div>
        <CardHeader className="flex-shrink-0">
          <CardTitle className="text-xl group-hover:text-primary transition-colors duration-400">
            {award.title}
          </CardTitle>
          <CardDescription className="text-primary/80">
            {award.organization} • {award.year}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <p className="text-muted-foreground text-sm flex-1 line-clamp-4">{award.description}</p>
                 </CardContent>
       </Card>
     </motion.div>
   )
 }

// Data lives in content/site/profile.json (shared with Terminal Mode). Edit it there, not here.
const certifications: Certification[] = profile.certifications

const achievements = [
  {
    title: "COMING SOON",
    date: "Future",
    description: "COMING SOON",
    image: "/placeholder.svg?height=200&width=300&text=COMING+SOON",
  },
]

const awards = [
  {
    title: "COMING SOON",
    organization: "Future Award",
    year: "Future",
    description: "COMING SOON",
    image: "/placeholder.svg?height=150&width=150&text=COMING+SOON",
  },
 
]

export default function PortfolioRedirect() {
  useEffect(() => {
    window.location.replace(document.documentElement.dataset.mode === "reader" ? "/certifications/?mode=reader" : "/certifications/")
  }, [])
  const { mode } = useSiteMode()
  if (mode === "reader") return <SherlockNotice title="Page moved"><a href="/certifications/">Open certificates</a></SherlockNotice>
  if (mode === "studio") return <StudioNotice title="Page moved"><a className="ink-part" href="/certifications/">Open certificates</a></StudioNotice>
  if (mode === "soc-console") return <Desk title="Record moved"><a href="/certifications/">Open credentials</a></Desk>
  return <p className="p-8 text-center">This page has moved to <a className="underline" href="/certifications/">Certifications</a>.</p>
}
