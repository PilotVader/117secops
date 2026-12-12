// Shared profile + navigation data. Single source of truth for the About page,
// the Certifications page, the site header and Terminal Mode.
// Edit content/site/profile.json or content/site/navigation.json, never the pages.
import profileData from "@/content/site/profile.json"
import navigationData from "@/content/site/navigation.json"

export interface ProfileJob {
  title: string
  company: string
  period: string
  description: string
  achievements: string[]
}

export interface ProfileEducation {
  degree: string
  institution: string
  note?: string
  period: string
  focus: string
}

export interface ProfileSkill {
  name: string
  description: string
  icon: string
}

export interface ProfileExpertise {
  area: string
  description: string
  skills: string[]
  icon: string
}

export interface ProfileCertification {
  name: string
  organization: string
  image: string
  year: string
  description: string
  certificateUrl?: string
}

export interface ProfileContact {
  label: string
  url: string
  description: string
}

export interface Profile {
  name: string
  handle: string
  headline: string
  idCard: { role: string; specialty: string; portfolio: string; status: string }
  summary: string
  story: string[]
  education: ProfileEducation[]
  experience: ProfileJob[]
  skills: ProfileSkill[]
  expertise: ProfileExpertise[]
  certifications: ProfileCertification[]
  contact: ProfileContact[]
}

export interface NavItem {
  name: string
  href: string
}

export const profile = profileData as Profile
export const navItems = (navigationData as { items: NavItem[] }).items

/** "Edge Hill University, UK | MSc completed | 2024 - 2025" */
export function educationLine(e: ProfileEducation): string {
  return [e.institution, e.note, e.period].filter(Boolean).join(" | ")
}

/** Certifications newest year first (stable), exactly as the Certifications page shows them. */
export function sortCertifications<T extends { year: string }>(certs: T[]): T[] {
  return [...certs].sort((a, b) => {
    const yearA = parseInt(a.year, 10)
    const yearB = parseInt(b.year, 10)
    if (isNaN(yearA) || isNaN(yearB)) return 0
    return yearB - yearA
  })
}

export function contactUrl(label: string): string | undefined {
  return profile.contact.find((c) => c.label.toLowerCase() === label.toLowerCase())?.url
}
