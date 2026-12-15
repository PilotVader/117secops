"use client"

import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import profile from "@/content/site/profile.json"
import type { SocHomeData } from "./soc-home"

export function TerminalHome({ soc }: { soc: SocHomeData }) {
  const reduced = useReducedMotion()
  return <motion.section className="tty-home" initial={reduced ? false : {opacity:0.4,y:6}} animate={{opacity:1,y:0}}>
    <div className="tty-prompt">┌──(<strong>samson㉿117secops</strong>)-[~]<br/>└─$ <span>whoami</span></div>
    <div className="tty-id">
      <pre aria-hidden="true">{`  ██    ██   ███████
 ███   ███       ██
  ██    ██      ██
  ██    ██     ██
 ████  ████   ██`}</pre>
      <div>
        <h1>{profile.name}</h1>
        <div><strong>role     </strong>{profile.idCard.specialty}</div>
        <div><strong>focus    </strong>SOC • DFIR • Threat hunting</div>
        <div><strong>shell    </strong>117secops / browser</div>
        <div className="tty-colors" aria-hidden="true">████████████████</div>
      </div>
    </div>
    <p>Welcome to my portfolio site, where I document my journey through cybersecurity experiments, projects, and learning experiences.</p>
    <div className="tty-prompt">└─$ <span>ls -lt ~/</span></div>
    <div className="tty-files">
      {(["projects","blog"] as const).map(folder=>{
        const projects = folder==="projects"
        return <section key={folder}>
          <h2><Link href={"/"+folder}>{folder}/ ↗</Link> <small>{projects?soc.projectCount:soc.postCount} entries</small></h2>
          {(projects?soc.projects:soc.posts).map(item=>
            <details key={item.slug}>
              <summary>{item.title}</summary>
              <div>{"description" in item?item.description:item.excerpt} <Link href={"/"+folder+"/"+item.slug}>Open file ↗</Link></div>
            </details>)}
        </section>
      })}
    </div>
    <div className="tty-links">└─$ <Link href="/about">about/</Link> <Link href="/certifications">certifications/</Link></div>
  </motion.section>
}
