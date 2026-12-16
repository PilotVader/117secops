"use client"

import { SocAbout } from "@/components/modes/soc-about"
import { StudioProfile } from "@/components/modes/studio"
import { SherlockProfile } from "@/components/modes/sherlock"
import { useSiteMode } from "@/components/modes/mode-context"
import { TerminalPrompt } from "@/components/modes/terminal-prompt"
import { ReaderHeading } from "@/components/modes/reader-heading"

import type React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Mail,
  Phone,
  MapPin,
  Shield,
  Lock,
  Code,
  Server,
  Database,
  Zap,
  Github,
  Cloud,
  LayoutGrid,
  File,
  type LucideIcon,
} from "lucide-react"
import PageTransition from "@/components/page-transition"
import { motion } from "framer-motion"
import { fadeIn, staggerContainer } from "@/lib/animations"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { profile, educationLine, contactUrl } from "@/lib/profile"

export default function AboutPage() {
  const { mode } = useSiteMode()
  if (mode === "reader") return <SherlockProfile/>
  if (mode === "studio") return <StudioProfile/>
  return (
    <PageTransition>
      {/* Phase 6E: SOC Console shows the analyst profile; every other mode keeps the original page. */}
      <div className="soc-only soc-skin">
        <SocAbout />
      </div>
      <div className="soc-hide flex flex-col min-h-screen pt-20 overflow-x-hidden">
        <TerminalPrompt path="~" command="whoami" output="cybersecurity professional / builder / learner" />
        <ReaderHeading section="About" title="Who writes this, and why." dek="A cybersecurity professional, builder and learner." />
        <div className="px-4 pt-4 mb-2">
          <div className="max-w-7xl mx-auto px-6">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />
          </div>
        </div>
        {/* Hero Section */}
        <section className="bg-purple-600 text-white py-20 relative overflow-hidden">
          <motion.div
            className="absolute inset-0 bg-purple-500/10 z-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          />
          <div className="container mx-auto px-4 md:px-6 relative z-10">
            <motion.div
              className="flex flex-col items-center text-center space-y-6"
              variants={staggerContainer}
              initial="initial"
              animate="animate"
            >
              <motion.h1 className="text-4xl md:text-6xl font-bold tracking-tighter" variants={fadeIn}>
                About Me
              </motion.h1>
              <motion.p className="text-xl max-w-3xl mx-auto text-gray-100" variants={fadeIn}>
                {profile.summary}
              </motion.p>
            </motion.div>
          </div>

          {/* Animated background elements */}
          <motion.div
            className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-primary/20 blur-3xl"
            animate={{
              x: [0, 30, 0],
              y: [0, -30, 0],
              opacity: [0.4, 0.6, 0.4],
            }}
            transition={{
              duration: 8,
              repeat: Number.POSITIVE_INFINITY,
              repeatType: "reverse",
            }}
          />
        </section>

        {/* Company History */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4 md:px-6">
            <div className="max-w-5xl mx-auto">
              <motion.div
                className="min-w-0"
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                viewport={{ once: true }}
              >
                <h2 className="text-3xl font-bold tracking-tight mb-6 text-gradient">My Story</h2>
                <div className="space-y-4 text-muted-foreground leading-7">
                  {profile.story.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Educational Background */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4 md:px-6">
            <motion.div
              className="text-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold tracking-tight text-gradient">Educational Background</h2>
              <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
                My academic journey
              </p>
            </motion.div>
            <div className="grid md:grid-cols-2 gap-8 min-w-0">
              {profile.education.map((edu, index) => (
                <motion.div
                  key={edu.degree}
                  className="min-w-0"
                  initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={index % 2 === 0 ? { duration: 0.4 } : { duration: 0.4, delay: 0.2 }}
                  viewport={{ once: true }}
                >
                  <Card className="card-transition border-primary/10 h-full min-w-0">
                    <CardHeader>
                      <CardTitle className="text-2xl text-primary">{edu.degree}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div>
                        <p className="text-primary font-medium">{educationLine(edu)}</p>
                        <p className="text-muted-foreground mt-2">Focus: {edu.focus}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Skills, Expertise, and Experience Tabs */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4 md:px-6">
            <motion.div
              className="text-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold tracking-tight text-gradient">Professional Profile</h2>
                <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
                My professional experience, skills, and expertise
              </p>
            </motion.div>

            <Tabs defaultValue="experience" className="w-full mb-12">
              <motion.div
                className="flex justify-center mb-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
              >
                <TabsList className="border border-primary/20 w-full justify-start overflow-x-auto">
                  <TabsTrigger value="experience">Experience</TabsTrigger>
                  <TabsTrigger value="skills-expertise">Skills &amp; Expertise</TabsTrigger>
                </TabsList>
              </motion.div>

              <TabsContent value="skills-expertise" className="space-y-10">
                <div>
                  <h3 className="text-2xl font-bold text-gradient mb-6">Skills</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {skills.map((skill, index) => (
                      <SkillCard key={index} skill={skill} index={index} />
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gradient mb-6">Expertise</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {expertise.map((item, index) => (
                      <ExpertiseCard key={index} expertise={item} index={index} />
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="experience" className="space-y-8">
                <div className="space-y-8">
                  {experience.map((job, index) => (
                    <ExperienceCard key={index} job={job} index={index} />
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* Contact Information */}
        <section className="py-16 bg-muted">
          <div className="container mx-auto px-4 md:px-6">
            <motion.div
              className="text-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              viewport={{ once: true }}
            >
              <motion.h2 className="text-3xl font-bold tracking-tight text-gradient">Connect with me</motion.h2>
              <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
                Check me on Github or reach out to me on linkedin
              </p>
            </motion.div>
            <div className="grid md:grid-cols-2 gap-8 min-w-0">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="card-transition border-primary/10 min-w-0">
                  <CardContent className="flex flex-col items-center text-center p-6">
                    <div className="bg-primary/10 p-3 rounded-full mb-4 group-hover:bg-primary/20 transition-colors duration-400">
                      <Github className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-primary">GitHub</h3>
                    <p className="text-muted-foreground mb-4">Check out my projects and contributions</p>
                                         <Button asChild className="cyber-border bg-transparent text-foreground hover:bg-purple-600 hover:text-white transition-colors">
                       <a href={contactUrl("GitHub")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                         <Github className="h-4 w-4" />
                         Visit Profile
                       </a>
                     </Button>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <Card className="card-transition border-primary/10 min-w-0">
                  <CardContent className="flex flex-col items-center text-center p-6">
                    <div className="bg-primary/10 p-3 rounded-full mb-4 group-hover:bg-primary/20 transition-colors duration-400">
                      <svg className="h-6 w-6 text-primary" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-primary">LinkedIn</h3>
                    <p className="text-muted-foreground mb-4">Connect with me professionally</p>
                                         <Button asChild className="cyber-border bg-transparent text-foreground hover:bg-purple-600 hover:text-white transition-colors">
                       <a href={contactUrl("LinkedIn")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                         <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                           <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                         </svg>
                         Connect
                       </a>
                     </Button>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            <motion.div
              className="flex justify-center mt-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              viewport={{ once: true }}
            >
            </motion.div>
          </div>
        </section>
      </div>
    </PageTransition>
  )
}

interface Skill {
  name: string
  description: string
  icon: React.ReactNode
}

function SkillCard({ skill, index }: { skill: Skill; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      viewport={{ once: true }}
    >
      <Card className="overflow-hidden transition-all duration-400 hover:shadow-lg hover:shadow-primary/10 group card-transition border-primary/10">
        <CardContent className="p-6">
          <div className="bg-primary/10 p-3 rounded-full w-12 h-12 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors duration-400">
            {skill.icon}
          </div>
          <h3 className="text-xl font-bold group-hover:text-primary transition-colors duration-400">{skill.name}</h3>
          <p className="text-sm text-muted-foreground mt-2">{skill.description}</p>
        </CardContent>
      </Card>
    </motion.div>
  )
}

interface ContactCardProps {
  icon: React.ReactNode
  title: string
  description: string
  contact: React.ReactNode
  href?: string
  index: number
}

function ContactCard({ icon, title, description, contact, href, index }: ContactCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      viewport={{ once: true }}
    >
      <Card className="card-transition border-primary/10">
        <CardContent className="flex flex-col items-center text-center p-6">
          <div className="bg-primary/10 p-3 rounded-full mb-4 group-hover:bg-primary/20 transition-colors duration-400">
            {icon}
          </div>
          <h3 className="text-xl font-bold mb-2 text-primary">{title}</h3>
          <p className="text-muted-foreground mb-4">{description}</p>
          {href ? (
            <a href={href} className="text-primary hover:underline transition-colors duration-400">
              {contact}
            </a>
          ) : (
            <address className="not-italic text-primary">{contact}</address>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

interface Expertise {
  area: string
  description: string
  skills: string[]
  icon: React.ReactNode
}

function ExpertiseCard({ expertise, index }: { expertise: Expertise; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      viewport={{ once: true }}
    >
      <Card className="overflow-hidden transition-all duration-400 hover:shadow-lg hover:shadow-primary/10 group card-transition border-primary/10">
        <CardContent className="p-6">
          <div className="bg-primary/10 p-3 rounded-full w-12 h-12 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors duration-400">
            {expertise.icon}
          </div>
          <h3 className="text-xl font-bold group-hover:text-primary transition-colors duration-400">
            {expertise.area}
          </h3>
          <p className="text-sm text-muted-foreground mt-2">{expertise.description}</p>
          <div className="flex flex-wrap gap-2 mt-4">
            {expertise.skills.map((skill, i) => (
              <Badge key={i} variant="outline" className="bg-primary/5 border-primary/20">
                {skill}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

interface Job {
  title: string
  company: string
  period: string
  description: string
  achievements: string[]
}

function ExperienceCard({ job, index }: { job: Job; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      viewport={{ once: true }}
    >
      <Card className="overflow-hidden transition-all duration-400 hover:shadow-lg hover:shadow-primary/10 group card-transition border-primary/10">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
            <div>
              <CardTitle className="text-xl group-hover:text-primary transition-colors duration-400">
                {job.title}
              </CardTitle>
              <CardDescription className="text-primary">{job.company}</CardDescription>
            </div>
            <Badge variant="outline" className="bg-primary/5 border-primary/20">
              {job.period}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">{job.description}</p>
          <div>
            <h4 className="font-medium text-primary mb-2">What I do:</h4>
            <ul className="space-y-1 text-muted-foreground">
              {job.achievements.map((achievement, i) => (
                <li key={i} className="flex items-start">
                  <div className="bg-primary/10 p-1 rounded-full mr-2 mt-1">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                  </div>
                  <span>{achievement}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

const ICONS: Record<string, LucideIcon> = { Server, Code, Database, Shield, File, Zap, Lock, Cloud, LayoutGrid }

function profileIcon(name: string) {
  const Icon = ICONS[name] ?? Shield
  return <Icon className="h-6 w-6 text-primary" />
}

// Data lives in content/site/profile.json (shared with Terminal Mode). Edit it there, not here.
const skills: Skill[] = profile.skills.map((s) => ({ ...s, icon: profileIcon(s.icon) }))
const expertise: Expertise[] = profile.expertise.map((e) => ({ ...e, icon: profileIcon(e.icon) }))
const experience: Job[] = profile.experience
