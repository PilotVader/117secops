"use client"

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
} from "lucide-react"
import PageTransition from "@/components/page-transition"
import { motion } from "framer-motion"
import { fadeIn, staggerContainer } from "@/lib/animations"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Breadcrumbs } from "@/components/breadcrumbs"

export default function AboutPage() {
  return (
    <PageTransition>
      <div className="flex flex-col min-h-screen pt-20 overflow-x-hidden">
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
                Junior SOC Engineer focused on detection, investigation and practical security engineering. 117secops
                is my public lab notebook for defensive and offensive security work.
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
                  <p>
                    My journey into cybersecurity wasn't planned; it evolved from curiosity, determination, and a deep desire to solve real-world problems.
                  </p>
                  <p>
                    I started out working behind the scenes, fixing backend issues at Reelin formerly Versuspay, learning how systems run, and helping to keep things working smoothly. Over time, I found myself drawn to the deeper layers, how things could break, what made them vulnerable, and how to protect them.
                  </p>
                  <p>
                    During my time at the Transmission Company of Nigeria, I worked rotating shifts, monitoring critical systems around the clock. It taught me discipline, attention to detail, and what it means to keep things running under pressure. That experience showed me the importance of security, even in places where it may not always be apparent.
                  </p>
                  <p>
                    From there, I stepped into more technical roles, diving into security-focused work at Softdroom HQ. I didn't have all the answers, but I was always willing to learn, ask questions, and take on what others didn't want to.
                  </p>
                  <p>
                    That drive led me to complete an MSc in Cybersecurity, building on the practical experience I had
                    gained across software, infrastructure and security work.
                  </p>
                  <p>
                    Today, I'm still that same curious person, always learning, building, and looking for ways to make systems more secure. I believe in doing work that matters, staying grounded in values like integrity and excellence, so as to help people feel confident in the technology they use every day.
                  </p>
                  <p>
                    This is more than a career for me, it's a purpose.
                  </p>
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
              <motion.div
                className="min-w-0"
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                viewport={{ once: true }}
              >
                <Card className="card-transition border-primary/10 h-full min-w-0">
                  <CardHeader>
                    <CardTitle className="text-2xl text-primary">MSc Cybersecurity</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                        <p className="text-primary font-medium">Edge Hill University, UK | MSc completed | 2024 - 2025</p>
                      <p className="text-muted-foreground mt-2">
                        Focus: Advanced Professional Practice, Biometric Security, Forensic Computing and Malware Analysis, Information Security and Management, Infrastructure Security, Penetration, Testing and Ethics, Research and Development Project, Research Methods, Systems and Platform Security.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div
                className="min-w-0"
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <Card className="card-transition border-primary/10 h-full min-w-0">
                  <CardHeader>
                    <CardTitle className="text-2xl text-primary">BSc Computer Science</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <p className="text-primary font-medium">Veritas University, Abuja | 2015 - 2020</p>
                      <p className="text-muted-foreground mt-2">
                        Focus: Data Structures and Algorithms, Operating Systems, Databases, Software Engineering, Programming Languages, Computer Networks, Artificial Intelligence, Web Development, Cybersecurity, Data Science and Big Data, Human-Computer Interaction (HCI) and Database Management Systems (Advanced).
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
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
                       <a href="https://github.com/PilotVader" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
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
                       <a href="https://www.linkedin.com/in/otori-samson/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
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

const skills: Skill[] = [
  {
    name: "Hardware/Software Troubleshooting",
    description: "System administration and technical support for various hardware and software environments.",
    icon: <Server className="h-6 w-6 text-primary" />,
  },
  {
    name: "Operating Systems Management",
    description: "Administration and configuration of Windows and Linux operating systems.",
    icon: <Code className="h-6 w-6 text-primary" />,
  },
  {
    name: "Data Analysis & Programming",
    description: "Development and analysis using Java, Excel, Python, and SQL.",
    icon: <Database className="h-6 w-6 text-primary" />,
  },
  {
    name: "Network Administration",
    description: "Setting up, managing, and securing network infrastructure.",
    icon: <Shield className="h-6 w-6 text-primary" />,
  },
  {
    name: "Technical Documentation",
    description: "Creating comprehensive documentation for systems, processes, and procedures.",
    icon: <File className="h-6 w-6 text-primary" />,
  },
  {
    name: "Problem-Solving & Troubleshooting",
    description: "Identifying and resolving complex technical issues efficiently.",
    icon: <Zap className="h-6 w-6 text-primary" />,
  },
]

// Add the expertise and experience data
const expertise: Expertise[] = [
  {
    area: "Offensive Security",
    description:
      "Specialized in identifying vulnerabilities and security weaknesses through ethical hacking and penetration testing.",
    skills: ["Penetration Testing", "Vulnerability Assessment", "Red Teaming", "Social Engineering"],
    icon: <Lock className="h-6 w-6 text-primary" />,
  },
  {
    area: "Defensive Security",
    description:
      "Expert in implementing robust security controls and monitoring systems to protect against cyber threats.",
    skills: ["SIEM Implementation", "Threat Hunting", "Incident Response", "Security Monitoring"],
    icon: <Shield className="h-6 w-6 text-primary" />,
  },
  {
    area: "Cloud Security",
    description:
      "Specialized in securing cloud environments and implementing security best practices across major cloud platforms.",
    skills: ["AWS Security", "Azure Security", "GCP Security", "Cloud Architecture"],
    icon: <Cloud className="h-6 w-6 text-primary" />,
  },
  {
    area: "Security Architecture",
    description: "Designing comprehensive security frameworks and architectures for organizations of all sizes.",
    skills: ["Zero Trust", "Security Frameworks", "Risk Assessment", "Compliance"],
    icon: <LayoutGrid className="h-6 w-6 text-primary" />,
  },
]

const experience: Job[] = [
  {
    title: "Junior SOC Engineer",
    company: "Tailor Made Technologies",
    period: "Jul 2026 - Present",
    description: "United Kingdom (Full-time)",
    achievements: [
      "Monitor and investigate SIEM, EDR and IDS alerts in support of client environments.",
      "Prepare incident reports and provide practical security guidance.",
      "Support Cyber Essentials and Cyber Essentials Plus assessments."
    ],
  },
  {
    title: "SOC Analyst",
    company: "MYDFIR",
    period: "Jan 2026 - Jun 2026",
    description: "Remote internship",
    achievements: [
      "Worked with Defender XDR, Microsoft Sentinel, Splunk, Sysmon and Windows Event Logs.",
      "Investigated security activity and documented incident findings.",
      "Built practical experience in alert analysis and defensive investigation."
    ],
  },
  {
    title: "Cyber Security Analyst",
    company: "LOG(N) Pacific",
    period: "Aug 2025 - Dec 2025",
    description: "Remote internship",
    achievements: [
      "Worked on vulnerability management and DISA STIG compliance with Tenable.",
      "Supported PowerShell remediation, EDR threat hunting and custom Microsoft Defender rules.",
      "Worked with Azure Workbooks and documented security findings."
    ],
  },
  {
    title: "Cybersecurity Engineer",
    company: "Softdroom HQ",
    period: "May 2022 - Oct 2023",
    description: "Nigeria (Remote/Entry Level)",
    achievements: [
      "Joined the security and backend team shortly after Versuspay's acquisition, supporting minor tasks related to infrastructure and service security.",
      "Assisted in conducting vulnerability scans using tools such as Nessus and OpenVAS, and documented common findings under supervision.",
      "Observed and supported security implementations in CI/CD pipelines using GitLab CI and Jenkins, gaining hands-on exposure to DevSecOps workflows and practices.",
      "Participated in internal meetings focused on improving system security posture and compliance, with exposure to OWASP Top 10, access control models, and secure coding principles.",
      "The role sparked a deep curiosity in cybersecurity, motivating a transition into full-time academic pursuit of an MSc in Cyber Security.",
      "Concluded internship responsibilities before enrolling in the program, using insights from the role to shape academic focus areas like network security, security operations, and threat modelling."
    ],
  },
  {
    title: "System Operator",
    company: "Transmission Company of Nigeria (TCN)",
    period: "June 2021 - April 2022",
    description: "Nigeria (On-site)",
    achievements: [
      "Operated in a 24/7 rotating shift pattern to monitor critical electrical infrastructure systems, applying foundational SCADA security awareness to ensure operational continuity and secure data logging across transmission assets.",
      "Logged, validated, and analyzed real-time infrastructure telemetry using internal monitoring systems to support integrity checks, trend analysis, and compliance audits.",
      "Assisted in identifying anomalies in system readings, contributing to the early detection of potential faults or cyber-physical incidents in alignment with ICS/OT cybersecurity principles.",
      "Maintained detailed shift reports and handover documentation to support traceability and ongoing risk assessments.",
      "Developed foundational skills in infrastructure monitoring, log analysis, and situational awareness, aligning with key elements of SOC (Security Operations Center) analyst workflows and cybersecurity event monitoring."
    ],
  },
  {
    title: "Backend & Infrastructure Engineer",
    company: "Versuspay",
    period: "Mar 2020 - May 2021",
    description: "US (Remote-Hybrid)",
    achievements: [
      "Started as a web development intern, assisting in updating website features and fixing minor backend issues.",
      "After exploring cybersecurity independently, I earned a 6-month internship in infrastructure security.",
      "Supported backend engineers by testing APIs, documenting endpoints, and learning about server-side development.",
      "Gained exposure to infrastructure and security practices.",
      "Retained as a full-time staff member focusing on infrastructure security and scalable payment services.",
      "Assisted the team in deploying \"scan to pay\" payment features by working on backend components and reviewing integration steps.",
      "Participated in DevOps routines by observing pipeline deployments, managing automation scripts, and learning about CI/CD tools.",
      "Helped with general backend maintenance, running performance checks, and troubleshooting under the guidance of senior developers."
    ],
  },
  {
    title: "Internship",
    company: "HiiT plc",
    period: "Mar 2018 - Sept 2018",
    description: "Nigeria (On-site)",
    achievements: [
      "Developed a comprehensive Hospital Management System using Java and OOP principles",
      "Created and maintained database schemas using MySQL/Oracle for patient records",
      "Designed user-friendly interfaces using Java GUI frameworks (Swing/JavaFX)",
      "Implemented database connectivity and system integration features",
      "Conducted system testing and delivered project progress presentations"
    ],
  }
]
